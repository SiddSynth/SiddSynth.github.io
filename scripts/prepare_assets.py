"""
Phase 1 Asset Pipeline for the upgraded 2.5D interactive character prototype.

Inspects and processes the three source assets (read-only, originals untouched):
  - avatar-front.png   (primary character, 1792x2400)
  - avatar-blink.png   (pixel-aligned closed-eye reference, 1792x2400)
  - avatar-left-60.png (evaluated for landmark/silhouette alignment)

Generates clean, halo-free derived RGBA PNGs and depth maps in `public/assets/character/`:
  - head_albedo.png    (1792x2400 RGBA: checkerboard-removed head/hair/glasses with clean reconstructed sclera)
  - head_depth.png     (1792x2400 Grayscale: C1-continuous 2.5D facial & hair relief map)
  - torso_albedo.png   (1792x2400 RGBA: watermark-cleaned hoodie/headphones + neck extended behind jaw)
  - torso_depth.png    (1792x2400 Grayscale: smooth chest, hoodie, headphone & neck relief map)
  - eye_masks.png      (1792x2400 RGBA: R=left socket, G=right socket, B=upper lid AO zone, A=255)
  - iris_left.png      (192x192 RGBA: extracted original iris+pupil with healed catchlight)
  - iris_right.png     (192x192 RGBA: perspective-matched iris+pupil)
  - eyelid_left.png    (RGBA: real closed eyelid + eyelash strip extracted from avatar-blink.png)
  - eyelid_right.png   (RGBA: real closed eyelid + eyelash strip extracted from avatar-blink.png)
  - metadata.json      (Exact UV landmarks, gaze bounds, and asset alignment telemetry)
"""

from __future__ import annotations

from collections import deque
import json
from pathlib import Path
from typing import Iterable, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import binary_dilation, binary_erosion, distance_transform_edt, gaussian_filter, label


ROOT = Path(__file__).resolve().parent.parent
FRONT_PATH = ROOT / "avatar-front.png"
BLINK_PATH = ROOT / "avatar-blink.png"
LEFT60_PATH = ROOT / "avatar-left-60.png"
OUT_DIR = ROOT / "public" / "assets" / "character"


# Exact eye socket contours in 1792x2400 coordinates (just inside upper lashes so natural lashes stay intact)
LEFT_EYE_POLY = [
    (614.0, 863.0),
    (617.0, 832.0),
    (633.0, 801.0),
    (658.0, 780.0),
    (690.0, 769.0),
    (727.0, 766.0),
    (763.0, 772.0),
    (792.0, 787.0),
    (813.0, 811.0),
    (823.0, 840.0),
    (827.0, 863.0),
    (793.0, 873.0),
    (746.0, 880.0),
    (697.0, 885.0),
    (650.0, 884.0),
    (622.0, 876.0),
]

RIGHT_EYE_POLY = [
    (996.0, 849.0),
    (1001.0, 818.0),
    (1016.0, 786.0),
    (1041.0, 760.0),
    (1074.0, 745.0),
    (1110.0, 743.0),
    (1144.0, 752.0),
    (1172.0, 770.0),
    (1190.0, 797.0),
    (1198.0, 825.0),
    (1178.0, 839.0),
    (1142.0, 849.0),
    (1096.0, 856.0),
    (1048.0, 857.0),
    (1012.0, 853.0),
]

# Jawline & beard split separating Head (above) from Neck/Hoodie (below)
JAW_SPLIT_POLY = [
    (0, 1220),
    (330, 1245),
    (470, 1265),
    (530, 1285),
    (600, 1365),
    (685, 1430),
    (805, 1480),
    (920, 1495),
    (1045, 1485),
    (1160, 1445),
    (1255, 1375),
    (1320, 1275),
    (1380, 1200),
    (1465, 1145),
    (1792, 1130),
]


def rasterize_polygon(w: int, h: int, pts: Iterable[Tuple[float, float]], feather: float = 0.0) -> np.ndarray:
    """Rasterizes a polygon with 3x supersampling into a float32 mask in [0, 1]."""
    scale = 3
    img = Image.new("L", (w * scale, h * scale), 0)
    draw = ImageDraw.Draw(img)
    draw.polygon([(x * scale, y * scale) for x, y in pts], fill=255)
    img = img.resize((w, h), Image.Resampling.LANCZOS)
    if feather > 0:
        img = img.filter(ImageFilter.GaussianBlur(radius=feather))
    return np.asarray(img, dtype=np.float32) / 255.0


def harmonic_inpaint(
    img: np.ndarray,
    hole_mask: np.ndarray,
    valid_mask: np.ndarray,
    iters: int = 360,
) -> np.ndarray:
    """Smooth harmonic diffusion inpainting inside `hole_mask` seeded from `valid_mask`."""
    work = img.copy()
    _, (iy, ix) = distance_transform_edt(~valid_mask, return_indices=True)
    work[hole_mask] = img[iy[hole_mask], ix[hole_mask]]

    for sigma, steps in ((4.5, iters // 3), (2.2, iters // 3), (1.0, iters // 3)):
        for _ in range(max(14, steps)):
            blurred = gaussian_filter(work, sigma=(sigma, sigma, 0.0), mode="nearest")
            work[hole_mask] = blurred[hole_mask]
            work[valid_mask] = img[valid_mask]
    return work


def remove_checkerboard_matte(rgb: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
    """
    Segments the character cleanly from the baked white/grey checkerboard background
    (RGB ~210..255, chroma < 18) and decontaminates hair/ear/shoulder fringe pixels.
    """
    h, w, _ = rgb.shape
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    chroma = max_c - min_c

    # Baked checkerboard background: bright neutral grey/white squares (200..255, low chroma)
    bg_like = (lum > 188.0) & (chroma < 18.0)

    # Protect character interior (eyes, teeth, stickers, glasses highlights, hoodie eyelets)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    face_ellipse = (((xx - 892.0) / 315.0) ** 2 + ((yy - 925.0) / 425.0) ** 2) < 1.0
    ears_protected = (
        ((((xx - 418.0) / 72.0) ** 2 + ((yy - 1025.0) / 108.0) ** 2) < 1.0)
        | ((((xx - 1345.0) / 72.0) ** 2 + ((yy - 975.0) / 108.0) ** 2) < 1.0)
    )
    # Protect glasses frame temple highlights near the face edge
    glasses_bridge_zone = (xx > 450.0) & (xx < 1340.0) & (yy > 700.0) & (yy < 930.0)
    neck_protected = (xx > 730.0) & (xx < 1070.0) & (yy > 1420.0) & (yy < 1740.0)
    hoodie_core = (yy > 2030.0) | ((yy > 1760.0) & (xx > 440.0) & (xx < 1380.0))
    core_protected = face_ellipse | ears_protected | glasses_bridge_zone | neck_protected | hoodie_core

    seed_bg = bg_like & (~core_protected)
    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        if seed_bg[0, x]:
            visited[0, x] = True
            q.append((0, x))
    for y in range(2020):
        if seed_bg[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if seed_bg[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and seed_bg[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    # Absorb isolated checkerboard squares trapped in hair curls or ear/temple coves
    interior_pockets = bg_like & (~core_protected) & (yy < 1450) & (~visited)
    labeled_p, n_p = label(interior_pockets)
    for pid in range(1, n_p + 1):
        if np.sum(labeled_p == pid) >= 10:
            visited[labeled_p == pid] = True

    fg_raw = ~visited
    labeled, num = label(fg_raw)
    if num > 1:
        counts = np.bincount(labeled.ravel())
        counts[0] = 0
        fg_main = labeled == counts.argmax()
    else:
        fg_main = fg_raw

    # Trimap for crisp anti-aliased hair, ear, and shoulder silhouette
    def_fg = binary_erosion(fg_main, iterations=2)
    def_bg = binary_erosion(~fg_main, iterations=5)

    # Pure interior seed excluding neutral pale matte pixels (preserves purple/cyan rim highlights + skin + hair)
    lum_rgb = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    chroma_rgb = np.max(rgb, axis=2) - np.min(rgb, axis=2)
    clean_fg_mask = binary_erosion(fg_main, iterations=3) & ~((lum_rgb > 148.0) & (chroma_rgb < 22.0) & (yy < 1350.0))
    if not np.any(clean_fg_mask):
        clean_fg_mask = def_fg

    _, (bg_iy, bg_ix) = distance_transform_edt(~def_bg, return_indices=True)
    local_bg = rgb[bg_iy, bg_ix]

    _, (fg_iy, fg_ix) = distance_transform_edt(~clean_fg_mask, return_indices=True)
    local_fg = rgb[fg_iy, fg_ix]

    diff_fb = local_fg - local_bg
    denom = np.sum(diff_fb * diff_fb, axis=2) + 1e-4
    alpha_est = np.clip(np.sum((rgb - local_bg) * diff_fb, axis=2) / denom, 0.0, 1.0)

    dist_fg = distance_transform_edt(~def_fg)
    dist_bg = distance_transform_edt(~def_bg)
    dist_alpha = np.clip(dist_bg / (dist_fg + dist_bg + 1e-4), 0.0, 1.0)

    alpha = np.where(def_fg, 1.0, np.where(def_bg, 0.0, 0.62 * alpha_est + 0.38 * dist_alpha))
    alpha = gaussian_filter(alpha, sigma=0.65)
    alpha = np.clip((alpha - 0.07) / 0.88, 0.0, 1.0)

    # Color decontamination using true nearby foreground color (`local_fg`):
    # Replaces pale white/grey checkerboard contamination on hair/shoulder fringes
    # while intentionally preserving purple & cyan colored rim light pixels.
    decontam = rgb.copy()
    is_neutral_bright = (chroma_rgb < 26.0) & (lum_rgb > 125.0)
    fringe_or_outside = alpha < 0.99
    target_bleed = local_fg.copy()

    # For outer alpha < 0.35 or contaminated neutral matte pixels inside fringe, snap toward clean local_fg
    contam_mask = fringe_or_outside & ((alpha < 0.35) | is_neutral_bright)
    blend_w = np.where(alpha < 0.35, 1.0, np.clip((0.99 - alpha) / 0.35, 0.55, 1.0))[:, :, None]
    decontam[contam_mask] = (rgb * (1.0 - blend_w) + target_bleed * blend_w)[contam_mask]

    # Clean outer 4px frame borders above hoodie shoulders
    alpha[:2020, 0:4] = 0.0
    alpha[:2020, -4:] = 0.0

    # Ensure ALL zero/near-zero alpha border pixels hold clean nearby foreground RGB (never white checkerboard)
    # so WebGL bilinear filtering & mipmaps produce dark/rim-matched subpixel edges instead of white halos.
    outer_bleed = alpha < 0.02
    decontam[outer_bleed] = target_bleed[outer_bleed]

    return np.clip(decontam, 0.0, 255.0), alpha.astype(np.float32)


def heal_hoodie_watermark(rgb: np.ndarray) -> np.ndarray:
    """
    Seamlessly removes the bottom-right Gemini sparkle watermark on the hoodie
    by cloning adjacent hoodie fabric texture along the seam fold.
    """
    out = rgb.copy()
    x0, y0, x1, y1 = 1615, 2220, 1765, 2375
    patch = out[y0:y1, x0:x1]
    lum = patch.mean(axis=2)
    # Capture both core and soft anti-aliased halo of the watermark
    wm = lum > 62.0
    wm_dil = binary_dilation(wm, iterations=7)
    w_blend = gaussian_filter(wm_dil.astype(np.float32), sigma=3.0)[:, :, None]

    src_patch = out[y0 - 155 : y1 - 155, x0 - 24 : x1 - 24]
    if src_patch.shape == patch.shape:
        mean_src = src_patch[~wm_dil].mean(axis=0)
        mean_dst = patch[~wm_dil].mean(axis=0)
        matched = np.clip(src_patch + (mean_dst - mean_src), 0.0, 255.0)
        out[y0:y1, x0:x1] = patch * (1.0 - w_blend) + matched * w_blend
    return out


def reconstruct_clean_sclera(
    rgb: np.ndarray,
    socket_mask: np.ndarray,
    iris_center: Tuple[float, float],
    iris_rx: float,
    iris_ry: float,
    sheen_box: Tuple[int, int, int, int],
) -> np.ndarray:
    """
    Reconstructs clean shaded sclera inside an eye socket using row-profile-guided
    harmonic diffusion seeded strictly from true sclera pixels.
    """
    h, w, _ = rgb.shape
    out = rgb.copy()
    yy, xx = np.mgrid[0:h, 0:w]

    cx, cy = iris_center
    norm_r = ((xx - cx) / (iris_rx + 8.5)) ** 2 + ((yy - cy) / (iris_ry + 8.5)) ** 2
    iris_hole = norm_r <= 1.0

    sx0, sy0, sx1, sy1 = sheen_box
    lum = rgb.mean(axis=2)
    sheen_mask = (xx >= sx0) & (xx <= sx1) & (yy >= sy0) & (yy <= sy1) & (lum > 186.0)

    inside = socket_mask > 0.35
    is_sclera_color = (lum > 138.0) & ((rgb[:, :, 0] - rgb[:, :, 2]) < 36.0)
    hole = inside & (iris_hole | sheen_mask)
    eroded_inside = binary_erosion(inside, iterations=4)
    valid_seed = eroded_inside & (~hole) & is_sclera_color

    ys, xs = np.where(inside)
    y0, y1 = max(0, ys.min() - 10), min(h, ys.max() + 11)
    x0, x1 = max(0, xs.min() - 10), min(w, xs.max() + 11)

    sub_img = out[y0:y1, x0:x1]
    sub_hole = hole[y0:y1, x0:x1]
    sub_valid = valid_seed[y0:y1, x0:x1]

    init_img = sub_img.copy()
    for ry in range(y1 - y0):
        row_valid = sub_valid[ry]
        if np.any(row_valid):
            init_img[ry, sub_hole[ry]] = np.median(sub_img[ry, row_valid], axis=0)
        elif ry > 0:
            init_img[ry, sub_hole[ry]] = init_img[ry - 1, sub_hole[ry]]

    inpainted = init_img.copy()
    for sigma, steps in ((4.5, 65), (2.0, 65)):
        for _ in range(steps):
            blurred = gaussian_filter(inpainted, sigma=(sigma, sigma, 0.0), mode="nearest")
            inpainted[sub_hole] = blurred[sub_hole]
            inpainted[sub_valid] = sub_img[sub_valid]

    rng = np.random.default_rng(42)
    inpainted = np.clip(inpainted + rng.normal(0.0, 1.3, size=inpainted.shape).astype(np.float32), 0.0, 255.0)

    blend = np.clip(gaussian_filter(sub_hole.astype(np.float32), sigma=2.0) * 1.22, 0.0, 1.0)[:, :, None]
    out[y0:y1, x0:x1] = sub_img * (1.0 - blend) + inpainted * blend
    return out


def extract_iris_sprite(
    rgb: np.ndarray,
    center: Tuple[float, float],
    rx: float,
    ry: float,
    out_size: int = 192,
) -> Image.Image:
    """
    Extracts the original iris + pupil directly from avatar-front.png at high resolution
    and heals the baked catchlight via radial profile so the shader renders live catchlights.
    """
    cx, cy = center
    coords = np.linspace(-1.0, 1.0, out_size, dtype=np.float32)
    gx, gy = np.meshgrid(coords, coords)
    sx = cx + gx * rx
    sy = cy + gy * ry

    x0 = np.floor(sx).astype(np.int32)
    y0 = np.floor(sy).astype(np.int32)
    fx = (sx - x0)[:, :, None]
    fy = (sy - y0)[:, :, None]
    h, w, _ = rgb.shape
    x0c = np.clip(x0, 0, w - 2)
    y0c = np.clip(y0, 0, h - 2)

    sampled = (
        rgb[y0c, x0c] * (1 - fx) * (1 - fy)
        + rgb[y0c, x0c + 1] * fx * (1 - fy)
        + rgb[y0c + 1, x0c] * (1 - fx) * fy
        + rgb[y0c + 1, x0c + 1] * fx * fy
    )

    r_iris = np.sqrt(gx ** 2 + gy ** 2)

    clean_arc = (r_iris <= 1.02) & ((gx < 0.05) | (gy > 0.25)) & ~((gx < 0.14) & (gy < 0.18) & (sampled.mean(axis=2) > 62.0))
    radial_ref = np.zeros_like(sampled)
    for rb in np.linspace(0.0, 1.05, 72):
        ring = clean_arc & (np.abs(r_iris - rb) < 0.045)
        if np.any(ring):
            col = np.median(sampled[ring], axis=0)
            radial_ref[np.abs(r_iris - rb) <= 0.025] = col
    radial_ref = gaussian_filter(radial_ref, sigma=(1.3, 1.3, 0.0))

    # Heal tiny upper-right lid overlap if present
    lid_overlap = (r_iris <= 1.02) & (gx > 0.18) & (gy < 0.15) & (
        ((sampled[:, :, 0] - sampled[:, :, 2]) > 30.0) | (sampled.mean(axis=2) > 92.0)
    )
    if np.any(lid_overlap):
        lid_dil = binary_dilation(lid_overlap, iterations=2) & (r_iris <= 1.02)
        w_lid = gaussian_filter(lid_dil.astype(np.float32), sigma=1.5)[:, :, None]
        sampled = sampled * (1.0 - w_lid) + radial_ref * w_lid

    # Heal baked specular catchlight cleanly
    lum = sampled.mean(axis=2)
    catch_zone = (r_iris < 0.72) & (lum > 64.0) & (gx < 0.15) & (gy < 0.22)
    if np.any(catch_zone):
        catch_dil = binary_dilation(catch_zone, iterations=2) & (r_iris < 0.78)
        w_catch = gaussian_filter(catch_dil.astype(np.float32), sigma=1.6)[:, :, None]
        sampled = sampled * (1.0 - w_catch) + radial_ref * w_catch

    alpha = np.clip((1.01 - r_iris) / 0.055, 0.0, 1.0) * 255.0
    rgba = np.dstack([np.clip(sampled, 0, 255), alpha]).astype(np.uint8)
    return Image.fromarray(rgba, mode="RGBA")


def extract_blink_eyelid_patch(
    front_rgb: np.ndarray,
    blink_rgb: np.ndarray,
    socket_poly: list[Tuple[float, float]],
    bbox: Tuple[int, int, int, int],
) -> Image.Image:
    """
    Extracts ONLY the real closed eyelid + eyelash region from `avatar-blink.png`,
    dilated past the lash/sclera rim so zero open-eye sclera sliver leaks under the lashes,
    and perimeter-matched cleanly to `avatar-front.png`.
    """
    h, w, _ = front_rgb.shape
    x0, y0, x1, y1 = bbox
    raw_socket = rasterize_polygon(w, h, socket_poly, feather=0.0) > 0.1
    # Dilate 14px past the sclera aperture so both upper-lid crease and lower-lid skin come from avatar-blink.png
    dilated_socket = binary_dilation(raw_socket, iterations=14)
    sub_mask = gaussian_filter(dilated_socket[y0:y1, x0:x1].astype(np.float32), sigma=3.5)

    sub_front = front_rgb[y0:y1, x0:x1]
    sub_blink = blink_rgb[y0:y1, x0:x1]

    # Color-match perimeter skin delta gently so transition across outer lid skin is invisible
    border = (sub_mask > 0.04) & (sub_mask < 0.35)
    if np.any(border):
        delta = np.median(sub_front[border] - sub_blink[border], axis=0)
        sub_blink = np.clip(sub_blink + delta * 0.6, 0.0, 255.0)

    inner_blend = np.clip(sub_mask * 1.15, 0.0, 1.0)[:, :, None]
    patch = sub_front * (1.0 - inner_blend) + sub_blink * inner_blend

    rgba = np.dstack([np.clip(patch, 0, 255), np.full((y1 - y0, x1 - x0), 255.0)]).astype(np.uint8)
    return Image.fromarray(rgba, mode="RGBA")


def extend_neck_behind_jaw(rgb: np.ndarray, alpha: np.ndarray, jaw_y_per_x: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
    """Extends shaded neck skin ~95px upward behind the beard/chin contour in torso_albedo."""
    h, w, _ = rgb.shape
    out_rgb = rgb.copy()
    out_alpha = alpha.copy()

    for x in range(460, 1320):
        jy = int(jaw_y_per_x[x])
        sample_y0 = min(h - 1, jy + 22)
        sample_y1 = min(h, jy + 52)
        if sample_y1 <= sample_y0:
            continue
        strip_rgb = rgb[sample_y0:sample_y1, x]
        strip_a = alpha[sample_y0:sample_y1, x]
        valid = strip_a > 0.75
        if not np.any(valid):
            continue
        base_color = np.median(strip_rgb[valid], axis=0)
        top_y = max(0, jy - 95)
        for y in range(top_y, jy + 26):
            t = np.clip((jy + 22 - y) / 95.0, 0.0, 1.0)
            shadow = 1.0 - 0.25 * (t ** 1.1)
            if y < jy + 20:
                blend = np.clip((jy + 20 - y) / 22.0, 0.0, 1.0)
                target_rgb = base_color * shadow
                out_rgb[y, x] = out_rgb[y, x] * (1.0 - blend) + target_rgb * blend
                top_fade = np.clip((y - top_y) / 16.0, 0.0, 1.0)
                out_alpha[y, x] = max(out_alpha[y, x], blend * top_fade)

    return out_rgb, out_alpha


def build_depth_maps(w: int, h: int) -> Tuple[np.ndarray, np.ndarray]:
    """Constructs C1-continuous 2.5D depth relief maps scaled to 1792x2400."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)

    def ellipse_bump(cx: float, cy: float, rx: float, ry: float, power: float = 1.0) -> np.ndarray:
        d2 = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
        return np.clip(1.0 - d2, 0.0, 1.0) ** power

    head_d = np.full((h, w), 0.30, dtype=np.float32)
    head_d += 0.34 * ellipse_bump(875, 860, 528, 660, power=0.85)
    head_d += 0.14 * ellipse_bump(875, 925, 345, 445, power=1.0)
    head_d += 0.14 * ellipse_bump(900, 950, 118, 152, power=1.2)
    head_d += 0.10 * ellipse_bump(908, 1008, 86, 80, power=1.3)
    head_d += 0.06 * ellipse_bump(900, 795, 355, 115, power=1.1)
    head_d += 0.06 * ellipse_bump(904, 1230, 215, 175, power=1.1)
    head_d += 0.08 * ellipse_bump(842, 365, 428, 265, power=1.1)
    head_d -= 0.14 * ellipse_bump(410, 1010, 112, 175, power=1.0)
    head_d -= 0.14 * ellipse_bump(1360, 970, 108, 175, power=1.0)
    head_d = np.clip(gaussian_filter(head_d, sigma=36.0), 0.08, 0.98)

    torso_d = np.full((h, w), 0.22, dtype=np.float32)
    torso_d += 0.22 * ellipse_bump(890, 1655, 222, 272, power=0.9)
    torso_d += 0.36 * ellipse_bump(885, 2050, 790, 480, power=0.85)
    torso_d += 0.18 * ellipse_bump(875, 1895, 478, 255, power=1.0)
    torso_d += 0.10 * ellipse_bump(635, 1830, 172, 172, power=1.1)
    torso_d += 0.08 * ellipse_bump(1095, 1815, 165, 165, power=1.1)
    torso_d = np.clip(gaussian_filter(torso_d, sigma=40.0), 0.08, 0.96)

    return head_d, torso_d


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    front_im = Image.open(FRONT_PATH).convert("RGB")
    blink_im = Image.open(BLINK_PATH).convert("RGB")
    left60_im = Image.open(LEFT60_PATH).convert("RGB")

    w, h = front_im.size
    assert blink_im.size == (w, h), "avatar-blink.png dimensions mismatch"

    front_rgb = np.array(front_im, dtype=np.float32)
    blink_rgb = np.array(blink_im, dtype=np.float32)
    left60_rgb = np.array(left60_im, dtype=np.float32)

    # Measure landmark alignment diagnostics for metadata
    blink_nose_diff = float(np.abs(front_rgb[920:1350, 600:1150] - blink_rgb[920:1350, 600:1150]).mean())
    left60_head_diff = float(np.abs(front_rgb[100:1500, :] - left60_rgb[100:1500, :]).mean())
    print(f"Loaded 1792x2400 assets. blink_nose_diff={blink_nose_diff:.2f}, left60_head_diff={left60_head_diff:.2f}")

    # 1. Remove checkerboard background & heal bottom-right watermark
    clean_rgb, char_alpha = remove_checkerboard_matte(front_rgb)
    clean_rgb = heal_hoodie_watermark(clean_rgb)

    # 2. Eye socket masks
    left_socket = rasterize_polygon(w, h, LEFT_EYE_POLY, feather=1.3)
    right_socket = rasterize_polygon(w, h, RIGHT_EYE_POLY, feather=1.3)

    # 3. Extract original iris+pupil sprites from avatar-front.png
    iris_left = extract_iris_sprite(front_rgb, center=(779.0, 818.0), rx=37.2, ry=36.2, out_size=192)
    iris_right_src = extract_iris_sprite(front_rgb, center=(779.0, 818.0), rx=37.2, ry=36.2, out_size=192)
    iris_right_narrow = iris_right_src.resize((164, 192), Image.Resampling.LANCZOS)
    iris_right_canvas = Image.new("RGBA", (192, 192), (0, 0, 0, 0))
    iris_right_canvas.paste(iris_right_narrow, ((192 - 164) // 2, 0))

    iris_left.save(OUT_DIR / "iris_left.png")
    iris_right_canvas.save(OUT_DIR / "iris_right.png")

    # 4. Reconstruct clean shaded sclera inside head_albedo
    head_cleaned = reconstruct_clean_sclera(
        clean_rgb,
        left_socket,
        iris_center=(779.0, 818.0),
        iris_rx=38.0,
        iris_ry=37.0,
        sheen_box=(655, 790, 745, 845),
    )
    head_cleaned = reconstruct_clean_sclera(
        head_cleaned,
        right_socket,
        iris_center=(1152.5, 792.5),
        iris_rx=32.5,
        iris_ry=35.5,
        sheen_box=(1080, 765, 1125, 825),
    )

    # 5. Extract real closed-eyelid regions from pixel-aligned avatar-blink.png
    left_eyelid_box = (596, 748, 844, 906)
    right_eyelid_box = (978, 724, 1216, 882)
    eyelid_left = extract_blink_eyelid_patch(front_rgb, blink_rgb, LEFT_EYE_POLY, left_eyelid_box)
    eyelid_right = extract_blink_eyelid_patch(front_rgb, blink_rgb, RIGHT_EYE_POLY, right_eyelid_box)
    eyelid_left.save(OUT_DIR / "eyelid_left.png")
    eyelid_right.save(OUT_DIR / "eyelid_right.png")

    # 6. Split Head vs Torso cleanly along jawline curve + extend neck behind chin
    jaw_xs = np.array([p[0] for p in JAW_SPLIT_POLY], dtype=np.float32)
    jaw_ys = np.array([p[1] for p in JAW_SPLIT_POLY], dtype=np.float32)
    jaw_y_per_x = np.interp(np.arange(w, dtype=np.float32), jaw_xs, jaw_ys)

    yy, _ = np.mgrid[0:h, 0:w].astype(np.float32)
    head_region = np.clip((jaw_y_per_x[None, :] - yy + 4.0) / 8.0, 0.0, 1.0)
    torso_region = 1.0 - head_region

    head_alpha = char_alpha * head_region
    torso_alpha_raw = char_alpha * torso_region
    torso_rgb, torso_alpha = extend_neck_behind_jaw(clean_rgb, torso_alpha_raw, jaw_y_per_x)

    head_rgba = np.dstack([np.clip(head_cleaned, 0, 255), np.clip(head_alpha * 255.0, 0, 255)]).astype(np.uint8)
    torso_rgba = np.dstack([np.clip(torso_rgb, 0, 255), np.clip(torso_alpha * 255.0, 0, 255)]).astype(np.uint8)
    Image.fromarray(head_rgba, mode="RGBA").save(OUT_DIR / "head_albedo.png")
    Image.fromarray(torso_rgba, mode="RGBA").save(OUT_DIR / "torso_albedo.png")

    # 7. Eye socket & upper-lid AO mask texture
    ao_left = np.clip((left_socket - np.roll(left_socket, 10, axis=0)) * 1.4, 0.0, 1.0) * left_socket
    ao_right = np.clip((right_socket - np.roll(right_socket, 10, axis=0)) * 1.4, 0.0, 1.0) * right_socket
    ao_zone = gaussian_filter(np.maximum(ao_left, ao_right), sigma=3.2)

    eye_masks = np.dstack([
        np.clip(left_socket * 255.0, 0, 255),
        np.clip(right_socket * 255.0, 0, 255),
        np.clip(ao_zone * 255.0, 0, 255),
        np.full((h, w), 255, dtype=np.float32),
    ]).astype(np.uint8)
    Image.fromarray(eye_masks, mode="RGBA").save(OUT_DIR / "eye_masks.png")

    # 8. Smooth C1-continuous depth maps
    head_depth, torso_depth = build_depth_maps(w, h)
    Image.fromarray(np.clip(head_depth * 255.0, 0, 255).astype(np.uint8), mode="L").save(OUT_DIR / "head_depth.png")
    Image.fromarray(np.clip(torso_depth * 255.0, 0, 255).astype(np.uint8), mode="L").save(OUT_DIR / "torso_depth.png")

    def px_to_uv(x: float, y: float) -> Tuple[float, float]:
        return (round(x / w, 6), round(1.0 - y / h, 6))

    def box_to_uv(box: Tuple[int, int, int, int]) -> dict:
        x0, y0, x1, y1 = box
        return {
            "uMin": round(x0 / w, 6),
            "uMax": round(x1 / w, 6),
            "vMin": round(1.0 - y1 / h, 6),
            "vMax": round(1.0 - y0 / h, 6),
        }

    metadata = {
        "width": w,
        "height": h,
        "aspect": round(w / h, 6),
        "alignment": {
            "blinkToFrontOffsetPx": [0, 0],
            "blinkNoseRegionMeanDiff": round(blink_nose_diff, 3),
            "left60HeadMeanDiff": round(left60_head_diff, 3),
            "left60UsedForMorph": False,
        },
        "leftEye": {
            "neutralUv": px_to_uv(718.0, 825.0),
            "irisHalfSizeUv": [round(39.0 / w, 6), round(38.0 / h, 6)],
            "maxGazeUv": [round(53.0 / w, 6), round(19.0 / h, 6)],
            "eyelidBoxUv": box_to_uv(left_eyelid_box),
            "socketYBoundsUv": [round(1.0 - 885.0 / h, 6), round(1.0 - 766.0 / h, 6)],
            "closedLashYNorm": round((885.0 - 871.0) / (885.0 - 766.0), 4),
        },
        "rightEye": {
            "neutralUv": px_to_uv(1098.0, 802.0),
            "irisHalfSizeUv": [round(37.5 / w, 6), round(37.0 / h, 6)],
            "maxGazeUv": [round(46.0 / w, 6), round(18.0 / h, 6)],
            "eyelidBoxUv": box_to_uv(right_eyelid_box),
            "socketYBoundsUv": [round(1.0 - 857.0 / h, 6), round(1.0 - 743.0 / h, 6)],
            "closedLashYNorm": round((857.0 - 847.0) / (857.0 - 743.0), 4),
        },
        "headPivotUv": px_to_uv(892.0, 1345.0),
    }
    (OUT_DIR / "metadata.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    print(f"Generated upgraded 1792x2400 derived assets in {OUT_DIR}")


if __name__ == "__main__":
    main()
