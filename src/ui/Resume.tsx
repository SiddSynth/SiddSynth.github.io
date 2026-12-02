/**
 * Timeline architecture adapted from sen-3d-resume (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 *
 * Temporary placeholder timeline entries only — all original author data removed.
 */
import { motion } from 'framer-motion';
import { FOCUS_POINTS } from '../data/focusPoints';
import { useStore } from '../store';

interface ResumeEntry {
  period: string;
  place: string;
  role?: string;
  points?: string[];
}

const TEMP_RESUME_ENTRIES: ResumeEntry[] = [
  {
    period: 'Focus 01 · Placeholder',
    place: 'Academic & Foundations (Placeholder)',
    role: 'Temporary Timeline Anchor · focus-1',
    points: [
      'Placeholder entry demonstrating scroll-linked focus point #1.',
      'Replace with your real education or early engineering milestones.',
    ],
  },
  {
    period: 'Focus 02 · Placeholder',
    place: 'Early Systems & Tooling (Placeholder)',
    role: 'Temporary Timeline Anchor · focus-2',
    points: [
      'Placeholder entry demonstrating smooth 2.5D camera framing shift.',
      'Each timeline entry maps 1:1 to FOCUS_POINTS in src/data/focusPoints.ts.',
    ],
  },
  {
    period: 'Focus 03 · Placeholder',
    place: 'Applied AI & Prototyping (Placeholder)',
    role: 'Temporary Timeline Anchor · focus-3',
    points: [
      'Placeholder entry demonstrating staggered Framer Motion reveal.',
      'Replace with real roles, experiments, and shipping highlights.',
    ],
  },
  {
    period: 'Focus 04 · Placeholder',
    place: 'Interactive Graphics & WebGL (Placeholder)',
    role: 'Temporary Timeline Anchor · focus-4',
    points: [
      'Placeholder entry demonstrating synchronized timeline dot state.',
      'Scroll up or down freely—camera poses reverse seamlessly.',
    ],
  },
  {
    period: 'Focus 05 · Placeholder',
    place: 'Current Experiments (Placeholder)',
    role: 'Temporary Timeline Anchor · focus-5',
    points: [
      'Final timeline stop before transitioning into the pinned Works gallery.',
    ],
  },
];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.03 } },
};

const itemV = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

function Entry({
  entry,
  index,
  isActive,
}: {
  entry: ResumeEntry;
  index: number;
  isActive: boolean;
}) {
  return (
    <motion.div
      className={`tl-entry${isActive ? ' is-active' : ''}`}
      data-point={FOCUS_POINTS[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
      </div>
    </motion.div>
  );
}

export default function Resume() {
  const activeFocusIndex = useStore((s) => s.activeFocusIndex);

  return (
    <section className="resume" id="resume" aria-label="Timeline">
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        Timeline
      </motion.h2>
      <div className="timeline">
        {TEMP_RESUME_ENTRIES.map((entry, idx) => (
          <Entry
            key={FOCUS_POINTS[idx]}
            entry={entry}
            index={idx}
            isActive={activeFocusIndex === idx}
          />
        ))}
      </div>
    </section>
  );
}
