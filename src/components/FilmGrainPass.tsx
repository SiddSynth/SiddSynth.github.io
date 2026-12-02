import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  FILM_GRAIN_FRAGMENT_SHADER,
  FILM_GRAIN_VERTEX_SHADER,
} from '../shaders/characterShaders';

export function StudioBackdrop() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vec2 p = vUv - 0.5;
            // Dark neutral studio cyclorama (linear space -> rich #090a0e to #14161d sRGB)
            float centerGlow = exp(-dot(p * vec2(1.1, 0.9), p * vec2(1.1, 0.9)) * 3.6);
            vec3 base = mix(vec3(0.0022, 0.0025, 0.0034), vec3(0.0072, 0.0080, 0.0108), centerGlow);

            // Whisper-subtle studio rim ambience behind character silhouette (left purple, right cyan)
            float leftAura = exp(-dot((vUv - vec2(0.34, 0.48)) * vec2(2.6, 1.8), (vUv - vec2(0.34, 0.48)) * vec2(2.6, 1.8)));
            float rightAura = exp(-dot((vUv - vec2(0.66, 0.46)) * vec2(2.6, 1.8), (vUv - vec2(0.66, 0.46)) * vec2(2.6, 1.8)));
            base += vec3(0.0085, 0.0018, 0.0165) * leftAura;
            base += vec3(0.0015, 0.0095, 0.0135) * rightAura;

            gl_FragColor = vec4(base, 1.0);
            #include <colorspace_fragment>
          }
        `,
        depthWrite: false,
      }),
    []
  );

  return (
    <mesh position={[0, 0.1, -1.35]} renderOrder={0} material={mat}>
      <planeGeometry args={[14, 14]} />
    </mesh>
  );
}

interface FilmGrainPassProps {
  paused: boolean;
}

export function FilmGrainPass({ paused }: FilmGrainPassProps) {
  const { size } = useThree();
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uGrainIntensity: { value: 0.038 },
    }),
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    if (!paused) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
    matRef.current.uniforms.uResolution.value.set(size.width, size.height);
  });

  return (
    <mesh renderOrder={100} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={FILM_GRAIN_VERTEX_SHADER}
        fragmentShader={FILM_GRAIN_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

interface StudioDustProps {
  paused: boolean;
}

export function StudioDust({ paused }: StudioDustProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, sizes } = useMemo(() => {
    const count = 42;
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    // Deterministic seeded PRNG for consistent studio dust layout
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (rand() - 0.5) * 5.2;
      pos[i * 3 + 1] = (rand() - 0.5) * 5.2;
      pos[i * 3 + 2] = (rand() - 0.5) * 1.8 - 0.2;
      sz[i] = 0.015 + rand() * 0.025;
    }
    return { positions: pos, sizes: sz };
  }, []);

  const dustMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          attribute float aSize;
          uniform float uTime;
          varying float vAlpha;
          void main() {
            vec3 p = position;
            p.y += sin(uTime * 0.35 + position.x * 2.1) * 0.08;
            p.x += cos(uTime * 0.25 + position.y * 1.7) * 0.06;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = aSize * 320.0 / max(0.5, -mv.z);
            vAlpha = 0.16 + 0.12 * sin(uTime * 0.6 + position.z * 5.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            float a = smoothstep(1.0, 0.1, d) * vAlpha;
            gl_FragColor = vec4(0.82, 0.88, 0.96, a);
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  useFrame((state) => {
    if (!paused) {
      dustMat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={pointsRef} material={dustMat}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
    </points>
  );
}
