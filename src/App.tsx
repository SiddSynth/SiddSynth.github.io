import { Suspense, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { CharacterRig, SCENE_KEYFRAMES } from './components/CharacterRig';
import { FilmGrainPass, StudioBackdrop, StudioDust } from './components/FilmGrainPass';

interface SceneSpec {
  id: string;
  align: 'bottom-center' | 'right' | 'left' | 'bottom-center-outro';
  tag: string;
  title: string;
  desc: string;
  specs: string[];
}

const SCENES: SceneSpec[] = [
  {
    id: 'intro',
    align: 'bottom-center',
    tag: '01 / Centered Intro',
    title: 'Living 2.5D Character Study',
    desc: 'Move your cursor or touch anywhere to guide his gaze. Click his face to trigger an organic blink.',
    specs: ['1792×2400 Native Artwork', 'Cursor-Tracked Gaze'],
  },
  {
    id: 'left-stage',
    align: 'right',
    tag: '02 / Ocular & Lid Rig',
    title: 'Real Eyelids & Constrained Pupils',
    desc: 'Original irises track smoothly behind the clear lenses with recessed parallax, dynamic catchlights, and curved eyelids extracted directly from the closed-eye pose.',
    specs: ['Aligned Eyelid Sweep', 'Zero Double-Face Ghosting', 'Glasses Rim Preserved'],
  },
  {
    id: 'right-stage',
    align: 'left',
    tag: '03 / 2.5D Relief & Breath',
    title: 'Sculpted Depth & Neck Separation',
    desc: 'Continuous C1-smooth depth maps separate the nose, glasses, hair, and hoodie while an extended neck layer behind the jawline prevents gaps during subtle head turns.',
    specs: ['Head-Follow Kinematics', 'Respiratory Chest Motion', 'Extended Neck Layer'],
  },
  {
    id: 'centered-outro',
    align: 'bottom-center-outro',
    tag: '04 / Balanced Frame',
    title: 'Composed Studio Presence',
    desc: 'Camera pulls back to a balanced centered portrait with subtle 24fps 35mm film grain, ambient studio rim lighting, and full reversible scroll control.',
    specs: ['Reversible ScrollTrigger', '24fps GLSL Film Grain', '60 FPS Target'],
  },
];

export function App() {
  const [ready, setReady] = useState(false);
  const [activeScene, setActiveScene] = useState(0);
  const [blinkSignal, setBlinkSignal] = useState(0);

  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPaused(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleReady = useCallback(() => {
    setReady(true);
  }, []);

  const scrollToScene = (index: number) => {
    const el = document.querySelectorAll('.scene-section')[index];
    if (el) {
      el.scrollIntoView({ behavior: paused ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
      {!ready && <div className="loading-screen">Preparing 2.5D character rig…</div>}

      <div className="stage-viewport" aria-hidden="true">
        <Canvas
          flat
          dpr={[1, 2]}
          camera={{ fov: 34, near: 0.1, far: 30, position: [0, 0.14, 6.55] }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.NoToneMapping,
          }}
        >
          <color attach="background" args={['#090a0e']} />
          <Suspense fallback={null}>
            <StudioBackdrop />
            <StudioDust paused={paused} />
            <CharacterRig
              paused={paused}
              blinkSignal={blinkSignal}
              onReady={handleReady}
              onSceneChange={setActiveScene}
            />
            <FilmGrainPass paused={paused} />
          </Suspense>
        </Canvas>
      </div>

      <header className="hud-top">
        <div className="hud-badge">
          <span className={`status-dot ${paused ? 'paused' : ''}`} aria-hidden="true" />
          <span>2.5D Character Prototype</span>
        </div>

        <div className="hud-controls">
          <button
            type="button"
            className="hud-btn"
            onClick={() => setBlinkSignal((n) => n + 1)}
            disabled={paused}
          >
            Blink
          </button>
          <button
            type="button"
            className="hud-btn"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume character animation' : 'Pause character animation'}
          >
            {paused ? 'Resume Motion' : 'Pause Motion'}
          </button>
        </div>
      </header>

      <nav className="beat-rail" aria-label="Scene navigation">
        {SCENE_KEYFRAMES.map((kf, idx) => (
          <button
            key={kf.id}
            type="button"
            className="rail-dot"
            data-active={activeScene === idx}
            onClick={() => scrollToScene(idx)}
            aria-label={`Jump to ${SCENES[idx].title}`}
            aria-current={activeScene === idx ? 'step' : undefined}
          >
            <span className="rail-label">{SCENES[idx].tag}</span>
            <span className="rail-pip" />
          </button>
        ))}
      </nav>

      <div
        className="scroll-hint"
        style={{ opacity: activeScene === 0 ? 1 : 0 }}
        aria-hidden="true"
      >
        <span>Scroll to explore</span>
        <span className="scroll-hint-line" />
      </div>

      <main className="scroll-track">
        {SCENES.map((scene, idx) => (
          <section
            key={scene.id}
            id={scene.id}
            className={`scene-section align-${scene.align}`}
          >
            <article
              className="scene-card"
              data-active={activeScene === idx}
            >
              <div className="beat-tag">{scene.tag}</div>
              {idx === 0 ? (
                <h1 className="beat-title">{scene.title}</h1>
              ) : (
                <h2 className="beat-title">{scene.title}</h2>
              )}
              <p className="beat-desc">{scene.desc}</p>
              <ul className="spec-pills" aria-label="Technical highlights">
                {scene.specs.map((spec) => (
                  <li key={spec} className="spec-pill">
                    {spec}
                  </li>
                ))}
              </ul>
            </article>
          </section>
        ))}
      </main>
    </>
  );
}

export default App;
