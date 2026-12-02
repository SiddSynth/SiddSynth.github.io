/**
 * Adapted from sen-3d-resume (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 *
 * Single source of truth for scroll-linked focus points shared between
 * CharacterRig (2.5D camera & pose adapter) and Resume.tsx timeline entries.
 */

export const FOCUS_POINTS = [
  'focus-1',
  'focus-2',
  'focus-3',
  'focus-4',
  'focus-5',
] as const;

export type FocusPointId = (typeof FOCUS_POINTS)[number];

export interface AvatarFocusPose {
  id: string;
  charX: number;
  charY: number;
  charRotY: number;
  charRotX: number;
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  gazeBiasX: number;
  gazeBiasY: number;
}

/** Hero framing (s = -1): complete head & headroom centered cleanly above hero copy */
export const HERO_POSE: AvatarFocusPose = {
  id: 'focus-start',
  charX: 0.0,
  charY: 0.06,
  charRotY: 0.0,
  charRotX: 0.0,
  camX: 0.0,
  camY: 0.14,
  camZ: 6.55,
  lookX: 0.0,
  lookY: 0.12,
  gazeBiasX: 0.0,
  gazeBiasY: 0.04,
};

/**
 * Scroll-linked timeline focus poses (s = 0..M-1), paired 1:1 with FOCUS_POINTS.
 * Docks the 2.5D character to the left while the timeline scrolls on the right,
 * with subtle depth, zoom, and gaze shifts per stop, plus a right-side framing pose
 * on focus-5 / Works transition so both sides of the viewport are framed cleanly.
 */
export const FOCUS_POSES: Record<FocusPointId, AvatarFocusPose> = {
  'focus-1': {
    id: 'focus-1',
    charX: -1.10,
    charY: 0.04,
    charRotY: 0.16,
    charRotX: 0.015,
    camX: 0.04,
    camY: 0.24,
    camZ: 5.15,
    lookX: 0.0,
    lookY: 0.22,
    gazeBiasX: 0.32,
    gazeBiasY: 0.04,
  },
  'focus-2': {
    id: 'focus-2',
    charX: -1.04,
    charY: 0.06,
    charRotY: 0.19,
    charRotX: -0.01,
    camX: 0.06,
    camY: 0.30,
    camZ: 4.75,
    lookX: 0.02,
    lookY: 0.28,
    gazeBiasX: 0.38,
    gazeBiasY: 0.0,
  },
  'focus-3': {
    id: 'focus-3',
    charX: -1.16,
    charY: 0.02,
    charRotY: 0.14,
    charRotX: 0.02,
    camX: 0.02,
    camY: 0.18,
    camZ: 5.35,
    lookX: 0.0,
    lookY: 0.16,
    gazeBiasX: 0.28,
    gazeBiasY: -0.04,
  },
  'focus-4': {
    id: 'focus-4',
    charX: -1.02,
    charY: 0.05,
    charRotY: 0.18,
    charRotX: 0.01,
    camX: 0.05,
    camY: 0.26,
    camZ: 4.85,
    lookX: 0.02,
    lookY: 0.24,
    gazeBiasX: 0.34,
    gazeBiasY: 0.06,
  },
  'focus-5': {
    id: 'focus-5',
    charX: -1.08,
    charY: 0.04,
    charRotY: 0.15,
    charRotX: 0.0,
    camX: 0.02,
    camY: 0.20,
    camZ: 5.25,
    lookX: 0.0,
    lookY: 0.18,
    gazeBiasX: 0.30,
    gazeBiasY: 0.02,
  },
};

/** Works entrance pose: character shifts cleanly to the right side of viewport as gallery enters */
export const WORKS_POSE: AvatarFocusPose = {
  id: 'focus-works',
  charX: 1.08,
  charY: 0.04,
  charRotY: -0.17,
  charRotX: 0.015,
  camX: -0.04,
  camY: 0.22,
  camZ: 5.25,
  lookX: 0.0,
  lookY: 0.20,
  gazeBiasX: -0.32,
  gazeBiasY: 0.04,
};
