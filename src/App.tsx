/**
 * Page composition & scroll overlay architecture adapted from sen-3d-resume
 * (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 *
 * Integrated with Siddharth Sharma's ("The Curious Tinkerer") identity,
 * narrative, projects, and custom 2.5D avatar rig.
 */
import { Suspense, useEffect, useId, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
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

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function scrollToId(id: string, instant: boolean) {
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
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
  const blurEnd = Math.max(200, vh * 0.28);
  const moveEnd = Math.max(320, vh * 0.48);

  const blur = useTransform(scrollY, [24, blurEnd], ['blur(0px)', 'blur(8px)']);
  const opacity = useTransform(scrollY, [24, blurEnd], [1, 0]);
  const titleY = useTransform(scrollY, [0, moveEnd], [0, -64]);
  const bodyY = useTransform(scrollY, [0, moveEnd], [0, -34]);
  const titleSpacing = useTransform(scrollY, [0, moveEnd], ['-0.025em', '0.16em']);

  return (
    <section className="hero" id="hero">
      <motion.div className="about" style={paused ? undefined : { filter: blur, opacity }}>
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

const contactContainerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};

const contactItemV = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};

function ContactSection({
  innerRef,
  paused,
}: {
  innerRef: React.Ref<HTMLElement>;
  paused: boolean;
}) {
  return (
    <section className="contact-section" id="contact" ref={innerRef} aria-label="Contact">
      <motion.div
        className="contact-inner"
        variants={paused ? undefined : contactContainerV}
        initial={paused ? undefined : 'hidden'}
        whileInView={paused ? undefined : 'show'}
        viewport={{ once: true, margin: '-12% 0px' }}
      >
        <motion.p className="section-micro" variants={paused ? undefined : contactItemV}>
          Good Ideas Usually Start With a Conversation.
        </motion.p>
        <motion.h2 className="contact-title" variants={paused ? undefined : contactItemV}>
          Still Curious?
        </motion.h2>
        <motion.p className="contact-copy" variants={paused ? undefined : contactItemV}>
          I&apos;m always up for unconventional ideas, interesting problems and creative
          collaborations.
        </motion.p>
        <motion.p className="contact-copy" variants={paused ? undefined : contactItemV}>
          Whether you&apos;re building something ambitious, experimenting with new technology, or
          simply have an idea worth exploring, I&apos;d love to hear from you.{' '}
          <strong className="contact-strong">Let&apos;s make something interesting.</strong>
        </motion.p>
        <motion.p className="contact-closing" variants={paused ? undefined : contactItemV}>
          Well, you&apos;ve made it this far. We should probably build something together.
        </motion.p>

        <motion.div className="contact-meta" variants={paused ? undefined : contactItemV}>
          <span className="contact-location">Lucknow, India</span>
          <span>
            Open to AI engineering, AI experimentation, data science, creative technology, product
            development and relevant freelance collaborations.
          </span>
        </motion.div>

        <motion.div className="contact-actions" variants={paused ? undefined : contactItemV}>
          <div className="contact-links contact-links-primary">
            <a
              className="cta-primary"
              href={`${import.meta.env.BASE_URL}Siddharth_Sharma_AI_Developer_Resume.pdf`}
              download="Siddharth_Sharma_AI_Developer_Resume.pdf"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Download Resume</span>
            </a>

            <a
              className="cta-whatsapp"
              href="https://wa.me/918957359343?text=Hi%20Siddharth!%20I%20came%20across%20your%20portfolio%20and%20would%20love%20to%20connect."
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>WhatsApp · +91 8957359343</span>
            </a>
          </div>

          <div className="contact-links contact-links-secondary">
            <a className="cta-secondary" href="mailto:siddharthsharma0633@gmail.com">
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
          </div>
        </motion.div>

        <motion.footer className="site-footer" variants={paused ? undefined : contactItemV}>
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
        </motion.footer>
      </motion.div>
    </section>
  );
}

function InteractionControls({
  paused,
  togglePaused,
  triggerBlink,
}: {
  paused: boolean;
  togglePaused: () => void;
  triggerBlink: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const reducedMotionOS =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  return (
    <div className="hud-controls" ref={wrapRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`hud-trigger${open ? ' is-open' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Interaction settings"
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="4" y1="7" x2="20" y2="7" />
          <circle cx="9" cy="7" r="2.2" fill="currentColor" stroke="none" />
          <line x1="4" y1="17" x2="20" y2="17" />
          <circle cx="15" cy="17" r="2.2" fill="currentColor" stroke="none" />
        </svg>
        <span className="hud-trigger-label">Scene</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            className="hud-popover"
            role="region"
            aria-label="Character interaction controls"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: EASE }}
          >
            <div className="hud-popover-head">
              <span className="hud-popover-title">Scene &amp; Motion</span>
              <span className="hud-status-dot" data-active={!paused} aria-hidden="true" />
            </div>

            <div className="hud-popover-row">
              <span className="hud-row-label">Avatar Motion</span>
              <button
                type="button"
                className="hud-btn"
                aria-pressed={paused}
                onClick={togglePaused}
              >
                {paused ? 'Resume' : 'Pause'}
              </button>
            </div>

            <div className="hud-popover-row">
              <span className="hud-row-label">Manual Blink</span>
              <button
                type="button"
                className="hud-btn"
                onClick={triggerBlink}
                disabled={paused}
              >
                Blink
              </button>
            </div>

            <p className="hud-tip">
              {reducedMotionOS
                ? 'OS Reduced Motion detected.'
                : 'Tip: click the dark canvas anytime to trigger a blink.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function App() {
  const paused = useStore((s) => s.paused);
  const setPaused = useStore((s) => s.setPaused);
  const togglePaused = useStore((s) => s.togglePaused);
  const triggerBlink = useStore((s) => s.triggerBlink);
  const activeFocusIndex = useStore((s) => s.activeFocusIndex);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPaused(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [setPaused]);

  const { scrollY } = useScroll();
  const worksRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  });
  const { scrollYProgress: contactProgress } = useScroll({
    target: contactRef,
    offset: ['start end', 'start center'],
  });

  const fogBg = useTransform(
    worksProgress,
    [0, 1],
    ['rgba(9, 10, 14, 0)', 'rgba(9, 10, 14, 0.46)']
  );
  const fogFadeOut = useTransform(contactProgress, [0, 0.72], [1, 0.08]);

  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const heroScrimOpacity = useTransform(scrollY, [16, Math.max(200, vh * 0.28)], [1, 0]);
  const scrimOpacity = useTransform(scrollY, [0, Math.max(360, vh * 0.56)], [0, 0.56]);
  const cueOpacity = useTransform(scrollY, [0, 140], [1, 0]);
  const railOpacity = useTransform(scrollY, [vh * 0.42, vh * 0.92], [0, 1]);
  const heroChromeOpacity = useTransform(scrollY, [0, 240], [1, 0]);

  const isRightStage = activeFocusIndex === 2;
  const inWorks = activeFocusIndex === 5;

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

      <motion.div
        className="hero-bottom-scrim"
        style={{ opacity: paused ? 1 : heroScrimOpacity }}
        aria-hidden="true"
      />
      <motion.div
        className={`scrim${isRightStage ? ' is-flipped' : ''}`}
        style={{ opacity: scrimOpacity }}
        aria-hidden="true"
      />
      <motion.div
        className="stage-fog"
        style={{ background: fogBg, opacity: fogFadeOut }}
        aria-hidden="true"
      />
      <motion.div
        className={`glass-rail${isRightStage ? ' is-flipped' : ''}${inWorks ? ' is-hidden' : ''}`}
        style={{ opacity: railOpacity }}
        aria-hidden="true"
      />
      <motion.div
        className={`top-nav-guard${isRightStage ? ' is-flipped' : ''}`}
        style={{ opacity: railOpacity }}
        aria-hidden="true"
      />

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

        <InteractionControls
          paused={paused}
          togglePaused={togglePaused}
          triggerBlink={triggerBlink}
        />
      </header>

      <main className="content">
        <Hero scrollY={scrollY} cueOpacity={cueOpacity} paused={paused} />
        <Resume />
        <Works innerRef={worksRef} />
        <ContactSection innerRef={contactRef} paused={paused} />
      </main>
    </>
  );
}

export default App;
