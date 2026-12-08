/**
 * Gallery structure adapted from sen-3d-resume (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 *
 * Populated with Siddharth Sharma's verified GitHub projects & Experiment Lab.
 */

export interface WorkListItem {
  name: string;
  meta?: string;
  tags?: string[];
  link?: string;
  github?: string;
  slug: string;
  cover?: string;
  flagship?: boolean;
  summary?: string;
}

export interface WorkGroup {
  heading: string;
  items: WorkListItem[];
}

export interface WorkSection {
  id: string;
  no: string;
  title: string;
  tagline: string;
  items?: WorkListItem[];
  groups?: WorkGroup[];
  awards?: string[];
  footer?: string;
}

export interface WorksCatalog {
  title: string;
  subtitle: string;
  closeLabel: string;
  openLabel: string;
  hint: string;
  awardsLabel: string;
  visitLabel: string;
  githubLabel: string;
  detailPlaceholder: string;
  phImageLabel: string;
  phButtonLabel: string;
  countLabel: (n: number) => string;
  sections: WorkSection[];
}

export const WORKS: WorksCatalog = {
  title: 'Things I Built Instead of Just Thinking About Them.',
  subtitle: 'Featured Experiments & Engineering Projects',
  closeLabel: 'Back',
  openLabel: 'View Case Study',
  hint: 'Keep scrolling',
  awardsLabel: 'Highlights',
  visitLabel: 'Live App',
  githubLabel: 'GitHub',
  detailPlaceholder: 'Project documentation coming soon.',
  phImageLabel: 'Editorial Overview',
  phButtonLabel: 'Repository Link',
  countLabel: (n) => `${n} items`,
  sections: [
    {
      id: 'ai-agents',
      no: '01',
      title: 'AI Systems & Agents',
      tagline: 'AI Evaluation · Creative Agents · Evidence-Based RAG',
      items: [
        {
          name: 'AI Sentinel — The Stress Lab',
          meta: 'AI Reliability',
          tags: ['Gemini', 'Agent Evaluation', 'Prompt Guardrails'],
          link: 'https://ai-sentinal-iocs.vercel.app/',
          github: 'https://github.com/SiddSynth/AI-Sentinal',
          slug: 'ai-sentinel',
          cover: '/works/ai-sentinel/cover.webp',
          flagship: true,
          summary:
            'An experimental laboratory for stress-testing AI agents, investigating failure scenarios and refining prompts through evidence-driven evaluation.',
        },
        {
          name: 'PodcastOS — The Cutting Room',
          meta: 'Creative AI Systems',
          tags: ['Agentic AI', 'FastAPI', 'ChromaDB'],
          link: 'https://podcast-os-wwhj.vercel.app/',
          github: 'https://github.com/SiddSynth/Podcast-OS',
          slug: 'podcast-os',
          cover: '/works/podcast-os/cover.webp',
          flagship: true,
          summary:
            'An AI-assisted production workspace that helps creators research guests, discover compelling transcript moments and transform long-form conversations into short-form content.',
        },
        {
          name: 'The Footnote — Agentic Financial Research',
          meta: 'Hybrid RAG + Pandas',
          tags: ['Hybrid RAG', 'BM25 + RRF', 'Financial Calculations'],
          link: 'https://agentic-rag-financial-analyst-pxwu.vercel.app/',
          github: 'https://github.com/SiddSynth/agentic-rag-financial-analyst',
          slug: 'agentic-rag-financial-analyst',
          cover: '/works/agentic-rag-financial-analyst/cover.webp',
          flagship: true,
          summary:
            'An evidence-first financial research application combining SEC filing retrieval with structured financial calculations, inspectable citations and transparent execution paths.',
        },
      ],
      footer: 'Experiments in making AI more reliable, useful and accountable.',
    },
    {
      id: 'products-civic',
      no: '02',
      title: 'Products & Full-Stack',
      tagline: 'Data Discovery · Civic Technology · Infrastructure',
      items: [
        {
          name: 'QueryMate — The Discovery Canvas',
          meta: 'Natural-Language BI',
          tags: ['NL-to-SQL', 'RFM', 'Random Forest'],
          link: 'https://querymate-ai-business-intelligence.vercel.app/',
          github: 'https://github.com/SiddSynth/querymate-ai-business-intelligence',
          slug: 'querymate-ai',
          cover: '/works/querymate-ai/cover.webp',
          flagship: true,
          summary:
            'An interactive business intelligence workspace that turns natural-language questions into database-backed insights, connected investigations, customer segmentation and revenue forecast analysis.',
        },
        {
          name: 'GovOne — Government, Made Human',
          meta: 'Civic Technology',
          tags: ['Next.js', 'Multilingual Search', 'Accessible UX'],
          link: 'https://gov-one-seven.vercel.app/',
          github: 'https://github.com/SiddSynth/GovOne',
          slug: 'govone',
          cover: '/works/govone/cover.webp',
          flagship: true,
          summary:
            'A citizen-first service discovery prototype that helps people find relevant government services, prepare required documents and navigate to the appropriate official portals.',
        },
        {
          name: 'Gridwatch — EV Network Operations',
          meta: 'Infrastructure Operations',
          tags: ['Next.js', 'NestJS', 'PostgreSQL'],
          link: 'https://ev-charger-operations-platform-gijy.vercel.app/',
          github: 'https://github.com/SiddSynth/EV-Charger-Operations-Platform',
          slug: 'ev-charger-ops',
          cover: '/works/ev-charger-ops/cover.webp',
          flagship: true,
          summary:
            'A map-first EV infrastructure operations platform connecting charger monitoring, asset management and maintenance workflows through a full-stack, database-backed application.',
        },
      ],
      footer: 'Turning complex systems into products people can actually use.',
    },
    {
      id: 'data-vision',
      no: '03',
      title: 'Analytics & Vision',
      tagline: 'Forecasting · Power BI · Transfer Learning',
      items: [
        {
          name: 'Superstore Analytics & Prophet Forecasting',
          meta: '-$25.7K Texas Insight',
          tags: ['Prophet', 'Power BI', 'OpenAI API'],
          github: 'https://github.com/SiddSynth/Superstore-Analytics-Project',
          slug: 'superstore-analytics',
          cover: '/works/superstore-analytics/banner.png',
          summary:
            'Executive retail margin forensics in Power BI paired with Meta Prophet demand forecasting and AI executive summaries.',
        },
        {
          name: 'Smart Waste Classifier',
          meta: 'MobileNetV2 · ~73% Val',
          tags: ['TensorFlow', 'Keras', '6 Classes'],
          github: 'https://github.com/SiddSynth/smart-waste-classifier',
          slug: 'smart-waste-classifier',
          summary:
            'Six-class transfer-learning waste classification pipeline trained with data augmentation and cosine-annealing experiments.',
        },
      ],
      footer: 'Groundwork in exploratory analysis, regression modeling, forecasting, and deep learning.',
    },
    {
      id: 'experiment-lab',
      no: '04',
      title: 'The Experiment Lab',
      tagline: 'Smaller Builds · Early RAG · Creative Web',
      items: [
        {
          name: 'Chat With Your Data',
          meta: 'Early RAG',
          tags: ['LangChain', 'ChromaDB', 'Streamlit'],
          github: 'https://github.com/SiddSynth/RAG-Chatbot-Streamlit',
          slug: 'chat-with-your-data',
          cover: '/works/chat-with-your-data/banner.png',
          summary:
            'Conversational document Q&A sandbox built with LangChain chunking, Chroma vector storage, and Streamlit.',
        },
        {
          name: 'Movie Recommendation System',
          meta: 'NLP Similarity',
          tags: ['Python', 'Scikit-learn'],
          github: 'https://github.com/SiddSynth/movie-recommendation-system',
          slug: 'movie-recommendation-system',
          summary:
            'Content-based cosine similarity recommender engine over movie metadata, cast, keywords, and genres.',
        },
        {
          name: 'Infinite Horizon',
          meta: 'Earlier Portfolio',
          tags: ['Scroll Storytelling'],
          link: 'https://sidd-synthh.vercel.app/',
          slug: 'infinite-horizon',
          summary:
            'My earlier narrative web portfolio exploring dark editorial pacing and multi-chapter scroll storytelling.',
        },
        {
          name: 'The Curious Tinkerer',
          meta: 'This Website',
          tags: ['2.5D GLSL', 'Three.js', 'GSAP'],
          slug: 'the-curious-tinkerer',
          summary:
            'Interactive 2.5D character portfolio powered by custom GLSL eye shaders, depth parallax, and scroll choreography.',
        },
      ],
      footer: 'Where small ideas turn into working prototypes—and occasional rabbit holes.',
    },
  ],
};

export const SECTION_COVERS: Record<string, string> = {
  'ai-agents': `${import.meta.env.BASE_URL}works/ai-sentinel/cover.webp`,
  'products-civic': `${import.meta.env.BASE_URL}works/querymate-ai/cover.webp`,
  'data-vision': `${import.meta.env.BASE_URL}works/superstore-analytics/banner.png`,
  'experiment-lab': `${import.meta.env.BASE_URL}works/chat-with-your-data/banner.png`,
};

export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length;
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0);
  return 0;
}
