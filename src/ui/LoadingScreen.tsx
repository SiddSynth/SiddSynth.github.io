/**
 * Adapted from sen-3d-resume (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 *
 * Wired to our 2.5D character asset loader progress in Zustand store
 * (avoids competing drei useProgress polling on raw TextureLoader).
 */
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';

export default function LoadingScreen() {
  const progress = useStore((s) => s.loadProgress);
  const ready = useStore((s) => s.assetsReady);

  const [reached, setReached] = useState(false);
  const [hiding, setHiding] = useState(false);
  const [removed, setRemoved] = useState(false);
  const peak = useRef(0);
  peak.current = Math.max(peak.current, Math.min(Math.max(progress, 0), 100));

  useEffect(() => {
    if (ready && progress >= 100) setReached(true);
  }, [ready, progress]);

  useEffect(() => {
    if (!reached) return;
    const t1 = setTimeout(() => setHiding(true), 260);
    const t2 = setTimeout(() => setRemoved(true), 860);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reached]);

  if (removed) return null;

  const R = 34;
  const C = 2 * Math.PI * R;
  const offset = C * (1 - peak.current / 100);

  return (
    <div className={`loading-screen${hiding ? ' is-hidden' : ''}`} aria-hidden="true">
      <div className="loading-ring">
        <svg viewBox="0 0 80 80">
          <circle className="lr-track" cx="40" cy="40" r={R} />
          <circle
            className="lr-arc"
            cx="40"
            cy="40"
            r={R}
            style={{ strokeDasharray: C, strokeDashoffset: offset }}
          />
        </svg>
      </div>
    </div>
  );
}
