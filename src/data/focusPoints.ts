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

/** Hero framing (s = -1): complete head with clean headroom centered above hero copy */
export const HERO_POSE: AvatarFocusPose = {
  id: 'focus-start',
  charX: 0.0,
  charY: 0.02,
  charRotY: 0.0,
  charRotX: 0.0,
  camX: 0.0,
  camY: 0.17,
  camZ: 6.72,
  lookX: 0.0,
  lookY: 0.15,
  gazeBiasX: 0.0,
  gazeBiasY: 0.03,
};

/**
 * Scroll-linked timeline focus poses (s = 0..M-1), paired 1:1 with FOCUS_POINTS.
 * Choreography:
 * - focus-1 (Curiosity): gentle push-in
 * - focus-2 (Data Science): character left, content right
 * - focus-3 (Engineering / Building): smooth sweep right, content left on desktop
 * - focus-4 (Creative Side): slightly wider framing with extra breathing room
 * - focus-5 (What Comes Next): controlled close-up emphasizing facial expression
 */
export const FOCUS_POSES: Record<FocusPointId, AvatarFocusPose> = {
  'focus-1': {
    id: 'focus-1',
    charX: -0.92,
    charY: 0.05,
    charRotY: 0.14,
    charRotX: 0.015,
    camX: 0.02,
    camY: 0.25,
    camZ: 5.02,
    lookX: 0.0,
    lookY: 0.24,
    gazeBiasX: 0.28,
    gazeBiasY: 0.08,
  },
  'focus-2': {
    id: 'focus-2',
    charX: -1.16,
    charY: 0.04,
    charRotY: 0.19,
    charRotX: -0.01,
    camX: 0.05,
    camY: 0.26,
    camZ: 4.92,
    lookX: 0.02,
    lookY: 0.24,
    gazeBiasX: 0.36,
    gazeBiasY: 0.0,
  },
  'focus-3': {
    id: 'focus-3',
    charX: 1.12,
    charY: 0.04,
    charRotY: -0.18,
    charRotX: 0.015,
    camX: -0.04,
    camY: 0.24,
    camZ: 5.10,
    lookX: 0.0,
    lookY: 0.22,
    gazeBiasX: -0.34,
    gazeBiasY: 0.02,
  },
  'focus-4': {
    id: 'focus-4',
    charX: -1.06,
    charY: 0.03,
    charRotY: 0.14,
    charRotX: 0.01,
    camX: 0.04,
    camY: 0.20,
    camZ: 5.65,
    lookX: 0.02,
    lookY: 0.18,
    gazeBiasX: 0.30,
    gazeBiasY: 0.04,
  },
  'focus-5': {
    id: 'focus-5',
    charX: -0.96,
    charY: 0.02,
    charRotY: 0.12,
    charRotX: -0.015,
    camX: 0.03,
    camY: 0.30,
    camZ: 4.38,
    lookX: 0.01,
    lookY: 0.28,
    gazeBiasX: 0.26,
    gazeBiasY: 0.04,
  },
};

/** Works entrance pose: smooth pullback and handoff into the horizontal exhibition gallery */
export const WORKS_POSE: AvatarFocusPose = {
  id: 'focus-works',
  charX: 1.10,
  charY: 0.04,
  charRotY: -0.16,
  charRotX: 0.01,
  camX: -0.04,
  camY: 0.20,
  camZ: 5.75,
  lookX: 0.0,
  lookY: 0.18,
  gazeBiasX: -0.30,
  gazeBiasY: 0.02,
};

/** Closing portrait pose: character returns calmly beside the Contact section */
export const CONTACT_POSE: AvatarFocusPose = {
  id: 'focus-contact',
  charX: -1.02,
  charY: 0.03,
  charRotY: 0.15,
  charRotX: 0.0,
  camX: 0.03,
  camY: 0.22,
  camZ: 5.20,
  lookX: 0.0,
  lookY: 0.20,
  gazeBiasX: 0.24,
  gazeBiasY: 0.04,
};
