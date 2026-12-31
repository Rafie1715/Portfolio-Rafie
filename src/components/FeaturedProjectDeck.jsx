import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Figma,
  Github,
  Maximize2,
  Play,
  Users,
  X,
} from 'lucide-react';
import { projectPath } from '../utils/projectRoutes';
import { trackExternalLink, trackProjectView } from '../utils/analytics';
import LazyImage from './LazyImage';
import TechnologyLabel from './TechnologyLabel';

const CARD_PALETTES = [
  {
    surface: 'from-white via-cyan-50/45 to-slate-50 dark:from-[#0E1726] dark:via-[#0C1322] dark:to-[#080D18]',
    accent: 'text-[#0891B2] dark:text-[#22D3EE]',
    badge: 'border-[#0891B2]/30 bg-[#0891B2]/10 text-[#0891B2] dark:border-[#22D3EE]/35 dark:bg-[#22D3EE]/12 dark:text-[#22D3EE]',
  },
  {
    surface: 'from-white via-emerald-50/45 to-slate-50 dark:from-[#0D1A1F] dark:via-[#0B141A] dark:to-[#070D12]',
    accent: 'text-[#059669] dark:text-[#34D399]',
    badge: 'border-[#059669]/30 bg-[#059669]/10 text-[#059669] dark:border-[#34D399]/35 dark:bg-[#34D399]/12 dark:text-[#34D399]',
  },
  {
    surface: 'from-white via-sky-50/45 to-slate-50 dark:from-[#161522] dark:via-[#10121E] dark:to-[#090B14]',
    accent: 'text-sky-700 dark:text-sky-400',
    badge: 'border-sky-600/30 bg-sky-600/10 text-sky-700 dark:border-sky-400/35 dark:bg-sky-400/12 dark:text-sky-300',
  },
  {
    surface: 'from-white via-amber-50/40 to-slate-50 dark:from-[#17161F] dark:via-[#11131C] dark:to-[#090B12]',
    accent: 'text-amber-700 dark:text-amber-400',
    badge: 'border-amber-600/30 bg-amber-600/10 text-amber-700 dark:border-amber-400/35 dark:bg-amber-400/12 dark:text-amber-300',
  },
  {
    surface: 'from-white via-teal-50/45 to-slate-50 dark:from-[#111824] dark:via-[#0D131D] dark:to-[#070B12]',
    accent: 'text-teal-700 dark:text-teal-400',
    badge: 'border-teal-600/30 bg-teal-600/10 text-teal-700 dark:border-teal-400/35 dark:bg-teal-400/12 dark:text-teal-300',
  },
];

const getCircularOffset = (index, activeIndex, total) => {
  if (total <= 1) return 0;
  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
};

const getSpreadForWidth = (width) => {
  if (width >= 1024) return 328;
  if (width >= 640) return 262;
  return 214;
};

const DeckPosterCard = ({
  project,
  index,
  total,
  language,
  t,
  getLocalized,
  getProjectDomain,
  isCenter = false,
  isExpanded = false,
  reducedMotion = false,
  onSelect,
}) => {
  const title = getLocalized(project.title, language);
  const shortDesc = getLocalized(project.shortDesc, language);
  const result = getLocalized(project.impactDetails?.result, language);
  const domain = getProjectDomain(project);
  const palette = CARD_PALETTES[index % CARD_PALETTES.length];
  const techPreview = Array.isArray(project.techStack) ? project.techStack.slice(0, 3) : [];
  const indexLabel = String(index + 1).padStart(2, '0');
  const totalLabel = String(total).padStart(2, '0');

  return (
    <motion.div
      layoutId={reducedMotion ? undefined : `featured-deck-card-${project.id}`}
      transition={{ type: 'spring', stiffness: 280, damping: 28, mass: 0.9 }}
      onClick={onSelect}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect && isCenter ? 0 : undefined}
      onKeyDown={
        onSelect && isCenter
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
      aria-label={
        onSelect
          ? isCenter
            ? `${title} — ${language.startsWith('id') ? 'Buka pratinjau detail' : 'Open project preview'}`
            : `${title} — ${language.startsWith('id') ? 'Geser ke tengah' : 'Bring card to center'}`
          : undefined
      }
      style={{ borderColor: isCenter || isExpanded ? 'var(--border-active)' : 'var(--border-subtle)' }}
      className={`group/poster relative flex h-[396px] w-[274px] flex-col overflow-hidden rounded-[22px] border bg-gradient-to-b shadow-[0_20px_50px_rgba(15,23,42,0.12)] transition-[border-color,box-shadow] duration-200 dark:shadow-[0_24px_60px_rgba(0,0,0,0.48)] sm:h-[422px] sm:w-[308px] ${palette.surface} ${
        onSelect ? 'cursor-pointer' : ''
      } ${isExpanded ? 'h-auto w-full max-w-[340px] sm:h-[430px] sm:w-full' : ''}`}
    >
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
        <div className="flex items-center gap-2 font-mono text-[11px] font-semibold">
          <span className={palette.accent}>{indexLabel}</span>
          <span className="text-[var(--text-muted)]">/ {totalLabel}</span>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${palette.badge}`}
        >
          {t(`projects.filter.${domain}`)}
        </span>
      </div>

      <div className="p-3.5 pb-2">
        <div
          style={project.imageFit === 'contain' ? undefined : { backgroundColor: 'var(--bg-recessed)' }}
          className={`relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] ${
            project.imageFit === 'contain' ? 'bg-slate-900/95 p-2' : ''
          }`}
        >
          <LazyImage
            src={project.image}
            style={{ objectFit: project.imageFit || 'cover' }}
            alt={title}
            className={`h-full w-full transition-transform duration-500 ${
              project.imageFit === 'contain'
                ? 'object-contain group-hover/poster:scale-[1.02]'
                : 'object-cover group-hover/poster:scale-[1.04]'
            }`}
            wrapperClassName={project.imageFit === 'contain' ? 'h-full w-full' : 'absolute inset-0 h-full w-full'}
            placeholderClassName="rounded-none"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-1.5">
        <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-[var(--text-primary)]">
          {title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
          {shortDesc}
        </p>

        {result && (
          <div
            style={{ backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)' }}
            className="mt-3 rounded-lg border px-2.5 py-1.5"
          >
            <p className="line-clamp-1 text-[11px] font-semibold text-[var(--accent-live)]">
              {result}
            </p>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex min-w-0 flex-wrap gap-1.5">
            {techPreview.map((tech) => (
              <span
                key={tech?.name || String(tech)}
                style={{ backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)' }}
                className="truncate rounded-md border px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
              >
                {tech?.name || String(tech)}
              </span>
            ))}
          </div>
          {project.year && (
            <span className="shrink-0 font-mono text-[10px] font-semibold text-[var(--text-muted)]">
              {project.year}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default function FeaturedProjectDeck({
  projects,
  language,
  t,
  getLocalized,
  getProjectDomain,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isIndonesian = language?.startsWith('id');
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedId, setExpandedId] = useState(null);
  const [dragDeltaX, setDragDeltaX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [stageWidth, setStageWidth] = useState(1024);

  const stageRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, pointerId: null, moved: false });
  const suppressClickRef = useRef(false);

  const total = projects.length;
  const safeActiveIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const expandedIndex = expandedId ? projects.findIndex((item) => item.id === expandedId) : -1;
  const expandedProject = expandedIndex >= 0 ? projects[expandedIndex] : null;
  const activeProject = projects[safeActiveIndex] || null;

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return undefined;

    const updateWidth = () => setStageWidth(node.clientWidth || window.innerWidth);
    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(node);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const stepDeck = useCallback(
    (direction) => {
      if (total <= 1) return;
      setActiveIndex((prev) => {
        const nextIndex = (prev + direction + total) % total;
        if (expandedId) {
          setExpandedId(projects[nextIndex]?.id || null);
        }
        return nextIndex;
      });
    },
    [expandedId, projects, total],
  );

  useEffect(() => {
    if (!expandedProject) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setExpandedId(null);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepDeck(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepDeck(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedProject, stepDeck]);

  const handlePointerDown = (event) => {
    if (expandedProject || total <= 1) return;
    if (event.button !== undefined && event.button !== 0) return;

    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      pointerId: event.pointerId,
      moved: false,
    };
    setIsDragging(true);
    setDragDeltaX(0);
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current.active) return;

    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;

    if (!dragRef.current.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      dragRef.current.active = false;
      setIsDragging(false);
      setDragDeltaX(0);
      return;
    }

    if (Math.abs(dx) > 8) {
      dragRef.current.moved = true;
    }
    setDragDeltaX(Math.max(-160, Math.min(160, dx)));
  };

  const finishDrag = (event) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.startX;
    const didMove = dragRef.current.moved;

    dragRef.current.active = false;
    setIsDragging(false);
    setDragDeltaX(0);

    if (didMove) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }

    if (dx <= -48) {
      stepDeck(1);
    } else if (dx >= 48) {
      stepDeck(-1);
    }
  };

  const handleCardSelect = (index, project) => {
    if (suppressClickRef.current) return;
    if (index === safeActiveIndex) {
      setExpandedId(project.id);
    } else {
      setActiveIndex(index);
    }
  };

  const spread = getSpreadForWidth(stageWidth);

  if (total === 0) return null;

  const renderExpandedDetail = () => {
    const title = getLocalized(expandedProject.title, language);
    const shortDesc = getLocalized(expandedProject.shortDesc, language);
    const role = getLocalized(expandedProject.impactDetails?.role, language);
    const result = getLocalized(expandedProject.impactDetails?.result, language);
    const domain = getProjectDomain(expandedProject);
    const features = getLocalized(expandedProject.features, language);
    const featureList = Array.isArray(features) ? features.slice(0, 6) : [];
    const techList = Array.isArray(expandedProject.techStack) ? expandedProject.techStack : [];
    const indexLabel = String(expandedIndex + 1).padStart(2, '0');
    const totalLabel = String(total).padStart(2, '0');

    const externalLinks = [
      expandedProject.github && {
        href: expandedProject.github,
        label: t('projects.source_code'),
        icon: <Github size={16} aria-hidden="true" />,
        analytics: 'github_repo',
      },
      expandedProject.live && {
        href: expandedProject.live,
        label: t('projects.live_site'),
        icon: <ExternalLink size={16} aria-hidden="true" />,
        analytics: 'live_demo',
      },
      expandedProject.figma && {
        href: expandedProject.figma,
        label: t('projects.design'),
        icon: <Figma size={16} aria-hidden="true" />,
        analytics: 'figma_design',
      },
      expandedProject.prototype && {
        href: expandedProject.prototype,
        label: t('projects.prototype'),
        icon: <Play size={16} aria-hidden="true" />,
        analytics: 'figma_prototype',
      },
    ].filter(Boolean);

    return (
      <motion.div
        key={`expanded-${expandedProject.id}`}
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
        className="w-full"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isIndonesian
              ? 'Gunakan panah kiri/kanan untuk berpindah proyek atau Esc untuk kembali ke deck.'
              : 'Use arrow keys to browse featured projects or Esc to return to the deck.'}
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepDeck(-1)}
              aria-label={isIndonesian ? 'Proyek sebelumnya' : 'Previous project'}
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
              className="flex size-9 items-center justify-center rounded-full border text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span className="px-2 font-mono text-xs font-semibold text-[var(--text-muted)]">
              {indexLabel} / {totalLabel}
            </span>
            <button
              type="button"
              onClick={() => stepDeck(1)}
              aria-label={isIndonesian ? 'Proyek berikutnya' : 'Next project'}
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
              className="flex size-9 items-center justify-center rounded-full border text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setExpandedId(null)}
              aria-label={isIndonesian ? 'Tutup pratinjau' : 'Close preview'}
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
              className="ml-1 flex size-9 items-center justify-center rounded-full border text-[var(--text-primary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[315px_minmax(0,1fr)] xl:grid-cols-[335px_minmax(0,1fr)]">
          <div className="flex justify-center lg:justify-start">
            <DeckPosterCard
              project={expandedProject}
              index={expandedIndex}
              total={total}
              language={language}
              t={t}
              getLocalized={getLocalized}
              getProjectDomain={getProjectDomain}
              isCenter
              isExpanded
              reducedMotion={shouldReduceMotion}
            />
          </div>

          <motion.div
            key={`panel-${expandedProject.id}`}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 space-y-5"
          >
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-neural)]">
                {indexLabel} · {t(`projects.filter.${domain}`)}
                {expandedProject.year ? ` · ${expandedProject.year}` : ''}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold leading-tight text-[var(--text-primary)] sm:text-3xl">
                {title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {shortDesc}
              </p>
            </div>

            {(role || result) && (
              <dl
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
                className="grid grid-cols-1 gap-4 rounded-xl border p-4 sm:grid-cols-2"
              >
                {role && (
                  <div className="min-w-0">
                    <dt className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                      <Users size={13} aria-hidden="true" />
                      <span>{t('projectDetail.impact.role')}</span>
                    </dt>
                    <dd className="text-sm font-semibold text-[var(--text-primary)]">{role}</dd>
                  </div>
                )}
                {result && (
                  <div className="min-w-0">
                    <dt className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                      <BarChart3 size={13} aria-hidden="true" />
                      <span>{t('projectDetail.impact.result')}</span>
                    </dt>
                    <dd className="text-sm font-semibold text-[var(--accent-live)]">{result}</dd>
                  </div>
                )}
              </dl>
            )}

            {techList.length > 0 && (
              <div>
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                  {t('projectDetail.tech_used')}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {techList.map((tech) => (
                    <li
                      key={tech?.name || String(tech)}
                      style={{ backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)' }}
                      className="flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      <TechnologyLabel technology={tech} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {featureList.length > 0 && (
              <div>
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                  {t('projectDetail.features')}
                </p>
                <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                  {featureList.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-neural)]" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-4">
              <Link
                to={projectPath(expandedProject)}
                onClick={() => trackProjectView(expandedProject.id, title)}
                style={{ backgroundColor: 'var(--accent-neural)' }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:text-[#05070B]"
              >
                <span>{t('projects.case_study')}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>

              {externalLinks.map(({ href, label, icon, analytics }) => (
                <a
                  key={analytics}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackExternalLink(analytics, href)}
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
                >
                  {icon}
                  <span>{label}</span>
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    );
  };

  return (
    <LayoutGroup id="featured-projects-deck">
      <div
        ref={stageRef}
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        className="relative overflow-hidden rounded-3xl border px-4 py-6 shadow-sm sm:px-7 sm:py-8"
      >
        <AnimatePresence mode="wait" initial={false}>
          {expandedProject ? (
            renderExpandedDetail()
          ) : (
            <motion.div
              key="deck-stage"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {isIndonesian
                    ? 'Geser atau klik kartu untuk memutar · Klik kartu tengah untuk melihat detail'
                    : 'Drag or click side cards to spin · Click the center card to inspect'}
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepDeck(-1)}
                    aria-label={isIndonesian ? 'Proyek sebelumnya' : 'Previous project'}
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
                    className="flex size-9 items-center justify-center rounded-full border text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  <span className="px-2 font-mono text-xs font-semibold text-[var(--text-muted)]">
                    {String(safeActiveIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepDeck(1)}
                    aria-label={isIndonesian ? 'Proyek berikutnya' : 'Next project'}
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
                    className="flex size-9 items-center justify-center rounded-full border text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                  {activeProject && (
                    <button
                      type="button"
                      onClick={() => setExpandedId(activeProject.id)}
                      aria-label={isIndonesian ? 'Buka detail proyek aktif' : 'Inspect active project'}
                      title={isIndonesian ? 'Buka detail' : 'Inspect project'}
                      style={{ borderColor: 'var(--border-active)', backgroundColor: 'var(--glow-neural)' }}
                      className="ml-1 flex size-9 items-center justify-center rounded-full border text-[var(--accent-neural)] transition-colors hover:bg-[var(--accent-neural)] hover:text-white dark:hover:text-[#05070B]"
                    >
                      <Maximize2 size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
                onPointerLeave={finishDrag}
                className={`relative mx-auto flex h-[438px] w-full items-center justify-center overflow-hidden select-none sm:h-[468px] ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                style={{ touchAction: 'pan-y' }}
              >
                {projects.map((project, index) => {
                  const offset = getCircularOffset(index, safeActiveIndex, total);
                  const absOffset = Math.abs(offset);
                  const isCenter = offset === 0;
                  const isVisible = absOffset <= 2;

                  const baseX = offset * spread * (absOffset === 2 ? 0.94 : 1);
                  const x = baseX + (isDragging ? dragDeltaX * 0.65 : 0);
                  const y = absOffset === 0 ? -8 : absOffset === 1 ? 26 : 78;
                  const rotate = offset * (absOffset === 2 ? 14 : 8.5) + (isDragging ? dragDeltaX * 0.025 : 0);
                  const scale = absOffset === 0 ? 1 : absOffset === 1 ? 0.9 : 0.8;
                  const opacity = absOffset === 0 ? 1 : absOffset === 1 ? 0.86 : absOffset === 2 ? 0.38 : 0;
                  const zIndex = 30 - absOffset * 10;

                  return (
                    <motion.div
                      key={project.id}
                      animate={{
                        x,
                        y,
                        rotate,
                        scale,
                        opacity,
                      }}
                      transition={
                        shouldReduceMotion || isDragging
                          ? { duration: 0.08 }
                          : { type: 'spring', stiffness: 250, damping: 26, mass: 0.9 }
                      }
                      style={{
                        zIndex,
                        pointerEvents: isVisible ? 'auto' : 'none',
                      }}
                      className="absolute will-change-transform"
                    >
                      <DeckPosterCard
                        project={project}
                        index={index}
                        total={total}
                        language={language}
                        t={t}
                        getLocalized={getLocalized}
                        getProjectDomain={getProjectDomain}
                        isCenter={isCenter}
                        reducedMotion={shouldReduceMotion}
                        onSelect={() => handleCardSelect(index, project)}
                      />
                    </motion.div>
                  );
                })}
              </div>

              {activeProject && (
                <div className="mt-2 flex flex-col items-center justify-center gap-3 text-center">
                  <div className="flex items-center gap-1.5" role="tablist" aria-label={t('projects.featured_title')}>
                    {projects.map((project, index) => {
                      const active = index === safeActiveIndex;
                      return (
                        <button
                          key={project.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={getLocalized(project.title, language)}
                          onClick={() => setActiveIndex(index)}
                          className={`h-2 rounded-full transition-all ${
                            active
                              ? 'w-7 bg-[var(--accent-neural)]'
                              : 'w-2 bg-[var(--border-subtle)] hover:bg-[var(--text-muted)]'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(activeProject.id)}
                      style={{ borderColor: 'var(--border-active)', backgroundColor: 'var(--glow-neural)' }}
                      className="inline-flex min-h-10 items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold text-[var(--accent-neural)] transition-colors hover:bg-[var(--accent-neural)] hover:text-white dark:hover:text-[#05070B]"
                    >
                      <span>{isIndonesian ? 'Lihat Pratinjau Cepat' : 'Quick Preview'}</span>
                      <Maximize2 size={13} aria-hidden="true" />
                    </button>
                    <Link
                      to={projectPath(activeProject)}
                      onClick={() => trackProjectView(activeProject.id, getLocalized(activeProject.title, language))}
                      className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-neural)]"
                    >
                      <span>{t('projects.case_study')}</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
