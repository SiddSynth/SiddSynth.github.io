/**
 * Timeline & story architecture adapted from sen-3d-resume (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 *
 * Populated with Siddharth Sharma's authentic Story Chapters (focus-1..5),
 * Professional Journey, Technical Arsenal, and Beyond the Code sections.
 */
import { motion } from 'framer-motion';
import { FOCUS_POINTS } from '../data/focusPoints';
import { useStore } from '../store';

interface StoryChapter {
  chapter: string;
  title: string;
  paragraphs: string[];
}

interface JourneyEntry {
  period: string;
  place: string;
  role: string;
  metrics?: { value: string; label: string }[];
  points: string[];
  tech?: string;
}

interface SkillGroup {
  category: string;
  skills: string[];
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    chapter: 'Chapter 01',
    title: 'It Started With Curiosity',
    paragraphs: [
      "I've always enjoyed asking questions. Not just how something works, but why it works that way, what its limitations are, and whether there might be a better approach.",
      'Computer science gave that curiosity somewhere to go. Artificial intelligence made the possibilities considerably more interesting.',
      'I pursued a B.Tech in Computer Science and Engineering, specializing in Artificial Intelligence, at Babu Banarasi Das University, graduating in June 2026.',
    ],
  },
  {
    chapter: 'Chapter 02',
    title: 'Finding Meaning in Data',
    paragraphs: [
      'My initial professional experiences were in data analytics and data science.',
      'Working with datasets, dashboards, statistical models and business problems taught me that technology becomes valuable when it helps people make better decisions.',
      'I learned to appreciate the less glamorous side of engineering: cleaning messy data, validating assumptions, debugging unexpected results and making sense of imperfect information.',
      "Apparently, real-world data doesn't care about my beautifully organized notebooks.",
    ],
  },
  {
    chapter: 'Chapter 03',
    title: 'From Analysis to Building',
    paragraphs: [
      'Over time, I became interested in what happens when data, software and artificial intelligence come together.',
      'Instead of stopping at a notebook or dashboard, I wanted to build applications people could actually interact with.',
      'That curiosity led me to experiment with natural-language database interfaces, retrieval-augmented generation, full-stack applications, autonomous workflows and AI evaluation systems.',
      'I enjoy working across the entire process, from an initial idea to a functioning prototype.',
    ],
  },
  {
    chapter: 'Chapter 04',
    title: 'The Creative Side',
    paragraphs: [
      "Technology isn't my only creative outlet. I have been actively involved in theatre and dramatics through Udaan Dramatics Society, where I took on leadership responsibilities and worked with people across performances, storytelling and event execution.",
      "Theatre taught me something that programming alone couldn't: how to communicate ideas, understand an audience, collaborate with different personalities and make an experience memorable.",
      'That creative perspective influences how I approach software, design, AI experimentation and content creation. I also enjoy cinema, web series, anime, gaming and exploring different forms of digital storytelling.',
    ],
  },
  {
    chapter: 'Chapter 05',
    title: 'What Comes Next?',
    paragraphs: [
      'I want to work at the intersection of artificial intelligence, experimentation and product development.',
      "I'm particularly interested in exploring emerging AI models, testing their capabilities, discovering unexpected use cases, building useful products and making complex technology easier to understand.",
      "My long-term direction is to become an engineer who can move comfortably between research, experimentation, creative execution and real-world product building.",
      "I don't want to simply keep up with technology. I want to actively explore what can be built with it. My roadmap is still evolving. That's part of the fun.",
    ],
  },
];

const JOURNEY_ENTRIES: JourneyEntry[] = [
  {
    period: '2022 – 2026 · Graduated June 2026',
    place: 'Babu Banarasi Das University, Lucknow',
    role: 'B.Tech — Computer Science & Engineering (Artificial Intelligence)',
    points: [
      'Relevant areas: Artificial Intelligence, Machine Learning, Data Science, Programming, Database Systems and Software Development.',
    ],
  },
  {
    period: 'July 2025 – August 2025',
    place: 'Excelerate',
    role: 'Data Analyst Intern',
    metrics: [
      { value: '500K+', label: 'Records analyzed' },
      { value: '15+', label: 'Business KPIs tracked' },
      { value: '~40%', label: 'Reporting time saved' },
      { value: '12%', label: 'Email campaign uplift' },
    ],
    points: [
      'Analyzed over 500,000 records using SQL and PostgreSQL.',
      'Developed dashboards tracking more than 15 business KPIs, contributing to reducing reporting time by approximately 40%.',
      'Worked on A/B testing and campaign performance analysis associated with a 12% email campaign uplift.',
    ],
    tech: 'SQL · PostgreSQL · Python · Tableau · Power BI',
  },
  {
    period: 'September 2025 – October 2025',
    place: 'EcoTech Services',
    role: 'Data Science Intern',
    metrics: [
      { value: '100K+', label: 'Records explored' },
      { value: '15%', label: 'Reported model gain' },
      { value: '~35%', label: 'Null & duplicate drop' },
      { value: '3 teams', label: 'Analytics outputs shared' },
    ],
    points: [
      'Conducted exploratory data analysis on datasets containing more than 100,000 records.',
      'Worked on regression modelling and model improvement, contributing to a reported 15% improvement in performance.',
      'Reduced null and duplicate data issues by approximately 35% and delivered analytical outputs supporting three teams.',
    ],
    tech: 'Python · Pandas · NumPy · Scikit-learn · Data Visualization',
  },
  {
    period: '2024 – 2026',
    place: 'Udaan Dramatics Society',
    role: 'Leadership and General Secretary',
    points: [
      'Led and collaborated with members of the university dramatics society across performances, scripts, creative direction and event coordination.',
      'Managed organizational and collaborative responsibilities within a large student community—sharpening communication, storytelling and creative problem-solving.',
    ],
  },
];

const TECHNICAL_ARSENAL: SkillGroup[] = [
  {
    category: 'AI & LLM Engineering',
    skills: [
      'Python',
      'Google Gemini',
      'OpenAI API',
      'LangChain',
      'Retrieval-Augmented Generation',
      'AI Agents',
      'Prompt Engineering',
      'AI Evaluation',
      'Guardrails',
      'ChromaDB',
      'Hybrid Retrieval',
      'BM25',
      'Reciprocal Rank Fusion',
    ],
  },
  {
    category: 'Data Science & Machine Learning',
    skills: [
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'Exploratory Data Analysis',
      'Regression',
      'Random Forest',
      'Decision Trees',
      'Forecasting',
      'RFM Segmentation',
      'TensorFlow',
      'Keras',
      'MobileNetV2',
    ],
  },
  {
    category: 'Business Intelligence',
    skills: [
      'SQL',
      'Power BI',
      'Tableau',
      'Excel',
      'Matplotlib',
      'Seaborn',
      'KPI Dashboards',
      'Business Analytics',
    ],
  },
  {
    category: 'Product & Software Engineering',
    skills: [
      'React',
      'Next.js',
      'TypeScript',
      'JavaScript',
      'NestJS',
      'Node.js',
      'FastAPI',
      'Flask',
      'REST APIs',
      'PostgreSQL',
      'SQLite',
      'TypeORM',
      'Tailwind CSS',
    ],
  },
  {
    category: 'Development & Deployment',
    skills: [
      'Git',
      'GitHub',
      'Vercel',
      'Neon',
      'Streamlit',
      'Jupyter Notebook',
      'Google Colab',
      'VS Code',
    ],
  },
];

const HUMAN_INTERESTS = [
  'Theatre & Creative Storytelling',
  'Cinema, Web Series & Anime',
  'Gaming',
  'AI Experimentation',
  'Digital Content Creation',
  'Creative Web Experiences',
  'Emerging Technology',
];

const CURRENTLY_EXPLORING = [
  'Emerging AI models and their real-world capabilities',
  'Agentic workflows and intelligent automation',
  'AI reliability and evaluation frameworks',
  'Creative applications of generative AI',
  'AI-powered content production',
  'Practical SaaS applications',
  'The intersection of artificial intelligence, design and storytelling',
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

export default function Resume() {
  const activeFocusIndex = useStore((s) => s.activeFocusIndex);

  return (
    <section className="resume" aria-label="Story, Professional Journey, and Technical Arsenal">
      {/* Scroll-linked Story Chapters mapped 1:1 to FOCUS_POINTS */}
      <div id="story" className="story-block">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <span className="section-micro">More Than a GitHub Profile.</span>
          <h2 className="resume-title">The Story So Far</h2>
        </motion.div>

        <div className="timeline">
          {STORY_CHAPTERS.map((ch, idx) => (
            <motion.div
              key={FOCUS_POINTS[idx]}
              className={`tl-entry${activeFocusIndex === idx ? ' is-active' : ''}`}
              data-point={FOCUS_POINTS[idx]}
              variants={containerV}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
            >
              <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
              <div className="tl-body">
                <motion.div className="tl-period" variants={itemV}>
                  {ch.chapter}
                </motion.div>
                <motion.h3 className="tl-place" variants={itemV}>
                  {ch.title}
                </motion.h3>
                <motion.div className="story-copy" variants={itemV}>
                  {ch.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Professional Journey / Resume */}
      <div id="resume" className="journey-block">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <span className="section-micro">Factual Timeline</span>
          <h2 className="resume-title">Experience &amp; Education</h2>
          <p className="resume-note">
            No static PDF resume is bundled in this repository yet—the complete factual timeline is right below.
          </p>
        </motion.div>

        <div className="timeline timeline-compact">
          {JOURNEY_ENTRIES.map((entry, idx) => (
            <motion.div
              key={idx}
              className="tl-entry tl-entry-compact"
              variants={containerV}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-10% 0px -10% 0px' }}
            >
              <motion.span className="tl-dot is-static" variants={itemV} aria-hidden="true" />
              <div className="tl-body">
                <motion.div className="tl-period" variants={itemV}>
                  {entry.period}
                </motion.div>
                <motion.h3 className="tl-place" variants={itemV}>
                  {entry.place}
                </motion.h3>
                <motion.div className="tl-role" variants={itemV}>
                  {entry.role}
                </motion.div>
                {entry.metrics && (
                  <motion.dl className="tl-metrics" variants={itemV}>
                    {entry.metrics.map((m) => (
                      <div key={m.label} className="tl-metric">
                        <dt className="tl-metric-val">{m.value}</dt>
                        <dd className="tl-metric-lbl">{m.label}</dd>
                      </div>
                    ))}
                  </motion.dl>
                )}
                <motion.ul className="tl-points" variants={itemV}>
                  {entry.points.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </motion.ul>
                {entry.tech && (
                  <motion.div className="tl-tech" variants={itemV}>
                    {entry.tech}
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Technical Arsenal */}
      <div id="skills" className="arsenal-block">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <span className="section-micro">Tools of the Trade. And Occasional Chaos.</span>
          <h2 className="resume-title">Technical Arsenal</h2>
        </motion.div>

        <div className="arsenal-list">
          {TECHNICAL_ARSENAL.map((group) => (
            <motion.div
              key={group.category}
              className="arsenal-group"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8% 0px' }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <h3 className="arsenal-cat">{group.category}</h3>
              <ul className="arsenal-tags">
                {group.skills.map((skill) => (
                  <li key={skill} className="arsenal-tag">
                    {skill}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Beyond the Code & Currently Exploring */}
      <div id="beyond" className="beyond-block">
        <motion.div
          className="beyond-panel"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <span className="section-micro">Beyond the Code</span>
          <h2 className="beyond-title">A Human, Occasionally.</h2>
          <p className="beyond-p">
            When I&apos;m not experimenting with AI or wondering why something broke, you&apos;ll probably
            find me exploring films, anime, games, storytelling or creative design.
          </p>
          <p className="beyond-p">
            Theatre has been an important part of my journey. It reminds me that technology
            isn&apos;t the only way to create meaningful experiences. I like ideas that make people
            think, stories that stay with you, and projects that begin with the phrase:{' '}
            <em>What if we tried this?</em>
          </p>
          <ul className="arsenal-tags" aria-label="Personal interests">
            {HUMAN_INTERESTS.map((interest) => (
              <li key={interest} className="arsenal-tag">
                {interest}
              </li>
            ))}
          </ul>

          <div className="exploring-sub">
            <h3 className="exploring-title">Things I&apos;m Probably Overthinking Right Now.</h3>
            <ul className="tl-points">
              {CURRENTLY_EXPLORING.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
