/**
 * Adapted from sen-3d-resume (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 * Extended for the 2.5D avatar runtime state (loading progress, motion pause, blink trigger).
 */
import { create } from 'zustand';

interface StoreState {
  active: string | null;
  hovered: string | null;
  entered: boolean;
  assetsReady: boolean;
  loadProgress: number;
  paused: boolean;
  blinkNonce: number;
  activeFocusIndex: number;
  setActive: (id: string | null) => void;
  setHovered: (id: string | null) => void;
  enter: () => void;
  setLoadProgress: (progress: number) => void;
  setAssetsReady: (ready: boolean) => void;
  setPaused: (paused: boolean) => void;
  togglePaused: () => void;
  triggerBlink: () => void;
  setActiveFocusIndex: (index: number) => void;
}

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

export const useStore = create<StoreState>((set) => ({
  active: null,
  hovered: null,
  entered: false,
  assetsReady: false,
  loadProgress: 0,
  paused: prefersReducedMotion,
  blinkNonce: 0,
  activeFocusIndex: -1,
  setActive: (id) => set({ active: id }),
  setHovered: (id) => set({ hovered: id }),
  enter: () => set({ entered: true }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  setAssetsReady: (assetsReady) => set({ assetsReady, loadProgress: assetsReady ? 100 : 0 }),
  setPaused: (paused) => set({ paused }),
  togglePaused: () => set((s) => ({ paused: !s.paused })),
  triggerBlink: () => set((s) => ({ blinkNonce: s.blinkNonce + 1 })),
  setActiveFocusIndex: (activeFocusIndex) => set({ activeFocusIndex }),
}));
