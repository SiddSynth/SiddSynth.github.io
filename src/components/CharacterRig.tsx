import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CharacterMetadata,
  HEAD_FRAGMENT_SHADER,
  HEAD_VERTEX_SHADER,
  TORSO_FRAGMENT_SHADER,
  TORSO_VERTEX_SHADER,
  configureCrispTexture,
} from '../shaders/characterShaders';

gsap.registerPlugin(ScrollTrigger);

export interface SceneKeyframe {
  id: string;
  // Character placement & 3D turn in world units
  charX: number;
  charY: number;
  charRotY: number;
  charRotX: number;
  // Camera framing
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  // Subtle eye gaze orientation bias toward active content
  gazeBiasX: number;
  gazeBiasY: number;
}

export const SCENE_KEYFRAMES: SceneKeyframe[] = [
  // Scene 1: Complete character & hair crown visible, centered, generous headroom above hair
  {
    id: 'intro',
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
  },
  // Scene 2: Character smoothly docks left, angled slightly right toward right-hand content
  {
    id: 'left-stage',
    charX: -1.12,
    charY: 0.04,
    charRotY: 0.17,
    charRotX: 0.015,
    camX: 0.04,
    camY: 0.24,
    camZ: 5.15,
    lookX: 0.0,
    lookY: 0.22,
    gazeBiasX: 0.34,
    gazeBiasY: 0.02,
  },
  // Scene 3: Character smoothly glides right, angled slightly left toward left-hand content
  {
    id: 'right-stage',
    charX: 1.12,
    charY: 0.04,
    charRotY: -0.17,
    charRotX: 0.02,
    camX: -0.04,
    camY: 0.24,
    camZ: 5.05,
    lookX: 0.0,
    lookY: 0.22,
    gazeBiasX: -0.34,
    gazeBiasY: 0.04,
  },
  // Scene 4: Camera pulls back cleanly to a balanced, centered portrait with full headroom
  {
    id: 'centered-outro',
    charX: 0.0,
    charY: 0.08,
    charRotY: 0.0,
    charRotX: 0.0,
    camX: 0.0,
    camY: 0.10,
    camZ: 6.75,
    lookX: 0.0,
    lookY: 0.08,
    gazeBiasX: 0.0,
    gazeBiasY: 0.02,
  },
];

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

interface CharacterRigProps {
  paused: boolean;
  blinkSignal: number;
  onReady: () => void;
  onSceneChange: (index: number) => void;
}

const PLANE_HEIGHT = 4.0;

export function CharacterRig({
  paused,
  blinkSignal,
  onReady,
  onSceneChange,
}: CharacterRigProps) {
  const { camera, size } = useThree();
  const [assets, setAssets] = useState<LoadedAssets | null>(null);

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

  const stageTarget = useRef({ ...SCENE_KEYFRAMES[0] });
  const stageCurrent = useRef({ ...SCENE_KEYFRAMES[0] });
  const lookAtVec = useMemo(() => new THREE.Vector3(), []);

  // Load 1792x2400 derived assets
  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();

    const loadTex = (url: string, srgb: boolean) =>
      new Promise<THREE.Texture>((resolve, reject) => {
        loader.load(
          url,
          (tex) => resolve(configureCrispTexture(tex, srgb)),
          undefined,
          reject
        );
      });

    Promise.all([
      fetch('/assets/character/metadata.json').then((r) => r.json() as Promise<CharacterMetadata>),
      loadTex('/assets/character/head_albedo.png', true),
      loadTex('/assets/character/head_depth.png', false),
      loadTex('/assets/character/torso_albedo.png', true),
      loadTex('/assets/character/torso_depth.png', false),
      loadTex('/assets/character/eye_masks.png', false),
      loadTex('/assets/character/iris_left.png', true),
      loadTex('/assets/character/iris_right.png', true),
      loadTex('/assets/character/eyelid_left.png', true),
      loadTex('/assets/character/eyelid_right.png', true),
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
          onReady();
        }
      )
      .catch((err) => {
        console.error('Failed to load character assets:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [onReady]);

  // Global pointer & touch tracking
  useEffect(() => {
    const updateFromClient = (clientX: number, clientY: number) => {
      const nx = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerTarget.current.set(
        THREE.MathUtils.clamp(nx, -1, 1),
        THREE.MathUtils.clamp(ny, -1, 1)
      );
      lastPointerMove.current = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => updateFromClient(e.clientX, e.clientY);
    const onPointerLeave = () => pointerTarget.current.set(0.04, 0.06);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  // Natural asymmetric blinking using real extracted avatar-blink.png eyelids
  const playBlink = (allowDouble = false) => {
    if (paused) return;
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
    if (blinkSignal > 0) {
      playBlink(false);
    }
  }, [blinkSignal]);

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

  // Coordinated 4-Scene GSAP ScrollTrigger timeline + synchronized content cards
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('.scene-section');
    if (sections.length < SCENE_KEYFRAMES.length) return;

    const ctx = gsap.context(() => {
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.scroll-track',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9,
          onUpdate: (self) => {
            const idx = Math.min(
              SCENE_KEYFRAMES.length - 1,
              Math.round(self.progress * (SCENE_KEYFRAMES.length - 1))
            );
            onSceneChange(idx);
          },
        },
      });

      for (let i = 1; i < SCENE_KEYFRAMES.length; i++) {
        const kf = SCENE_KEYFRAMES[i];
        masterTl.to(stageTarget.current, {
          charX: kf.charX,
          charY: kf.charY,
          charRotY: kf.charRotY,
          charRotX: kf.charRotX,
          camX: kf.camX,
          camY: kf.camY,
          camZ: kf.camZ,
          lookX: kf.lookX,
          lookY: kf.lookY,
          gazeBiasX: kf.gazeBiasX,
          gazeBiasY: kf.gazeBiasY,
          duration: 1,
          ease: 'power1.inOut',
        });
      }

      // Synchronized content card reveal/exit transitions for Scenes 2 and 3 (and intro/outro)
      sections.forEach((sec, idx) => {
        const card = sec.querySelector<HTMLElement>('.scene-card');
        if (!card) return;
        if (idx === 0) {
          gsap.fromTo(
            card,
            { opacity: 1, y: 0 },
            {
              opacity: 0,
              y: -24,
              ease: 'power1.in',
              scrollTrigger: {
                trigger: sec,
                start: 'top top',
                end: 'bottom 45%',
                scrub: true,
              },
            }
          );
        } else {
          gsap.fromTo(
            card,
            { opacity: 0, y: 32 },
            {
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: sec,
                start: 'top 72%',
                end: 'center center',
                scrub: true,
              },
            }
          );
        }
      });
    });

    return () => ctx.revert();
  }, [onSceneChange]);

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

  useFrame((state, rawDelta) => {
    if (!assets || !headMatRef.current || !torsoMatRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    const eyeLerp = 1 - Math.exp(-13.5 * delta);
    const headLerp = 1 - Math.exp(-5.0 * delta);
    const stageLerp = 1 - Math.exp(-7.5 * delta);

    // 1. Smoothly damp scroll choreography targets
    const sc = stageCurrent.current;
    const st = stageTarget.current;
    sc.charX = THREE.MathUtils.lerp(sc.charX, st.charX, stageLerp);
    sc.charY = THREE.MathUtils.lerp(sc.charY, st.charY, stageLerp);
    sc.charRotY = THREE.MathUtils.lerp(sc.charRotY, st.charRotY, stageLerp);
    sc.charRotX = THREE.MathUtils.lerp(sc.charRotX, st.charRotX, stageLerp);
    sc.camX = THREE.MathUtils.lerp(sc.camX, st.camX, stageLerp);
    sc.camY = THREE.MathUtils.lerp(sc.camY, st.camY, stageLerp);
    sc.camZ = THREE.MathUtils.lerp(sc.camZ, st.camZ, stageLerp);
    sc.lookX = THREE.MathUtils.lerp(sc.lookX, st.lookX, stageLerp);
    sc.lookY = THREE.MathUtils.lerp(sc.lookY, st.lookY, stageLerp);
    sc.gazeBiasX = THREE.MathUtils.lerp(sc.gazeBiasX, st.gazeBiasX, stageLerp);
    sc.gazeBiasY = THREE.MathUtils.lerp(sc.gazeBiasY, st.gazeBiasY, stageLerp);

    // Responsive mobile framing: scale side-docking down & step camera back cleanly so full head stays in frame
    const aspect = size.width / Math.max(1, size.height);
    const isNarrow = aspect < 0.88;
    const horizScale = isNarrow ? 0.16 : aspect < 1.15 ? 0.58 : 1.0;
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

    // 2. Cursor-following gaze (relative to character's current horizontal position!) + idle micro-saccades
    const charScreenBias = (sc.charX * horizScale) * 0.25;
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
      targetGazeX = THREE.MathUtils.clamp(targetGazeX + sc.gazeBiasX * 0.25, -1, 1);
      targetGazeY = THREE.MathUtils.clamp(targetGazeY + sc.gazeBiasY * 0.25, -1, 1);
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

    // 3. Subtle head follow + natural breathing & idle motion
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

    // 4. Shader uniform updates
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
        <mesh
          position={[-pivotX, -pivotY, -0.04]}
          renderOrder={2}
          onClick={(e) => {
            e.stopPropagation();
            playBlink(true);
          }}
        >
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
