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
  onOpen,
}: {
  item: WorkListItem;
  onOpen: (item: WorkListItem) => void;
}) {
  const hasMeta = item.meta || (item.tags && item.tags.length);
  return (
    <li className="wk-line">
      <button type="button" className="wk-line-btn" onClick={() => onOpen(item)}>
        <span className="wk-line-name">{item.name}</span>
        {hasMeta && (
          <span className="wk-line-meta">
            {item.meta && <span className="wk-line-num">{item.meta}</span>}
            {item.tags &&
              item.tags.map((t, i) => (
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
  onOpen,
}: {
  section: WorkSection;
  data: WorksCatalog;
  onOpen: (item: WorkListItem) => void;
}) {
  const [coverError, setCoverError] = useState(false);
  const cover = SECTION_COVERS[section.id];

  return (
    <div className="wk-card">
      <div className="wk-card-head">
        <span className="wk-card-no">{section.no}</span>
        <h3 className="wk-card-title">{section.title}</h3>
        <span className="wk-card-tagline">{section.tagline}</span>
      </div>
      <div className="wk-card-cover">
        {cover && !coverError ? (
          <img
            src={cover}
            alt={`${section.title} preview`}
            loading="lazy"
            onError={() => setCoverError(true)}
          />
        ) : (
          <div className="wk-card-cover-ph" aria-hidden="true">
            <span className="wk-card-cover-no">{section.no}</span>
          </div>
        )}
      </div>
      <SectionWorks section={section} data={data} onOpen={onOpen} />
    </div>
  );
}

function SectionWorks({
  section,
  data,
  onOpen,
}: {
  section: WorkSection;
  data: WorksCatalog;
  onOpen: (item: WorkListItem) => void;
}) {
  return (
    <div className="wk-card-body">
      {section.items && (
        <ul className="wk-list">
          {section.items.map((it, i) => (
            <WorkLine key={i} item={it} onOpen={onOpen} />
          ))}
        </ul>
      )}

      {section.groups &&
        section.groups.map((g, gi) => (
          <div key={gi} className="wk-sub">
            <div className="wk-sub-head">{g.heading}</div>
            <ul className="wk-list">
              {g.items.map((it, i) => (
                <WorkLine key={i} item={it} onOpen={onOpen} />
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
            {sections.map((s) => (
              <SectionCard key={s.id} section={s} data={data} onOpen={setActive} />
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
