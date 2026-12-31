import { projectPath } from '../utils/projectRoutes';
import Icon from '../components/Icon';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import Hero from '../components/Hero';
import HomeAboutSnapshot from '../components/HomeAboutSnapshot';
import RecruiterPitchModal from '../components/RecruiterPitchModal';
import { useProjects } from '../hooks/useProjects';
import ProjectCatalogStatus from '../components/ProjectCatalogStatus';
import LivingTechStack from '../components/LivingTechStack';
import { blogs } from '../data/blogs';
import { FEATURED_PROJECT_IDS, projectHighlights } from '../data/projectHighlights';
import BlogCard from '../components/BlogCard';
import SpotlightCard from '../components/SpotlightCard';
import SEO from '../components/SEO';
import { useTranslation } from 'react-i18next';
import PageTransition from '../components/PageTransition';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, FileText } from 'lucide-react';
import { trackProjectView } from '../utils/analytics';

const HomePersonalPanel = lazy(() => import('../components/HomePersonalPanel'));

const DeferredPersonalPanel = () => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [desktop, setDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches);
  const enabled = desktop || expanded;
  const targetRef = useRef(null);
  const [shouldRender, setShouldRender] = useState(
    () => typeof window === 'undefined' || !('IntersectionObserver' in window),
  );

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const update = (event) => setDesktop(event.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const target = targetRef.current;
    if (!target || shouldRender || !enabled) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [shouldRender, enabled]);

  return (
    <div
      ref={targetRef}
      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
      className="border-y md:min-h-[520px]"
    >
      <div
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        className="mx-4 my-8 rounded-2xl border p-5 md:hidden"
      >
        <p className="font-semibold text-[var(--text-primary)]">{t('common.personal_more')}</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          <Link to="/afk" className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent-neural)]">
            {t('hero.afk_cta.link')}
          </Link>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="home-personal-content"
            onClick={() => setExpanded((value) => !value)}
            className="min-h-11 text-sm font-medium text-[var(--text-secondary)]"
          >
            {t(expanded ? 'common.personal_collapse' : 'common.personal_expand')}
          </button>
        </div>
      </div>
      <div id="home-personal-content" hidden={!enabled}>
        {shouldRender && enabled && (
          <Suspense fallback={<div className="container mx-auto min-h-[520px] px-4 py-14 md:py-20" aria-hidden="true" />}>
            <HomePersonalPanel />
          </Suspense>
        )}
      </div>
    </div>
  );
};

const VALID_LENSES = new Set(['android', 'frontend', 'ai']);

const HomePage = () => {
  const { t, i18n } = useTranslation();
  const { projects, loading, error, retry } = useProjects();
  const [searchParams] = useSearchParams();
  const currentLang = i18n.language || 'en';
  const shouldReduceMotion = useReducedMotion();
  const [showPitchModal, setShowPitchModal] = useState(() => {
    return searchParams.get('pitch') === 'true' || searchParams.get('mode') === 'pitch';
  });

  useEffect(() => {
    const handleOpenPitch = () => setShowPitchModal(true);
    window.addEventListener('open-recruiter-pitch', handleOpenPitch);
    return () => window.removeEventListener('open-recruiter-pitch', handleOpenPitch);
  }, []);

  const requestedLens = searchParams.get('focus');
  const recruiterLens = VALID_LENSES.has(requestedLens) ? requestedLens : 'overview';
  const lensKey = 'home.recruiter_lens.modes.overview';

  const featuredProjects = FEATURED_PROJECT_IDS
    .map((projectId) => projects.find((project) => project.id === projectId))
    .filter(Boolean);
  const featuredBlogs = blogs.slice(0, 2);

  const getData = (data) => {
    if (!data) return '';
    if (typeof data === 'object' && !Array.isArray(data)) {
      return data[currentLang] || data.en || data.id || '';
    }
    return String(data);
  };

  const revealVariants = shouldReduceMotion ? {
    hidden: { opacity: 1 },
    visible: { opacity: 1 },
  } : {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
    },
  };

  if (VALID_LENSES.has(requestedLens) && !showPitchModal) {
    return <Navigate to={'/projects?' + searchParams.toString()} replace />;
  }

  return (
    <PageTransition>
      <main style={{ backgroundColor: 'var(--bg-canvas)' }} className="relative z-10 min-h-screen">
        <SEO
          title={t(`${lensKey}.seo_title`)}
          description={t(`${lensKey}.seo_desc`)}
          url="https://rafierb.me/"
          keywords="Rafie Rojagat Bachri, Software Engineer Portfolio, Android Developer, Front-End Developer, React, Kotlin, AI Developer, UPN Veteran Jakarta"
          type="website"
        />

        <Hero onOpenPitch={() => setShowPitchModal(true)} />
        <RecruiterPitchModal
          isOpen={showPitchModal}
          onClose={() => setShowPitchModal(false)}
          initialLens={recruiterLens}
          projects={projects}
          loading={loading}
          error={error}
          retry={retry}
        />

        <section
          id="selected-work"
          tabIndex={-1}
          className="container mx-auto max-w-[1240px] scroll-mt-24 px-4 pb-10 pt-10 focus:outline-none sm:px-6 sm:pb-14 sm:pt-14 lg:px-8"
          aria-live="polite"
        >
          <motion.div
            variants={revealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
          >
            <div className="max-w-2xl text-left">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">
                {t('projects.featured_eyebrow')}
              </p>
              <h2 className="mb-2.5 font-display text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
                {t(`${lensKey}.work_title`)}
              </h2>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                {t(`${lensKey}.work_summary`)}
              </p>
            </div>
            <Link
              to="/projects"
              className="group hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--accent-neural)] transition-colors hover:opacity-80 md:inline-flex"
            >
              <span>{t('home.view_all')}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </motion.div>

          <ProjectCatalogStatus loading={loading} error={error} retry={retry} />
          <div className="mb-6 grid grid-cols-1 gap-5 sm:mb-10 sm:gap-6 lg:grid-cols-12">
            {featuredProjects.map((project, index) => {
              const title = getData(project.title);
              const shortDesc = getData(project.shortDesc);
              const highlight = projectHighlights[project.id];
              const result = getData(project.impactDetails?.result) || getData(highlight?.result);
              const isLead = index === 0;
              const isWide = index === 2;
              const isContained = project.imageFit === 'contain';
              const wideTags = project.id === 'planetku'
                ? ['Kotlin', 'Firebase', 'Google Maps', 'TensorFlow Lite']
                : Array.isArray(project.techStack)
                  ? project.techStack.slice(0, 4).map((tech) => tech?.name || String(tech))
                  : [];
              const colSpanClass = isLead
                ? 'lg:col-span-7'
                : isWide
                  ? 'lg:col-span-12'
                  : 'lg:col-span-5';

              return (
                <motion.div
                  key={project.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.45,
                    delay: shouldReduceMotion ? 0 : index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`h-full ${colSpanClass}`}
                >
                  <SpotlightCard featured={isLead} className="group h-full p-0">
                    <div className={`flex h-full flex-col ${isWide ? 'lg:grid lg:grid-cols-[1.02fr_1fr]' : ''}`}>
                      <div
                        style={isContained ? undefined : { backgroundColor: 'var(--bg-recessed)' }}
                        className={`relative overflow-hidden ${
                          isContained ? 'bg-slate-900/95 p-3 sm:p-4' : ''
                        } ${
                          isWide
                            ? 'h-52 sm:h-60 lg:h-full lg:min-h-[248px] lg:max-h-[290px]'
                            : isLead
                              ? 'h-56 sm:h-64'
                              : 'h-52 sm:h-64'
                        }`}
                      >
                        <img
                          src={project.image}
                          style={{ objectFit: project.imageFit || 'cover' }}
                          alt={title}
                          loading="lazy"
                          decoding="async"
                          className={`h-full w-full transition-transform duration-500 ${
                            isContained
                              ? 'object-contain group-hover:scale-[1.02]'
                              : 'object-cover group-hover:scale-[1.03]'
                          }`}
                        />
                      </div>

                      <div className={`flex flex-grow flex-col ${isWide ? 'justify-center p-5 sm:p-6' : 'p-6'}`}>
                        <h3 className="mb-2 font-display text-xl font-semibold text-[var(--text-primary)] sm:text-[22px]">
                          {title}
                        </h3>

                        <p className={`${isWide ? 'mb-3.5' : 'mb-4 flex-grow'} text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3`}>
                          {shortDesc}
                        </p>

                        {isWide && wideTags.length > 0 && (
                          <ul
                            aria-label={t('projectDetail.tech_used')}
                            className="mb-4 flex flex-wrap gap-2"
                          >
                            {wideTags.map((tag) => (
                              <li
                                key={tag}
                                style={{ backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)' }}
                                className="rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                              >
                                {tag}
                              </li>
                            ))}
                          </ul>
                        )}

                        {result && (
                          <div
                            style={{ borderColor: 'var(--accent-live)', backgroundColor: 'var(--bg-recessed)' }}
                            className={`${isWide ? 'mb-4' : 'mb-5'} rounded-r-lg border-l-2 px-3 py-2`}
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-live)]">
                              {t('home.recruiter_lens.project_proof')}
                            </p>
                            <p className="mt-1 text-sm font-medium leading-5 text-[var(--text-primary)]">
                              {result}
                            </p>
                          </div>
                        )}

                        <Link
                          to={projectPath(project)}
                          onClick={() => trackProjectView(project.id, title)}
                          aria-label={`${title}: ${t('projects.view_details')}`}
                          className={`${isWide ? 'mt-0.5' : 'mt-auto'} inline-flex w-fit items-center gap-2 text-sm font-semibold text-[var(--accent-neural)] transition-colors hover:opacity-80`}
                        >
                          <span>{t('projects.view_details')}</span>
                          <Icon className="fas fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>

          <div className="text-center md:hidden">
            <Link
              to="/projects"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
              className="inline-block rounded-xl border px-8 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
            >
              {t('home.view_all')}
            </Link>
          </div>
        </section>

        <section className="container mx-auto max-w-[1240px] px-4 pb-16 pt-2 sm:px-6 sm:pb-20 lg:px-8">
          <LivingTechStack mode="overview" />
        </section>

        <HomeAboutSnapshot onOpenPitch={() => setShowPitchModal(true)} />

        <section className="py-14 sm:py-20">
          <div className="container mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">
                  {t('navbar.blog')}
                </p>
                <h2 className="font-display text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
                  {t('home.latest_blog')}
                </h2>
                <p className="mt-2.5 leading-relaxed text-[var(--text-secondary)]">
                  {t('home.blog_glimpse')}
                </p>
              </div>
              <Link
                to="/blog"
                className="group inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[var(--accent-neural)] transition-colors hover:opacity-80"
              >
                <span>{t('home.view_all_blogs')}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {featuredBlogs.map((blog, index) => (
                <motion.div
                  key={blog.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.45,
                    delay: shouldReduceMotion ? 0 : index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <BlogCard blog={blog} compact />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <DeferredPersonalPanel />

        <section className="container mx-auto max-w-[1240px] px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8">
          <motion.div
            variants={revealVariants}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            className="relative overflow-hidden rounded-2xl border px-6 py-10 sm:px-10 sm:py-14"
          >
            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">
                  {currentLang.startsWith('id') ? 'Kolaborasi & Kontak' : 'Get in Touch'}
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                  {t('common.connect')}
                </h2>
                <p className="mt-3 text-base leading-7 text-[var(--text-secondary)]">
                  {t('common.connect_desc')}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3.5">
                <Link
                  to="/contact"
                  style={{
                    backgroundColor: 'var(--accent-neural)',
                  }}
                  className="group inline-flex min-h-12 items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all active:scale-[0.98] hover:opacity-90 dark:text-[#05070B]"
                >
                  <span>{t('hero.contact_me')}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => setShowPitchModal(true)}
                  aria-haspopup="dialog"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-recessed)',
                  }}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-all active:scale-[0.98] hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
                >
                  <FileText className="h-4 w-4 text-[var(--accent-neural)]" aria-hidden="true" />
                  <span>{t('home.recruiter_pitch.trigger_button')}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </section>
      </main>
    </PageTransition>
  );
};

export default HomePage;
