/**
 * Gallery structure adapted from sen-3d-resume (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 *
 * Temporary placeholder content only — all original author data removed.
 */

export interface WorkListItem {
  name: string;
  meta?: string;
  tags?: string[];
  link?: string;
  slug?: string;
}

export interface WorkGroup {
  heading: string;
  items: string[];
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
  closeLabel: string;
  openLabel: string;
  hint: string;
  awardsLabel: string;
  visitLabel: string;
  detailPlaceholder: string;
  phImageLabel: string;
  phButtonLabel: string;
  countLabel: (n: number) => string;
  sections: WorkSection[];
}

export const WORKS: WorksCatalog = {
  title: 'Works',
  closeLabel: 'Back',
  openLabel: 'Open detail',
  hint: 'Keep scrolling',
  awardsLabel: 'Notes',
  visitLabel: 'External Link',
  detailPlaceholder:
    'Temporary placeholder detail view. Add a matching markdown file at src/content/works/<slug>.md to replace this fallback.',
  phImageLabel: 'Placeholder Media Frame',
  phButtonLabel: 'Project Link (Placeholder)',
  countLabel: (n) => `${n} items`,
  sections: [
    {
      id: 'ai-systems',
      no: '01',
      title: 'AI Systems',
      tagline: 'Temporary Placeholder Category',
      items: [
        {
          name: 'Placeholder Project Alpha (Markdown Demo)',
          meta: 'Temporary Entry',
          tags: ['Click to Preview Markdown'],
          slug: 'placeholder-study',
        },
        {
          name: 'Placeholder Project Beta',
          meta: 'Temporary Entry',
          tags: ['Fallback Detail Demo'],
          slug: 'placeholder-beta',
        },
        {
          name: 'Placeholder Project Gamma',
          meta: 'Temporary Entry',
          slug: 'placeholder-gamma',
        },
      ],
      footer: 'Temporary architecture placeholders — replace with real project data later.',
    },
    {
      id: 'interactive-web',
      no: '02',
      title: 'Interactive Web',
      tagline: 'Temporary Placeholder Category',
      items: [
        {
          name: '2.5D Character & Shader Prototype',
          meta: 'Active Foundation',
          tags: ['WebGL', 'GLSL', 'Three.js'],
          slug: 'placeholder-study',
        },
        {
          name: 'Placeholder Motion Study',
          meta: 'Temporary Entry',
          slug: 'placeholder-motion',
        },
      ],
    },
    {
      id: 'experiments',
      no: '03',
      title: 'Lab Experiments',
      tagline: 'Temporary Placeholder Category',
      items: [
        {
          name: 'Placeholder Hardware / Software Note',
          meta: 'Temporary Entry',
          slug: 'placeholder-lab-1',
        },
        {
          name: 'Placeholder Creative Coding Sketch',
          meta: 'Temporary Entry',
          slug: 'placeholder-lab-2',
        },
      ],
    },
    {
      id: 'archive',
      no: '04',
      title: 'Archive',
      tagline: 'Temporary Placeholder Category',
      groups: [
        {
          heading: 'Placeholder Group A',
          items: ['Temporary Archive Item 01', 'Temporary Archive Item 02'],
        },
        {
          heading: 'Placeholder Group B',
          items: ['Temporary Archive Item 03', 'Temporary Archive Item 04'],
        },
      ],
    },
  ],
};

export const SECTION_COVERS: Record<string, string> = {};

export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length;
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0);
  return 0;
}
