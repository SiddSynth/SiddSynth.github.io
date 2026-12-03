import * as THREE from 'three';

export const TORSO_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uDepthScale;
  uniform float uBreath;
  uniform float uSway;

  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    float depth = texture2D(uDepthMap, uv).r;
    vDepth = depth;

    vec3 pos = position;

    // Gentle respiratory expansion focused on chest & shoulders
    float chestMask = smoothstep(0.02, 0.42, 1.0 - uv.y) * smoothstep(0.18, 0.72, depth);
    pos.y += uBreath * 0.022 * chestMask;
    pos.z += depth * uDepthScale + uBreath * 0.018 * chestMask;

    // Subtle upper-torso counter-sway relative to head rotation
    float upperMask = smoothstep(0.0, 0.65, uv.y);
    pos.x += uSway * 0.012 * upperMask;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const TORSO_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAlbedoMap;
  uniform vec2 uParallax;

  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vec2 sampleUv = vUv + uParallax * (vDepth - 0.52) * 0.0045;
    vec4 tex = texture2D(uAlbedoMap, sampleUv);
    if (tex.a < 0.01) discard;

    // Seamless elliptical bust vignette so hoodie hem and shoulders dissolve naturally into the studio ground
    float bottomFade = smoothstep(0.015, 0.19, vUv.y);
    float lowerZone = smoothstep(0.28, 0.13, vUv.y);
    float sideFade = smoothstep(0.495, 0.28, abs(vUv.x - 0.5));
    tex.a *= bottomFade * mix(1.0, sideFade, lowerZone);
    if (tex.a < 0.005) discard;

    gl_FragColor = tex;
    #include <colorspace_fragment>
  }
`;

export const HEAD_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uDepthScale;
  uniform float uIdleFloat;

  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    float depth = texture2D(uDepthMap, uv).r;
    vDepth = depth;

    vec3 pos = position;
    pos.z += depth * uDepthScale;
    pos.y += uIdleFloat;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const HEAD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAlbedoMap;
  uniform sampler2D uEyeMasks;
  uniform sampler2D uIrisLeft;
  uniform sampler2D uIrisRight;
  uniform sampler2D uEyelidLeft;
  uniform sampler2D uEyelidRight;

  uniform vec2 uLeftEyeCenter;
  uniform vec2 uRightEyeCenter;
  uniform vec2 uLeftIrisHalf;
  uniform vec2 uRightIrisHalf;
  uniform vec2 uLeftMaxGaze;
  uniform vec2 uRightMaxGaze;
  uniform vec4 uLeftBox;       // uMin, vMin, uMax, vMax
  uniform vec4 uRightBox;
  uniform vec2 uLeftYBounds;   // vBottom, vTop
  uniform vec2 uRightYBounds;
  uniform float uLeftClosedLashY;
  uniform float uRightClosedLashY;

  uniform vec2 uGaze;          // normalized [-1, 1]
  uniform float uBlinkLeft;    // [0, 1]
  uniform float uBlinkRight;   // [0, 1]
  uniform vec2 uHeadAngle;     // yaw, pitch in radians

  varying vec2 vUv;
  varying float vDepth;

  vec3 renderEye(
    vec3 baseRgb,
    float socketMask,
    float aoMask,
    vec2 uv,
    vec2 eyeCenter,
    vec2 irisHalf,
    vec2 maxGaze,
    vec4 lidBox,
    vec2 yBounds,
    float closedLashY,
    sampler2D irisTex,
    sampler2D lidTex,
    float blink,
    vec2 gaze,
    vec2 recessOffset
  ) {
    if (socketMask < 0.005) return baseRgb;

    // 1. Constrained pupil/iris movement behind glasses with physical recess parallax
    vec2 clampedGaze = clamp(gaze, vec2(-1.02), vec2(1.02));
    vec2 irisCenter = eyeCenter + clampedGaze * maxGaze + recessOffset;

    vec2 irisUv = (uv - irisCenter) / (irisHalf * 2.0) + 0.5;
    vec3 eyeRgb = baseRgb;

    if (irisUv.x >= 0.0 && irisUv.x <= 1.0 && irisUv.y >= 0.0 && irisUv.y <= 1.0) {
      vec4 irisSample = texture2D(irisTex, irisUv);
      eyeRgb = mix(eyeRgb, irisSample.rgb, irisSample.a);

      // Dynamic corneal catchlight reacting subtly to studio softbox & gaze angle
      vec2 irisLocal = (irisUv - 0.5) * 2.0;
      vec2 catchPos = vec2(-0.24, 0.22) - clampedGaze * 0.08 + uHeadAngle * 0.25;
      float dCatch = length((irisLocal - catchPos) * vec2(1.15, 0.92));
      float mainSpec = smoothstep(0.24, 0.07, dCatch) * 0.88;

      vec2 fillPos = vec2(0.22, -0.18) - clampedGaze * 0.04;
      float fillSpec = smoothstep(0.11, 0.03, length(irisLocal - fillPos)) * 0.20;

      float spec = (mainSpec + fillSpec) * irisSample.a;
      eyeRgb = mix(eyeRgb, vec3(0.97, 0.98, 1.0), clamp(spec, 0.0, 0.92));
    }

    // Glossy sclera specular sheen
    vec2 scleraLocal = (uv - eyeCenter) / maxGaze;
    float scleraGlow = smoothstep(1.15, 0.15, length(scleraLocal - vec2(-0.25, 0.25) + uHeadAngle * 0.6));
    eyeRgb += vec3(0.014, 0.016, 0.018) * scleraGlow * (1.0 - aoMask);

    // Upper-eyelid ambient occlusion shadow
    eyeRgb *= 1.0 - aoMask * 0.28;

    // 2. Real closed-eyelid closure extracted from avatar-blink.png
    if (blink > 0.002) {
      float eyeHalfW = max(0.001, (lidBox.z - lidBox.x) * 0.42);
      float xNorm = clamp((uv.x - eyeCenter.x) / eyeHalfW, -1.0, 1.0);
      float yNorm = (uv.y - yBounds.x) / max(0.001, (yBounds.y - yBounds.x));

      float arch = 0.12 * (1.0 - xNorm * xNorm);
      float meetY = closedLashY - 0.015 * xNorm * xNorm;
      float upperEdge = mix(1.06 + arch, meetY, blink);
      float lowerEdge = mix(-0.04, meetY, blink);

      // Soft contact shadow cast onto eyeball right beneath descending upper lid
      float castShadow = smoothstep(upperEdge - 0.15, upperEdge, yNorm) *
                         (1.0 - smoothstep(upperEdge, upperEdge + 0.02, yNorm));
      eyeRgb *= 1.0 - castShadow * 0.44 * smoothstep(0.0, 0.25, blink);

      float upperCov = smoothstep(upperEdge - 0.032, upperEdge + 0.028, yNorm);
      float lowerCov = smoothstep(lowerEdge + 0.028, lowerEdge - 0.028, yNorm);
      float lidCov = clamp(max(upperCov, lowerCov), 0.0, 1.0);

      if (lidCov > 0.002) {
        vec2 lidUv = (uv - lidBox.xy) / max(vec2(0.001), (lidBox.zw - lidBox.xy));
        // Slide the upper eyelid texture downward with upperEdge so the real painted lash line
        // from avatar-blink.png sweeps cleanly across the eye and lands at exact 0 offset when blink=1.
        float socketHeightInBox = (yBounds.y - yBounds.x) / max(0.001, (lidBox.w - lidBox.y));
        float upperSlideOffset = (1.0 - blink) * socketHeightInBox * 0.72;
        vec2 upperSampleUv = clamp(vec2(lidUv.x, lidUv.y - upperSlideOffset), 0.0, 1.0);
        vec2 lowerSampleUv = clamp(lidUv, 0.0, 1.0);

        vec3 upperSkin = texture2D(lidTex, upperSampleUv).rgb;
        vec3 lowerSkin = texture2D(lidTex, lowerSampleUv).rgb;
        vec3 lidSkin = mix(lowerSkin, upperSkin, smoothstep(meetY - 0.03, meetY + 0.03, yNorm));

        // Subtle lash reinforcement right along descending lid edge during mid-blink
        float midBlink = sin(blink * 3.14159265);
        float lashBand = exp(-pow((yNorm - upperEdge) / 0.038, 2.0)) * midBlink * 0.55;
        lidSkin = mix(lidSkin, vec3(0.012, 0.006, 0.005), lashBand);

        eyeRgb = mix(eyeRgb, lidSkin, lidCov);
      }
    }

    return mix(baseRgb, eyeRgb, socketMask);
  }

  void main() {
    // Subtle depth-aware facial relief parallax
    vec2 parallaxOffset = vec2(uHeadAngle.x, -uHeadAngle.y) * (vDepth - 0.65) * 0.011;
    vec2 sampleUv = vUv + parallaxOffset;

    vec4 base = texture2D(uAlbedoMap, sampleUv);
    if (base.a < 0.01) discard;

    vec4 masks = texture2D(uEyeMasks, sampleUv);
    vec3 color = base.rgb;

    vec2 recessOffset = vec2(-uHeadAngle.x, uHeadAngle.y) * 0.0030;

    if (masks.r > 0.005) {
      color = renderEye(
        color,
        masks.r,
        masks.b,
        sampleUv,
        uLeftEyeCenter,
        uLeftIrisHalf,
        uLeftMaxGaze,
        uLeftBox,
        uLeftYBounds,
        uLeftClosedLashY,
        uIrisLeft,
        uEyelidLeft,
        uBlinkLeft,
        uGaze,
        recessOffset
      );
    }

    if (masks.g > 0.005) {
      color = renderEye(
        color,
        masks.g,
        masks.b,
        sampleUv,
        uRightEyeCenter,
        uRightIrisHalf,
        uRightMaxGaze,
        uRightBox,
        uRightYBounds,
        uRightClosedLashY,
        uIrisRight,
        uEyelidRight,
        uBlinkRight,
        uGaze,
        recessOffset
      );
    }

    // Subtle studio rim-light micro-response as head turns toward left purple or right cyan light
    float leftEdge = smoothstep(0.45, 0.08, vUv.x) * smoothstep(0.18, 0.5, base.a);
    float rightEdge = smoothstep(0.55, 0.92, vUv.x) * smoothstep(0.18, 0.5, base.a);
    color += vec3(0.032, 0.006, 0.065) * leftEdge * clamp(-uHeadAngle.x * 2.5, 0.0, 0.45);
    color += vec3(0.004, 0.038, 0.055) * rightEdge * clamp(uHeadAngle.x * 2.5, 0.0, 0.45);

    gl_FragColor = vec4(color, base.a);
    #include <colorspace_fragment>
  }
`;

export const FILM_GRAIN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const FILM_GRAIN_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uGrainIntensity;

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    float frame = floor(uTime * 24.0);
    vec2 pixel = gl_FragCoord.xy + vec2(frame * 17.3, frame * 31.7);

    float n1 = hash12(pixel);
    float n2 = hash12(pixel + vec2(1.7, 2.3));
    float grain = (n1 + n2 - 1.0) * uGrainIntensity;

    vec2 centered = vUv - 0.5;
    float vig = smoothstep(0.38, 0.88, dot(centered, centered) * 1.4);

    float alpha = abs(grain) * 0.6 + vig * 0.34;
    vec3 outCol = mix(vec3(0.02, 0.025, 0.035), vec3(0.85, 0.88, 0.95), step(0.0, grain));
    outCol = mix(outCol, vec3(0.015, 0.018, 0.024), vig);

    gl_FragColor = vec4(outCol, clamp(alpha, 0.0, 0.40));
  }
`;

export type CharacterMetadata = {
  width: number;
  height: number;
  aspect: number;
  alignment?: {
    blinkToFrontOffsetPx: [number, number];
    blinkNoseRegionMeanDiff: number;
    left60HeadMeanDiff: number;
    left60UsedForMorph: boolean;
  };
  leftEye: {
    neutralUv: [number, number];
    irisHalfSizeUv: [number, number];
    maxGazeUv: [number, number];
    eyelidBoxUv: { uMin: number; uMax: number; vMin: number; vMax: number };
    socketYBoundsUv: [number, number];
    closedLashYNorm: number;
  };
  rightEye: {
    neutralUv: [number, number];
    irisHalfSizeUv: [number, number];
    maxGazeUv: [number, number];
    eyelidBoxUv: { uMin: number; uMax: number; vMin: number; vMax: number };
    socketYBoundsUv: [number, number];
    closedLashYNorm: number;
  };
  headPivotUv: [number, number];
};

export function configureCrispTexture(tex: THREE.Texture, isSrgb = true): THREE.Texture {
  tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}
