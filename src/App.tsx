/**
 * Page composition & scroll overlay architecture adapted from sen-3d-resume
 * (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 *
 * Integrated with Siddharth Sharma's ("The Curious Tinkerer") identity,
 * narrative, projects, and custom 2.5D avatar rig.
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

const HERO_COPY = {
  identity: 'Siddharth Sharma · SiddSynth',
  title: 'The Curious Tinkerer.',
  supporting: 'AI Developer. Data Explorer. Professional Overthinker.',
  intro:
    "I'm Siddharth, an engineer who enjoys exploring what technology can do, questioning what it cannot, and building things somewhere in between.",
  kickerLine: 'Curiosity is the constant. Technology is the playground.',
};

function scrollToId(id: string, instant: boolean) {
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
  }
}

function Hero({
  scrollY,
  cueOpacity,
  paused,
}: {
  scrollY: MotionValue<number>;
  cueOpacity: MotionValue<number>;
  paused: boolean;
}) {
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const blurEnd = Math.max(260, vh * 0.42);
  const moveEnd = Math.max(420, vh * 0.65);

  const blur = useTransform(scrollY, [40, blurEnd], ['blur(0px)', 'blur(16px)']);
  const opacity = useTransform(scrollY, [40, blurEnd], [1, 0]);
  const titleY = useTransform(scrollY, [0, moveEnd], [0, -96]);
  const bodyY = useTransform(scrollY, [0, moveEnd], [0, -52]);
  const titleSpacing = useTransform(scrollY, [0, moveEnd], ['-0.025em', '0.26em']);

  return (
    <section className="hero" id="hero">
      <div className="hero-bottom-scrim" aria-hidden="true" />
      <motion.div
        className="about"
        style={paused ? undefined : { filter: blur, opacity }}
      >
        <div className="about-intro">
          <p className="hero-name">{HERO_COPY.identity}</p>
          <motion.h1
            className="about-title"
            style={paused ? undefined : { y: titleY, letterSpacing: titleSpacing }}
          >
            {HERO_COPY.title}
          </motion.h1>
          <p className="hero-supporting">{HERO_COPY.supporting}</p>
          <motion.p className="about-body" style={paused ? undefined : { y: bodyY }}>
            {HERO_COPY.intro}
          </motion.p>
          <p className="hero-playground">{HERO_COPY.kickerLine}</p>

          <div className="hero-ctas">
            <button
              type="button"
              className="cta-primary"
              onClick={() => scrollToId('works', paused)}
            >
              Explore My Work
            </button>
            <button
              type="button"
              className="cta-secondary"
              onClick={() => scrollToId('story', paused)}
            >
              Get to Know Me
            </button>
            <button
              type="button"
              className="cta-ghost"
              onClick={() => scrollToId('resume', paused)}
            >
              View Resume
            </button>
          </div>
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

function ContactSection() {
  return (
    <section className="contact-section" id="contact" aria-label="Contact">
      <div className="contact-inner">
        <p className="section-micro">Good Ideas Usually Start With a Conversation.</p>
        <h2 className="contact-title">Still Curious?</h2>
        <p className="contact-copy">
          I&apos;m always interested in interesting problems, unconventional ideas, creative
          collaborations and conversations about what AI can become.
        </p>
        <p className="contact-copy">
          Whether you&apos;re building something ambitious, experimenting with new technology, or
          simply have an idea worth exploring, I&apos;d love to hear from you.{' '}
          <strong className="contact-strong">Let&apos;s make something interesting.</strong>
        </p>

        <div className="contact-meta">
          <span className="contact-location">Lucknow, India</span>
          <span>
            Open to AI engineering, AI experimentation, data science, creative technology, product
            development and relevant freelance collaborations.
          </span>
        </div>

        <div className="contact-links">
          <a className="cta-primary" href="mailto:siddharthsharma0633@gmail.com">
            siddharthsharma0633@gmail.com
          </a>
          <a
            className="cta-secondary"
            href="https://github.com/SiddSynth"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub ↗
          </a>
          <a
            className="cta-secondary"
            href="https://www.linkedin.com/in/siddharth633/"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn ↗
          </a>
          <a
            className="cta-ghost"
            href="https://sidd-synthh.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Infinite Horizon Portfolio ↗
          </a>
        </div>

        <footer className="site-footer">
          <p>Built with curiosity, stubbornness, and a suspicious number of browser tabs.</p>
          <p className="footer-attr">
            Siddharth Sharma (SiddSynth) · Scroll &amp; gallery architecture adapted from{' '}
            <a
              href="https://github.com/dayinji/sen-3d-resume"
              target="_blank"
              rel="noopener noreferrer"
            >
              sen-3d-resume
            </a>{' '}
            (MIT License).
          </p>
        </footer>
      </div>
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
    ['rgba(9, 10, 14, 0)', 'rgba(9, 10, 14, 0.48)']
  );
  const scrimOpacity = useTransform(scrollY, [0, 520], [0, 0.52]);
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
          <span className="hm-name">Siddharth Sharma</span>
          <span>SiddSynth · Lucknow</span>
        </div>
        <div className="hero-meta hm-bl">Curious · Creative · Relentless · Witty</div>
        <div className="hero-meta hm-right">AI &amp; Creative Tech</div>
      </motion.div>

      <header className="top-bar">
        <nav className="top-nav" aria-label="Primary navigation">
          <a
            href="#story"
            className="nav-link"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('story', paused);
            }}
          >
            Story
          </a>
          <a
            href="#resume"
            className="nav-link"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('resume', paused);
            }}
          >
            Resume
          </a>
          <a
            href="#works"
            className="nav-link"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('works', paused);
            }}
          >
            Works
          </a>
          <a
            href="#contact"
            className="nav-link"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('contact', paused);
            }}
          >
            Contact
          </a>
        </nav>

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
            {paused ? 'Resume' : 'Pause'}
          </button>
        </div>
      </header>

      <main className="content">
        <Hero scrollY={scrollY} cueOpacity={cueOpacity} paused={paused} />
        <Resume />
        <Works innerRef={worksRef} />
        <ContactSection />
      </main>
    </>
  );
}

export default App;
