import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import {
  CharacterMetadata,
  HEAD_FRAGMENT_SHADER,
  HEAD_VERTEX_SHADER,
  TORSO_FRAGMENT_SHADER,
  TORSO_VERTEX_SHADER,
  configureCrispTexture,
} from '../shaders/characterShaders';
import {
  AvatarFocusPose,
  CONTACT_POSE,
  FOCUS_POINTS,
  FOCUS_POSES,
  HERO_POSE,
  WORKS_POSE,
} from '../data/focusPoints';
import { useStore } from '../store';

interface LoadedAssets {
  meta: CharacterMetadata;
  headAlbedo: THREE.Texture;
  headDepth: THREE.Texture;
  torsoAlbedo: THREE.Texture;
  torsoDepth: THREE.Texture;
  eyeMasks: THREE.Texture;
  irisLeft: THREE.Texture;
  irisRight: THREE.Texture;
  eyelidLeft: THREE.Texture;
  eyelidRight: THREE.Texture;
}

const PLANE_HEIGHT = 4.0;
const NODE_LINE = 0.3;
const DWELL = 0.32;

function dwellSmooth(t: number): number {
  if (t < DWELL) return 0;
  if (t > 1 - DWELL) return 1;
  return THREE.MathUtils.smoothstep((t - DWELL) / (1 - 2 * DWELL), 0, 1);
}

function lerpPose(out: AvatarFocusPose, a: AvatarFocusPose, b: AvatarFocusPose, alpha: number) {
  out.charX = THREE.MathUtils.lerp(a.charX, b.charX, alpha);
  out.charY = THREE.MathUtils.lerp(a.charY, b.charY, alpha);
  out.charRotY = THREE.MathUtils.lerp(a.charRotY, b.charRotY, alpha);
  out.charRotX = THREE.MathUtils.lerp(a.charRotX, b.charRotX, alpha);
  out.camX = THREE.MathUtils.lerp(a.camX, b.camX, alpha);
  out.camY = THREE.MathUtils.lerp(a.camY, b.camY, alpha);
  out.camZ = THREE.MathUtils.lerp(a.camZ, b.camZ, alpha);
  out.lookX = THREE.MathUtils.lerp(a.lookX, b.lookX, alpha);
  out.lookY = THREE.MathUtils.lerp(a.lookY, b.lookY, alpha);
  out.gazeBiasX = THREE.MathUtils.lerp(a.gazeBiasX, b.gazeBiasX, alpha);
  out.gazeBiasY = THREE.MathUtils.lerp(a.gazeBiasY, b.gazeBiasY, alpha);
}

export function CharacterRig() {
  const { camera, size } = useThree();
  const [assets, setAssets] = useState<LoadedAssets | null>(null);

  const paused = useStore((s) => s.paused);
  const blinkNonce = useStore((s) => s.blinkNonce);
  const setLoadProgress = useStore((s) => s.setLoadProgress);
  const setAssetsReady = useStore((s) => s.setAssetsReady);
  const setActiveFocusIndex = useStore((s) => s.setActiveFocusIndex);

  const rootGroupRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const headMatRef = useRef<THREE.ShaderMaterial>(null);
  const torsoMatRef = useRef<THREE.ShaderMaterial>(null);

  const pointerTarget = useRef(new THREE.Vector2(0, 0));
  const lastPointerMove = useRef(performance.now());
  const gazeCurrent = useRef(new THREE.Vector2(0, 0));
  const headRotCurrent = useRef(new THREE.Vector2(0, 0));
  const blinkState = useRef({ left: 0, right: 0 });
  const blinkTimeline = useRef<gsap.core.Timeline | null>(null);

  const anchorEls = useRef<(HTMLElement | null)[] | null>(null);
  const galleryEl = useRef<HTMLElement | null>(null);
  const contactEl = useRef<HTMLElement | null>(null);
  const lastReportedFocus = useRef(-99);

  const stageTarget = useRef<AvatarFocusPose>({ ...HERO_POSE });
  const stageCurrent = useRef<AvatarFocusPose>({ ...HERO_POSE });
  const lookAtVec = useMemo(() => new THREE.Vector3(), []);

  // Load 1792x2400 derived assets via relative BASE_URL with real progress tracking
  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    const base = `${import.meta.env.BASE_URL}assets/character/`;
    const total = 10;
    let done = 0;

    const tick = () => {
      done += 1;
      if (!cancelled) {
        setLoadProgress(Math.round((done / total) * 100));
      }
    };

    const loadTex = (file: string, srgb: boolean) =>
      new Promise<THREE.Texture>((resolve, reject) => {
        loader.load(
          `${base}${file}`,
          (tex) => {
            tick();
            resolve(configureCrispTexture(tex, srgb));
          },
          undefined,
          reject
        );
      });

    Promise.all([
      fetch(`${base}metadata.json`)
        .then((r) => r.json() as Promise<CharacterMetadata>)
        .then((m) => {
          tick();
          return m;
        }),
      loadTex('head_albedo.png', true),
      loadTex('head_depth.png', false),
      loadTex('torso_albedo.png', true),
      loadTex('torso_depth.png', false),
      loadTex('eye_masks.png', false),
      loadTex('iris_left.png', true),
      loadTex('iris_right.png', true),
      loadTex('eyelid_left.png', true),
      loadTex('eyelid_right.png', true),
    ])
      .then(
        ([
          meta,
          headAlbedo,
          headDepth,
          torsoAlbedo,
          torsoDepth,
          eyeMasks,
          irisLeft,
          irisRight,
          eyelidLeft,
          eyelidRight,
        ]) => {
          if (cancelled) return;
          setAssets({
            meta,
            headAlbedo,
            headDepth,
            torsoAlbedo,
            torsoDepth,
            eyeMasks,
            irisLeft,
            irisRight,
            eyelidLeft,
            eyelidRight,
          });
          setAssetsReady(true);
        }
      )
      .catch((err) => {
        console.error('Failed to load character assets:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [setAssetsReady, setLoadProgress]);

  // Global pointer tracking + non-interactive canvas click-to-blink
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerTarget.current.set(
        THREE.MathUtils.clamp(nx, -1, 1),
        THREE.MathUtils.clamp(ny, -1, 1)
      );
      lastPointerMove.current = performance.now();
    };

    const onPointerLeave = () => {
      pointerTarget.current.set(0.04, 0.06);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, .wk-card, .wk-detail, .tl-body')) return;
      playBlink(true);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  });

  // Natural asymmetric blinking using real extracted avatar-blink.png eyelids
  const playBlink = (allowDouble = false) => {
    if (useStore.getState().paused) return;
    blinkTimeline.current?.kill();
    const state = blinkState.current;
    const tl = gsap.timeline();

    tl.to(state, { left: 1, duration: 0.075, ease: 'power2.in' }, 0)
      .to(state, { right: 1, duration: 0.078, ease: 'power2.in' }, 0.012)
      .to(state, { left: 0, duration: 0.145, ease: 'power2.out' }, 0.115)
      .to(state, { right: 0, duration: 0.15, ease: 'power2.out' }, 0.127);

    if (allowDouble && Math.random() < 0.22) {
      tl.to(state, { left: 1, duration: 0.07, ease: 'power2.in' }, 0.35)
        .to(state, { right: 1, duration: 0.072, ease: 'power2.in' }, 0.36)
        .to(state, { left: 0, duration: 0.14, ease: 'power2.out' }, 0.45)
        .to(state, { right: 0, duration: 0.145, ease: 'power2.out' }, 0.462);
    }

    blinkTimeline.current = tl;
  };

  useEffect(() => {
    if (blinkNonce > 0) {
      playBlink(false);
    }
  }, [blinkNonce]);

  useEffect(() => {
    if (paused) {
      blinkTimeline.current?.kill();
      blinkState.current.left = 0;
      blinkState.current.right = 0;
      return;
    }

    let timerId: number;
    const scheduleNext = () => {
      const delay = 2300 + Math.random() * 3400;
      timerId = window.setTimeout(() => {
        playBlink(true);
        scheduleNext();
      }, delay);
    };
    timerId = window.setTimeout(() => {
      playBlink(false);
      scheduleNext();
    }, 1050);

    return () => {
      window.clearTimeout(timerId);
      blinkTimeline.current?.kill();
    };
  }, [paused]);

  const { planeW, planeH, pivotX, pivotY, headUniforms, torsoUniforms } = useMemo(() => {
    if (!assets) {
      return {
        planeW: 2.987,
        planeH: PLANE_HEIGHT,
        pivotX: 0,
        pivotY: -0.25,
        headUniforms: null,
        torsoUniforms: null,
      };
    }

    const { meta } = assets;
    const h = PLANE_HEIGHT;
    const w = h * meta.aspect;
    const px = (meta.headPivotUv[0] - 0.5) * w;
    const py = (meta.headPivotUv[1] - 0.5) * h;

    const headU = {
      uAlbedoMap: { value: assets.headAlbedo },
      uDepthMap: { value: assets.headDepth },
      uEyeMasks: { value: assets.eyeMasks },
      uIrisLeft: { value: assets.irisLeft },
      uIrisRight: { value: assets.irisRight },
      uEyelidLeft: { value: assets.eyelidLeft },
      uEyelidRight: { value: assets.eyelidRight },
      uDepthScale: { value: 0.27 },
      uIdleFloat: { value: 0 },
      uLeftEyeCenter: { value: new THREE.Vector2(...meta.leftEye.neutralUv) },
      uRightEyeCenter: { value: new THREE.Vector2(...meta.rightEye.neutralUv) },
      uLeftIrisHalf: { value: new THREE.Vector2(...meta.leftEye.irisHalfSizeUv) },
      uRightIrisHalf: { value: new THREE.Vector2(...meta.rightEye.irisHalfSizeUv) },
      uLeftMaxGaze: { value: new THREE.Vector2(...meta.leftEye.maxGazeUv) },
      uRightMaxGaze: { value: new THREE.Vector2(...meta.rightEye.maxGazeUv) },
      uLeftBox: {
        value: new THREE.Vector4(
          meta.leftEye.eyelidBoxUv.uMin,
          meta.leftEye.eyelidBoxUv.vMin,
          meta.leftEye.eyelidBoxUv.uMax,
          meta.leftEye.eyelidBoxUv.vMax
        ),
      },
      uRightBox: {
        value: new THREE.Vector4(
          meta.rightEye.eyelidBoxUv.uMin,
          meta.rightEye.eyelidBoxUv.vMin,
          meta.rightEye.eyelidBoxUv.uMax,
          meta.rightEye.eyelidBoxUv.vMax
        ),
      },
      uLeftYBounds: { value: new THREE.Vector2(...meta.leftEye.socketYBoundsUv) },
      uRightYBounds: { value: new THREE.Vector2(...meta.rightEye.socketYBoundsUv) },
      uLeftClosedLashY: { value: meta.leftEye.closedLashYNorm },
      uRightClosedLashY: { value: meta.rightEye.closedLashYNorm },
      uGaze: { value: new THREE.Vector2(0, 0) },
      uBlinkLeft: { value: 0 },
      uBlinkRight: { value: 0 },
      uHeadAngle: { value: new THREE.Vector2(0, 0) },
    };

    const torsoU = {
      uAlbedoMap: { value: assets.torsoAlbedo },
      uDepthMap: { value: assets.torsoDepth },
      uDepthScale: { value: 0.24 },
      uBreath: { value: 0 },
      uSway: { value: 0 },
      uParallax: { value: new THREE.Vector2(0, 0) },
    };

    return {
      planeW: w,
      planeH: h,
      pivotX: px,
      pivotY: py,
      headUniforms: headU,
      torsoUniforms: torsoU,
    };
  }, [assets]);

  // Single unified render loop: scroll-linked focus-point tracking + eye/head kinematics + breathing
  useFrame((state, rawDelta) => {
    if (!assets || !headMatRef.current || !torsoMatRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Compute continuous focus index `s` from [data-point="focus-*"] DOM anchors (adapted from sen-3d-resume)
    const M = FOCUS_POINTS.length;
    if (!anchorEls.current || anchorEls.current.some((el) => !el || !el.isConnected)) {
      anchorEls.current = FOCUS_POINTS.map((n) =>
        document.querySelector<HTMLElement>(`[data-point="${n}"]`)
      );
    }
    if (!galleryEl.current || !galleryEl.current.isConnected) {
      galleryEl.current = document.querySelector<HTMLElement>('.wk-gallery');
    }
    if (!contactEl.current || !contactEl.current.isConnected) {
      contactEl.current = document.querySelector<HTMLElement>('.contact-section');
    }

    let s = -1;
    const els = anchorEls.current;
    if (els && els.length === M && els.every(Boolean)) {
      const ih = window.innerHeight || 800;
      const refLine = window.scrollY + ih * NODE_LINE;
      const tops = els.map((el) => el!.getBoundingClientRect().top + window.scrollY);
      if (refLine <= tops[0]) {
        const heroScroll = Math.max(1, tops[0] - ih * NODE_LINE);
        s = -1 + dwellSmooth(THREE.MathUtils.clamp(window.scrollY / heroScroll, 0, 1));
      } else if (refLine >= tops[M - 1]) {
        s = M - 1;
      } else {
        for (let i = 0; i < M - 1; i++) {
          if (refLine <= tops[i + 1]) {
            const p = (refLine - tops[i]) / Math.max(1, tops[i + 1] - tops[i]);
            s = i + dwellSmooth(p);
            break;
          }
        }
      }
    }

    // Check Works entrance & Contact closing scene progress
    const ih = window.innerHeight || 800;
    let worksBlend = 0;
    if (galleryEl.current) {
      const rectTop = galleryEl.current.getBoundingClientRect().top;
      if (rectTop < ih) {
        worksBlend = THREE.MathUtils.clamp(1 - rectTop / ih, 0, 1);
      }
    }

    let contactBlend = 0;
    if (contactEl.current) {
      const cTop = contactEl.current.getBoundingClientRect().top;
      if (cTop < ih * 0.94) {
        contactBlend = THREE.MathUtils.clamp((ih * 0.94 - cTop) / (ih * 0.72), 0, 1);
      }
    }

    // Report active discrete focus index for subtle UI highlight
    const discreteIdx =
      contactBlend > 0.35 ? M + 1 : worksBlend > 0.35 ? M : s < -0.5 ? -1 : Math.round(THREE.MathUtils.clamp(s, 0, M - 1));
    if (discreteIdx !== lastReportedFocus.current) {
      lastReportedFocus.current = discreteIdx;
      setActiveFocusIndex(discreteIdx);
    }

    // Interpolate 2.5D avatar pose cleanly across Hero -> Story Focus Points -> Works Entrance -> Closing Portrait
    if (contactBlend > 0.001) {
      lerpPose(stageTarget.current, WORKS_POSE, CONTACT_POSE, THREE.MathUtils.smoothstep(contactBlend, 0, 1));
    } else if (worksBlend > 0.001) {
      const lastPose = FOCUS_POSES[FOCUS_POINTS[M - 1]];
      lerpPose(stageTarget.current, lastPose, WORKS_POSE, THREE.MathUtils.smoothstep(worksBlend, 0, 0.85));
    } else if (s < 0) {
      const firstPose = FOCUS_POSES[FOCUS_POINTS[0]];
      lerpPose(stageTarget.current, HERO_POSE, firstPose, THREE.MathUtils.clamp(s + 1, 0, 1));
    } else {
      const scIdx = THREE.MathUtils.clamp(s, 0, M - 1);
      const iA = Math.floor(scIdx);
      const iB = Math.min(iA + 1, M - 1);
      const frac = scIdx - iA;
      lerpPose(
        stageTarget.current,
        FOCUS_POSES[FOCUS_POINTS[iA]],
        FOCUS_POSES[FOCUS_POINTS[iB]],
        frac
      );
    }

    const eyeLerp = 1 - Math.exp(-13.5 * delta);
    const headLerp = 1 - Math.exp(-5.0 * delta);
    const stageLerp = 1 - Math.exp(-6.5 * delta);

    lerpPose(stageCurrent.current, stageCurrent.current, stageTarget.current, stageLerp);
    const sc = stageCurrent.current;

    // 2. Responsive framing (desktop left/right docking vs mobile centered pullback)
    const aspect = size.width / Math.max(1, size.height);
    const isNarrow = aspect < 0.88;
    const horizScale = isNarrow ? 0.14 : aspect < 1.15 ? 0.56 : 1.0;
    const mobileZoomBoost = aspect < 0.85 ? (0.85 - aspect) * 2.15 : 0;
    const mobileYShift = isNarrow ? -0.06 : 0;

    if (rootGroupRef.current) {
      rootGroupRef.current.position.set(sc.charX * horizScale, sc.charY + mobileYShift, 0);
      rootGroupRef.current.rotation.y = sc.charRotY * (isNarrow ? 0.45 : 1.0);
      rootGroupRef.current.rotation.x = sc.charRotX;
    }

    camera.position.set(
      sc.camX * horizScale,
      sc.camY + (isNarrow ? -0.06 : 0),
      sc.camZ + mobileZoomBoost
    );
    lookAtVec.set(sc.lookX * horizScale, sc.lookY + (isNarrow ? -0.08 : 0), 0.18);
    camera.lookAt(lookAtVec);

    // 3. Cursor-following pupils behind glasses + idle micro-saccades
    const charScreenBias = sc.charX * horizScale * 0.25;
    let targetGazeX = THREE.MathUtils.clamp(pointerTarget.current.x - charScreenBias, -1, 1);
    let targetGazeY = pointerTarget.current.y;

    const idleSec = (performance.now() - lastPointerMove.current) / 1000;
    if (!paused && idleSec > 2.2) {
      const wanderX = sc.gazeBiasX + Math.sin(t * 0.65) * 0.18 + Math.sin(t * 1.85) * 0.05;
      const wanderY = sc.gazeBiasY + Math.cos(t * 0.52) * 0.15 + 0.06;
      const idleMix = THREE.MathUtils.clamp((idleSec - 2.2) / 1.4, 0, 0.82);
      targetGazeX = THREE.MathUtils.lerp(targetGazeX, wanderX, idleMix);
      targetGazeY = THREE.MathUtils.lerp(targetGazeY, wanderY, idleMix);
    } else if (!paused) {
      targetGazeX = THREE.MathUtils.clamp(targetGazeX + sc.gazeBiasX * 0.22, -1, 1);
      targetGazeY = THREE.MathUtils.clamp(targetGazeY + sc.gazeBiasY * 0.22, -1, 1);
    }

    if (paused) {
      targetGazeX = sc.gazeBiasX * 0.35;
      targetGazeY = sc.gazeBiasY * 0.35;
    }

    gazeCurrent.current.x = THREE.MathUtils.lerp(gazeCurrent.current.x, targetGazeX, eyeLerp);
    gazeCurrent.current.y = THREE.MathUtils.lerp(gazeCurrent.current.y, targetGazeY, eyeLerp);

    const gLen = Math.hypot(gazeCurrent.current.x, gazeCurrent.current.y * 1.15);
    const clampedGazeX = gLen > 1 ? gazeCurrent.current.x / gLen : gazeCurrent.current.x;
    const clampedGazeY = gLen > 1 ? gazeCurrent.current.y / gLen : gazeCurrent.current.y;

    // 4. Subtle head follow + respiratory breathing & idle motion
    const breathPhase = paused ? 0 : 0.5 - 0.5 * Math.cos(t * 1.42) + 0.1 * Math.sin(t * 2.84);
    const idleYaw = paused ? 0 : Math.sin(t * 0.48) * 0.015;
    const idlePitch = paused ? 0 : Math.cos(t * 0.71) * 0.012 + breathPhase * 0.013;
    const idleRoll = paused ? 0 : Math.sin(t * 0.37) * 0.012;

    const targetYaw = paused ? 0 : clampedGazeX * 0.09 + idleYaw;
    const targetPitch = paused ? 0 : -clampedGazeY * 0.06 + idlePitch;

    headRotCurrent.current.x = THREE.MathUtils.lerp(headRotCurrent.current.x, targetYaw, headLerp);
    headRotCurrent.current.y = THREE.MathUtils.lerp(headRotCurrent.current.y, targetPitch, headLerp);

    if (headGroupRef.current) {
      headGroupRef.current.rotation.y = headRotCurrent.current.x;
      headGroupRef.current.rotation.x = headRotCurrent.current.y;
      headGroupRef.current.rotation.z = -headRotCurrent.current.x * 0.24 + idleRoll;
      headGroupRef.current.position.y = pivotY + breathPhase * 0.016;
    }

    const hu = headMatRef.current.uniforms;
    hu.uGaze.value.set(clampedGazeX, clampedGazeY);
    hu.uBlinkLeft.value = blinkState.current.left;
    hu.uBlinkRight.value = blinkState.current.right;
    hu.uHeadAngle.value.set(
      headRotCurrent.current.x + sc.charRotY * 0.55,
      headRotCurrent.current.y + sc.charRotX * 0.55
    );
    hu.uIdleFloat.value = paused ? 0 : Math.sin(t * 1.1) * 0.004;

    const tu = torsoMatRef.current.uniforms;
    tu.uBreath.value = breathPhase;
    tu.uSway.value = headRotCurrent.current.x * 1.35;
    tu.uParallax.value.set(
      headRotCurrent.current.x + sc.charRotY * 0.5,
      headRotCurrent.current.y
    );
  });

  if (!assets || !headUniforms || !torsoUniforms) {
    return null;
  }

  return (
    <group ref={rootGroupRef}>
      <mesh position={[0, 0, -0.025]} renderOrder={1}>
        <planeGeometry args={[planeW, planeH, 96, 128]} />
        <shaderMaterial
          ref={torsoMatRef}
          vertexShader={TORSO_VERTEX_SHADER}
          fragmentShader={TORSO_FRAGMENT_SHADER}
          uniforms={torsoUniforms}
          transparent
          depthWrite={true}
        />
      </mesh>

      <group ref={headGroupRef} position={[pivotX, pivotY, 0.04]}>
        <mesh position={[-pivotX, -pivotY, -0.04]} renderOrder={2}>
          <planeGeometry args={[planeW, planeH, 128, 160]} />
          <shaderMaterial
            ref={headMatRef}
            vertexShader={HEAD_VERTEX_SHADER}
            fragmentShader={HEAD_FRAGMENT_SHADER}
            uniforms={headUniforms}
            transparent
            depthWrite={true}
          />
        </mesh>
      </group>
    </group>
  );
}
