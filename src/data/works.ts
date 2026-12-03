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
      tagline: 'Reliability · Orchestration · Retrieval',
      items: [
        {
          name: 'AI Sentinel — Agent Validation Suite',
          meta: 'AI Reliability',
          tags: ['Gemini', 'FastAPI', 'Adversarial QA'],
          link: 'https://ai-sentinal-iocs.vercel.app/',
          github: 'https://github.com/SiddSynth/AI-Sentinal',
          slug: 'ai-sentinel',
          cover: '/works/ai-sentinel/banner.png',
          flagship: true,
          summary:
            'Automated adversarial stress-testing and policy-compliance QA harness for conversational AI agents.',
        },
        {
          name: 'Podcast-OS — Creator Operating System',
          meta: 'Agentic AI',
          tags: ['Next.js', 'FastAPI', 'ChromaDB'],
          github: 'https://github.com/SiddSynth/Podcast-OS',
          slug: 'podcast-os',
          cover: '/works/podcast-os/banner.jpg',
          flagship: true,
          summary:
            'Four-agent orchestration workflow converting transcripts and creator knowledge bases into episodic production assets.',
        },
        {
          name: 'Agentic RAG Financial Analyst',
          meta: 'Hybrid RAG + Pandas',
          tags: ['BM25 + RRF', 'SEC 10-K'],
          github: 'https://github.com/SiddSynth/agentic-rag-financial-analyst',
          slug: 'agentic-rag-financial-analyst',
          flagship: true,
          summary:
            'Self-correcting router combining ChromaDB semantic retrieval, BM25 fusion, and live Python financial table execution.',
        },
      ],
      footer: 'Focused on agent evaluation, hybrid retrieval, and grounded execution.',
    },
    {
      id: 'products-civic',
      no: '02',
      title: 'Products & Full-Stack',
      tagline: 'Natural-Language BI · Civic UX · Operations',
      items: [
        {
          name: 'QueryMate AI — Natural Language BI',
          meta: 'Olist · 104K Items',
          tags: ['NL-to-SQL', 'RFM', 'Random Forest'],
          link: 'https://querymate-ai-business-intelligence.vercel.app/',
          github: 'https://github.com/SiddSynth/querymate-ai-business-intelligence',
          slug: 'querymate-ai',
          cover: '/works/querymate-ai/banner.png',
          flagship: true,
          summary:
            'Natural-language SQL querying, RFM customer segmentation, and predictive delay modeling across 104K+ e-commerce rows.',
        },
        {
          name: 'GovOne — Citizen Services Prototype',
          meta: 'Civic UX Prototype',
          tags: ['EN / HI / Hinglish', 'WCAG AA/AAA'],
          link: 'https://gov-one-seven.vercel.app/',
          github: 'https://github.com/SiddSynth/GovOne',
          slug: 'govone',
          summary:
            'Accessible multilingual civic-portal prototype organizing public welfare schemes across English, Hindi, and Hinglish.',
        },
        {
          name: 'EV Charger Operations Platform',
          meta: 'Full-Stack Ops',
          tags: ['Next.js', 'NestJS', 'PostgreSQL'],
          link: 'https://ev-charger-operations-platform-gijy.vercel.app/',
          github: 'https://github.com/SiddSynth/EV-Charger-Operations-Platform',
          slug: 'ev-charger-ops',
          summary:
            'Modular full-stack charger fleet monitoring API and responsive Next.js operations dashboard.',
        },
      ],
      footer: 'End-to-end applications built across React, Next.js, NestJS, SQLite, and PostgreSQL.',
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
  'ai-agents': `${import.meta.env.BASE_URL}works/ai-sentinel/banner.png`,
  'products-civic': `${import.meta.env.BASE_URL}works/querymate-ai/banner.png`,
  'data-vision': `${import.meta.env.BASE_URL}works/superstore-analytics/banner.png`,
  'experiment-lab': `${import.meta.env.BASE_URL}works/chat-with-your-data/banner.png`,
};

export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length;
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0);
  return 0;
}
