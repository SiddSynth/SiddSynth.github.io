/**
 * Page composition & scroll overlay architecture adapted from sen-3d-resume
 * (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 *
 * Integrated with our custom 2.5D avatar rig, single-canvas GLSL film grain,
 * and temporary placeholder hero copy.
 */
import { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import * as THREE from 'three';
import { CharacterRig } from './components/CharacterRig';
import { FilmGrainPass, StudioBackdrop, StudioDust } from './components/FilmGrainPass';
import LoadingScreen from './ui/LoadingScreen';
import Resume from './ui/Resume';
import Works from './ui/Works';
import { useStore } from './store';

const TEMP_HERO_COPY = {
  title: '2.5D Avatar Architecture',
  body: 'Temporary hero placeholder — integrating the fixed-canvas scroll narrative, focus-linked timeline, and markdown gallery with our custom 2.5D character rig.',
};

function Hero({ cueOpacity }: { cueOpacity: MotionValue<number> }) {
  const paused = useStore((s) => s.paused);
  const aboutRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: aboutRef,
    offset: ['start 0.6', 'start start'],
  });

  const blur = useTransform(scrollYProgress, [0, 0.5], ['blur(0px)', 'blur(16px)']);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -96]);
  const bodyY = useTransform(scrollYProgress, [0, 1], [0, -52]);
  const titleSpacing = useTransform(scrollYProgress, [0, 1], ['0.01em', '0.32em']);

  return (
    <section className="hero" id="hero">
      <motion.div
        className="about"
        ref={aboutRef}
        style={paused ? undefined : { filter: blur, opacity }}
      >
        <div className="about-intro">
          <motion.h1
            className="about-title"
            style={paused ? undefined : { y: titleY, letterSpacing: titleSpacing }}
          >
            {TEMP_HERO_COPY.title}
          </motion.h1>
          <motion.p className="about-body" style={paused ? undefined : { y: bodyY }}>
            {TEMP_HERO_COPY.body}
          </motion.p>
        </div>
      </motion.div>

      <motion.div className="scroll-cue" style={{ opacity: cueOpacity }} aria-hidden="true">
        <span className="scroll-cue-label">SCROLL</span>
        <span className="scroll-cue-track">
          <span className="scroll-cue-dot" />
        </span>
      </motion.div>
    </section>
  );
}

export function App() {
  const paused = useStore((s) => s.paused);
  const setPaused = useStore((s) => s.setPaused);
  const togglePaused = useStore((s) => s.togglePaused);
  const triggerBlink = useStore((s) => s.triggerBlink);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPaused(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [setPaused]);

  const { scrollY } = useScroll();
  const worksRef = useRef<HTMLElement>(null);
  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  });

  const fogBg = useTransform(
    worksProgress,
    [0, 1],
    ['rgba(9, 10, 14, 0)', 'rgba(9, 10, 14, 0.45)']
  );
  const scrimOpacity = useTransform(scrollY, [0, 520], [0, 0.48]);
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0]);
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const railOpacity = useTransform(scrollY, [vh * 0.5, vh * 1.1], [0, 1]);
  const heroChromeOpacity = useTransform(scrollY, [0, 280], [1, 0]);

  return (
    <>
      <LoadingScreen />

      <div className="scene-bg" aria-hidden="true">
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
            <StudioDust />
            <CharacterRig />
            <FilmGrainPass />
          </Suspense>
        </Canvas>
      </div>

      <motion.div className="scrim" style={{ opacity: scrimOpacity }} aria-hidden="true" />
      <motion.div className="stage-fog" style={{ background: fogBg }} aria-hidden="true" />
      <motion.div className="glass-rail" style={{ opacity: railOpacity }} aria-hidden="true" />

      <motion.div className="hero-chrome" style={{ opacity: heroChromeOpacity }} aria-hidden="true">
        <div className="hero-frame" />
        <span className="hero-mark tl">+</span>
        <span className="hero-mark tr">+</span>
        <span className="hero-mark bl">+</span>
        <span className="hero-mark br">+</span>
        <div className="hero-meta hm-tl">
          <span className="hm-name">Prototype · 2.5D Rig</span>
          <span>Placeholder Shell</span>
        </div>
        <div className="hero-meta hm-bl">Scroll · Gaze · Blink</div>
        <div className="hero-meta hm-right">Interactive Architecture</div>
      </motion.div>

      <div className="hud-controls" role="region" aria-label="Avatar controls">
        <button
          type="button"
          className="hud-btn"
          onClick={triggerBlink}
          disabled={paused}
        >
          Blink
        </button>
        <button
          type="button"
          className="hud-btn"
          onClick={togglePaused}
          aria-label={paused ? 'Resume character animation' : 'Pause character animation'}
        >
          {paused ? 'Resume Motion' : 'Pause Motion'}
        </button>
      </div>

      <main className="content">
        <Hero cueOpacity={cueOpacity} />
        <Resume />
        <Works innerRef={worksRef} />
      </main>
    </>
  );
}

export default App;
