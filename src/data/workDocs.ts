/**
 * Reused from sen-3d-resume (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 * Build-time markdown loader + lightweight frontmatter parser for project details.
 */

export interface WorkDoc {
  slug: string;
  title?: string;
  banner?: string;
  year?: string;
  role?: string;
  tags?: string[];
  link?: string;
  github?: string;
  body: string;
}

const files = import.meta.glob('../content/works/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function parseFrontmatter(raw: string): {
  data: Record<string, string | string[]>;
  body: string;
} {
  const m = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/.exec(raw);
  if (!m) return { data: {}, body: raw };
  const data: Record<string, string | string[]> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim());
    if (!mm) continue;
    const rawVal = mm[2].trim();
    let val: string | string[];
    if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      val = rawVal
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else {
      val = rawVal.replace(/^['"]|['"]$/g, '');
    }
    data[mm[1]] = val;
  }
  return { data, body: m[2].trim() };
}

const docs: Record<string, WorkDoc> = {};
for (const path in files) {
  const slug = path.split('/').pop()!.replace(/\.md$/, '');
  const { data, body } = parseFrontmatter(files[path]);
  docs[slug] = { slug, ...data, body } as WorkDoc;
}

export function getWorkDoc(slug?: string): WorkDoc | null {
  return slug ? docs[slug] || null : null;
}
