/**
 * Pinned gallery + markdown modal adapted from sen-3d-resume (https://github.com/dayinji/sen-3d-resume)
 * Copyright (c) 2026 Sen Zheng (SEN) — MIT License.
 */
import { useEffect, useRef, useState, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import {
  WORKS,
  SECTION_COVERS,
  type WorkListItem,
  type WorkSection,
  type WorksCatalog,
} from '../data/works';
import { getWorkDoc } from '../data/workDocs';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function resolveAssetUrl(path?: string): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}

function WorkLine({
  item,
  isSelected,
  onSelect,
  onOpen,
}: {
  item: WorkListItem;
  isSelected: boolean;
  onSelect: (item: WorkListItem) => void;
  onOpen: (item: WorkListItem) => void;
}) {
  const hasMeta = item.meta || (item.tags && item.tags.length);
  return (
    <li className={`wk-line${isSelected ? ' is-selected' : ''}`}>
      <button
        type="button"
        className="wk-line-btn"
        onMouseEnter={() => onSelect(item)}
        onFocus={() => onSelect(item)}
        onClick={() => onOpen(item)}
      >
        <span className="wk-line-left">
          <span className="wk-line-name">{item.name}</span>
          {item.flagship && <span className="wk-flagship-pill">Flagship</span>}
        </span>
        {hasMeta && (
          <span className="wk-line-meta">
            {item.meta && <span className="wk-line-num">{item.meta}</span>}
            {item.tags &&
              item.tags.slice(0, 2).map((t, i) => (
                <span key={i} className="wk-line-tag">
                  {t}
                </span>
              ))}
          </span>
        )}
      </button>
    </li>
  );
}

function SectionCard({
  section,
  data,
  isFirstSection,
  onOpen,
}: {
  section: WorkSection;
  data: WorksCatalog;
  isFirstSection?: boolean;
  onOpen: (item: WorkListItem) => void;
}) {
  const items = section.items ?? section.groups?.flatMap((g) => g.items) ?? [];
  const [selectedSlug, setSelectedSlug] = useState<string>(items[0]?.slug ?? '');
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const selected = items.find((it) => it.slug === selectedSlug) ?? items[0];
  const rawCover = selected?.cover ?? SECTION_COVERS[section.id];
  const coverUrl = resolveAssetUrl(rawCover);
  const showImage = Boolean(selected?.cover && coverUrl && !failedCovers[selected.slug]);
  const isInitialFeatured = Boolean(isFirstSection && selected?.slug === items[0]?.slug);

  useEffect(() => {
    const urls = items
      .slice(1)
      .map((it) => resolveAssetUrl(it.cover))
      .filter((u): u is string => Boolean(u));
    if (!urls.length) return;
    const warm = () => {
      for (const url of urls) {
        const img = new Image();
        img.src = url;
      }
    };
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(warm, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = globalThis.setTimeout(warm, 800);
    return () => globalThis.clearTimeout(timer);
  }, [section.id]);

  return (
    <div className="wk-card">
      <div className="wk-card-head">
        <div className="wk-card-head-row">
          <span className="wk-card-no">{section.no}</span>
          <span className="wk-card-count">{data.countLabel(items.length)}</span>
        </div>
        <h3 className="wk-card-title">{section.title}</h3>
        <span className="wk-card-tagline">{section.tagline}</span>
      </div>

      <div className="wk-card-grid">
        {selected && (
          <div className="wk-stage">
            <button
              type="button"
              className="wk-stage-media"
              onClick={() => onOpen(selected)}
              aria-label={`${data.openLabel}: ${selected.name}`}
            >
              {showImage ? (
                <img
                  key={selected.slug}
                  src={coverUrl}
                  alt={`${selected.name} preview`}
                  loading={isInitialFeatured ? 'eager' : 'lazy'}
                  fetchPriority={isInitialFeatured ? 'high' : 'auto'}
                  decoding="async"
                  onError={() =>
                    setFailedCovers((prev) => ({ ...prev, [selected.slug]: true }))
                  }
                />
              ) : (
                <div className="wk-stage-plate" aria-hidden="true">
                  <span className="wk-plate-kicker">{selected.meta || section.title}</span>
                  <span className="wk-plate-title">{selected.name}</span>
                  {selected.tags && selected.tags.length > 0 && (
                    <span className="wk-plate-tags">{selected.tags.join('  ·  ')}</span>
                  )}
                </div>
              )}
              <span className="wk-stage-pill" aria-hidden="true">
                {data.openLabel} →
              </span>
            </button>

            <div className="wk-stage-info">
              <div className="wk-stage-meta-row">
                {selected.flagship && <span className="wk-flagship-pill">Flagship</span>}
                {selected.meta && <span className="wk-stage-cat">{selected.meta}</span>}
              </div>
              <h4 className="wk-stage-name">{selected.name}</h4>
              {selected.summary && <p className="wk-stage-summary">{selected.summary}</p>}

              <div className="wk-stage-actions">
                <button
                  type="button"
                  className="wk-stage-btn"
                  onClick={() => onOpen(selected)}
                >
                  {data.openLabel} <span aria-hidden="true">→</span>
                </button>
                {selected.link && (
                  <a
                    className="wk-stage-link"
                    href={selected.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {data.visitLabel} <span aria-hidden="true">↗</span>
                  </a>
                )}
                {selected.github && (
                  <a
                    className="wk-stage-link is-subtle"
                    href={selected.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {data.githubLabel} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        <SectionWorks
          section={section}
          data={data}
          selectedSlug={selected?.slug ?? ''}
          onSelect={(it) => setSelectedSlug(it.slug)}
          onOpen={onOpen}
        />
      </div>
    </div>
  );
}

function SectionWorks({
  section,
  data,
  selectedSlug,
  onSelect,
  onOpen,
}: {
  section: WorkSection;
  data: WorksCatalog;
  selectedSlug: string;
  onSelect: (item: WorkListItem) => void;
  onOpen: (item: WorkListItem) => void;
}) {
  return (
    <div className="wk-card-body">
      {section.items && (
        <ul className="wk-list">
          {section.items.map((it) => (
            <WorkLine
              key={it.slug}
              item={it}
              isSelected={it.slug === selectedSlug}
              onSelect={onSelect}
              onOpen={onOpen}
            />
          ))}
        </ul>
      )}

      {section.groups &&
        section.groups.map((g, gi) => (
          <div key={gi} className="wk-sub">
            <div className="wk-sub-head">{g.heading}</div>
            <ul className="wk-list">
              {g.items.map((it) => (
                <WorkLine
                  key={it.slug}
                  item={it}
                  isSelected={it.slug === selectedSlug}
                  onSelect={onSelect}
                  onOpen={onOpen}
                />
              ))}
            </ul>
          </div>
        ))}

      {(section.awards || section.footer) && (
        <div className="wk-foot">
          {section.awards && (
            <p className="wk-foot-line">
              <span className="wk-foot-label">{data.awardsLabel}</span>
              <span className="wk-foot-val accent">{section.awards.join('  ·  ')}</span>
            </p>
          )}
          {section.footer && <p className="wk-foot-line">{section.footer}</p>}
        </div>
      )}
    </div>
  );
}

function WorkDetail({
  item,
  data,
  onClose,
}: {
  item: WorkListItem;
  data: WorksCatalog;
  onClose: () => void;
}) {
  const [bannerError, setBannerError] = useState(false);
  const doc = getWorkDoc(item.slug);
  const title = (doc && doc.title) || item.name;
  const banner = resolveAssetUrl(doc?.banner);
  const liveLink = doc?.link || item.link;
  const githubLink = doc?.github || item.github;
  const tags = doc?.tags || item.tags;
  const sub = [doc?.year, item.meta, doc?.role].filter(Boolean).join('  ·  ');

  return (
    <>
      <motion.div
        className="wk-detail-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />
      <motion.div
        className="wk-detail"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, scale: 0.985, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.99, y: 6 }}
        transition={{ duration: 0.36, ease: EASE }}
      >
        <button
          type="button"
          className="wk-detail-close"
          onClick={onClose}
          aria-label={data.closeLabel}
        >
          ✕
        </button>

        {banner && !bannerError ? (
          <div className="wk-detail-banner">
            <img src={banner} alt={`${title} visual`} onError={() => setBannerError(true)} />
          </div>
        ) : (
          <div className="wk-detail-banner is-ph" aria-hidden="true">
            <span className="wk-detail-ph-text">{title}</span>
          </div>
        )}

        <article className="wk-detail-article">
          <header className="wk-detail-head">
            <h3 className="wk-detail-title">{title}</h3>
            {sub && <div className="wk-detail-sub">{sub}</div>}
            {tags && tags.length > 0 && (
              <div className="wk-detail-tags">
                {tags.map((t, i) => (
                  <span key={i} className="wk-badge">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </header>

          {doc && doc.body ? (
            <div className="wk-md">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  img: ({ src, alt }) => (
                    <img src={resolveAssetUrl(src)} alt={alt || `${title} screenshot`} loading="lazy" />
                  ),
                }}
              >
                {doc.body}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="wk-detail-desc">{data.detailPlaceholder}</p>
          )}

          {(githubLink || liveLink) && (
            <div className="wk-detail-actions">
              {liveLink && (
                <a
                  className="wk-detail-link"
                  href={liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {data.visitLabel} <span aria-hidden="true">↗</span>
                </a>
              )}
              {githubLink && (
                <a
                  className="wk-detail-link is-secondary"
                  href={githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {data.githubLabel} <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          )}
        </article>
      </motion.div>
    </>
  );
}

export default function Works({ innerRef }: { innerRef: Ref<HTMLElement> }) {
  const data = WORKS;
  const sections = data.sections;
  const count = sections.length;

  const [active, setActive] = useState<WorkListItem | null>(null);

  const galleryRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ['start start', 'end end'],
  });

  const [scrollRange, setScrollRange] = useState(0);
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setScrollRange(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [count]);

  const x = useTransform(scrollYProgress, [0, 1], [0, -scrollRange]);
  const hintOpacity = useTransform(scrollYProgress, [0.85, 1], [1, 0]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null);
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [active]);

  return (
    <section className="works" id="works" ref={innerRef} aria-label="Featured Projects">
      <div
        className="wk-gallery"
        ref={galleryRef}
        style={{ height: `calc(100vh + ${scrollRange}px)` }}
      >
        <div className="wk-gallery-sticky">
          <div className="wk-gallery-header">
            <span className="wk-gallery-eyebrow">{data.subtitle}</span>
            <h2 className="wk-gallery-title">{data.title}</h2>
          </div>

          <motion.div className="wk-track" ref={trackRef} style={{ x }}>
            {sections.map((s, idx) => (
              <SectionCard
                key={s.id}
                section={s}
                data={data}
                isFirstSection={idx === 0}
                onOpen={setActive}
              />
            ))}
          </motion.div>

          <div className="wk-progress" aria-hidden="true">
            <motion.div className="wk-progress-fill" style={{ scaleX: scrollYProgress }} />
          </div>
          <motion.span className="wk-hint" style={{ opacity: hintOpacity }} aria-hidden="true">
            {data.hint}
          </motion.span>
        </div>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {active && (
              <WorkDetail
                key={active.slug || active.name}
                item={active}
                data={data}
                onClose={() => setActive(null)}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
