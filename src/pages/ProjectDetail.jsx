import { createElement, useState, lazy, Suspense } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, ExternalLink, Mail } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';
import { findProjectByRoute, projectPath, projectSlug } from '../utils/projectRoutes';
import ProjectCatalogStatus from '../components/ProjectCatalogStatus';
import ProjectEvidence from '../components/ProjectEvidence';
import ProjectArchitecture from '../components/ProjectArchitecture';
import { caseStudyDetails } from '../data/caseStudyDetails';
import TechnologyLabel from '../components/TechnologyLabel';
import ModelEvaluation from '../components/ModelEvaluation';
import DecisionReplay from '../components/DecisionReplay';
import DeviceMockupPreview from '../components/DeviceMockupPreview';
import ImageDialog from '../components/ImageDialog';
import PageTransition from '../components/PageTransition';
import Loading from '../components/Loading';
import SEO from '../components/SEO';
import NotFound from './NotFound';
const LikeButton = lazy(() => import('../components/LikeButton'));

export default function ProjectDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { projects, loading, error, retry } = useProjects();
  const [selectedImage, setSelectedImage] = useState(null);
  const [showLikes, setShowLikes] = useState(false);
  const isIndonesian = i18n.resolvedLanguage?.startsWith('id');
  const project = findProjectByRoute(projects, id);
  if (loading) return <Loading />;
  if (error) return <main className="min-h-screen px-4 pt-28"><ProjectCatalogStatus error retry={retry} /></main>;
  if (!project) return <NotFound />;
  if (id !== projectSlug(project)) return <Navigate replace to={projectPath(project) + location.search + location.hash} />;

  const text = value => typeof value === 'string' ? value : value?.[i18n.resolvedLanguage] || value?.en || '';
  const title = text(project.title);
  const impact = project.impactDetails || {};
  const features = text(project.features);
  const replay = project.decisionReplay || {};
  const steps = [
    { key: 'problem', value: text(project.challenges) },
    { key: 'constraint', value: text(replay.constraint) },
    { key: 'options', value: text(replay.options) },
    { key: 'decision', value: text(replay.decision) || text(project.solution) },
    { key: 'tradeoff', value: text(replay.tradeoff) },
  ].filter(step => step.value);
  const facts = [
    [t('projectDetail.impact.role'), text(impact.role)],
    [t('projectDetail.impact.team'), text(impact.team)],
    [t(project.period ? 'common.project_period' : 'common.project_completed'), text(project.period) || project.year],
  ].filter(([, value]) => value);
  const links = [
    [project.github, t('projects.source_code'), Github],
    [project.live, t('projects.live_site'), ExternalLink],
    [project.figma, t('projects.design'), ArrowUpRight],
    [project.prototype, t('projects.prototype'), ArrowUpRight],
  ].filter(([href]) => href);
  const result = text(impact.result) || text(project.impact);
  const metricContext = text(project.evidence?.metricContext);
  const currentIndex = projects.findIndex((item) => item.id === project.id);
  const nextProject = projects.length > 1 && currentIndex >= 0
    ? projects[(currentIndex + 1) % projects.length]
    : null;
  const sectionTitle = 'mb-4 font-display text-2xl font-bold text-[var(--text-primary)]';
  const bodyText = 'leading-7 text-[var(--text-secondary)]';

  return <PageTransition>
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
      className="min-h-screen px-4 pb-20 pt-24"
    >
      <SEO title={`${title} | Rafie Rojagat Portfolio`} description={text(project.shortDesc)} url={`https://rafierb.me${projectPath(project)}`} image={project.image} type="article" published={project.createdAt} modified={project.updatedAt} />
      <div className="mx-auto max-w-4xl">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <Link to="/projects" className="inline-flex min-h-11 shrink-0 items-center gap-2 font-medium transition-colors hover:text-[var(--accent-neural)]"><ArrowLeft size={16} aria-hidden="true" />{t('navbar.projects')}</Link>
          <span aria-hidden="true">/</span><span className="min-w-0 truncate text-[var(--text-secondary)]" aria-current="page">{title}</span>
        </nav>
        <header className="mb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">{project.category} {t('projectDetail.category_label')}</p>
          <h1 className="max-w-3xl font-display text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl md:text-5xl">{title}</h1>
          <p className={`mt-4 max-w-3xl text-lg ${bodyText}`}>{text(project.shortDesc)}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {links.map(([href, label, icon]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                style={{ borderColor: 'var(--border-active)', backgroundColor: 'var(--glow-neural)' }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-[var(--accent-neural)] transition-colors hover:bg-[var(--accent-neural)] hover:text-white dark:hover:text-[#05070B]"
              >
                {createElement(icon, { size: 17, 'aria-hidden': true })}
                {label}
              </a>
            ))}
          </div>
        </header>
        {facts.length > 0 && <section aria-label={t('projectDetail.impact.eyebrow')} style={{ borderColor: 'var(--border-subtle)' }} className="mb-8 border-y py-5">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">{t('projectDetail.impact.eyebrow')}</h2>
          <dl className="grid gap-5 sm:grid-cols-3">{facts.map(([label, value]) => <div key={label}><dt className="text-sm text-[var(--text-muted)]">{label}</dt><dd className="mt-1 font-semibold text-[var(--text-primary)]">{value}</dd></div>)}</dl>
        </section>}
        <ProjectEvidence project={project} showResults={false} />
        <DeviceMockupPreview
          project={project}
          title={title}
          onSelectImage={setSelectedImage}
        />
        <section className="mb-8">
          <h2 className={sectionTitle}>{t('projectDetail.overview')}</h2>
          <p className={bodyText}>{text(project.fullDesc)}</p>
        </section>
        <ProjectArchitecture flows={project.architecture || caseStudyDetails[project.id]?.architecture} />
        <section className="mb-10">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">{t('projectDetail.tech_used')}</h2>
          <ul className="flex flex-wrap gap-2">
            {(project.techStack || []).map((tech, index) => (
              <li
                key={`${tech?.name || tech}-${index}`}
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                className="flex max-w-full items-center rounded-lg border px-3 py-2 text-sm text-[var(--text-secondary)]"
              >
                <TechnologyLabel technology={tech} />
              </li>
            ))}
          </ul>
        </section>
        {Array.isArray(features) && features.length > 0 && <section className="mb-10">
          <h2 className={sectionTitle}>{t('projectDetail.features')}</h2>
          <ul className="grid list-inside list-disc gap-3 text-[var(--text-secondary)] sm:grid-cols-2">{features.map(feature => <li key={feature} className="leading-7">{feature}</li>)}</ul>
        </section>}
        <DecisionReplay key={project.id} steps={steps} />
        {(result || metricContext) && <section className="mb-8">
          <h2 className={sectionTitle}>{t('common.project_results')}</h2>
          {result && <p className="font-semibold text-[var(--accent-live)]">{result}</p>}
          {metricContext && <p className={`mt-3 ${bodyText}`}>{metricContext}</p>}
        </section>}
        <ModelEvaluation evaluation={project.evaluation} />
        {project.lessonLearned && <section style={{ borderColor: 'var(--accent-neural)' }} className="my-10 border-l-2 pl-5">
          <h2 className={sectionTitle}>{t('projectDetail.learned')}</h2>
          <p className={bodyText}>{text(project.lessonLearned)}</p>
        </section>}
        {project.gallery?.length > 0 && <section className="my-12">
          <h2 className={sectionTitle}>{t('projectDetail.gallery')}</h2>
          <div className="grid gap-6 sm:grid-cols-2">{project.gallery.map((src, index) => {
            const caption = text(project.galleryCaptions?.[index]) || t('common.screenshot_caption', { title, number: index + 1 });
            return <figure key={src} style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }} className="overflow-hidden rounded-2xl border">
              <button type="button" onClick={() => setSelectedImage({ src, alt: caption })} aria-label={`${t('common.preview')}: ${caption}`} style={{ backgroundColor: 'var(--bg-recessed)' }} className="block w-full cursor-zoom-in p-2"><img src={src} alt={caption} loading="lazy" className="h-64 w-full object-contain" /></button>
              <figcaption className="p-4 text-sm leading-6 text-[var(--text-secondary)]">{caption}</figcaption>
            </figure>;
          })}</div>
        </section>}

        <section
          aria-label={isIndonesian ? 'Langkah selanjutnya' : 'Continue exploring'}
          style={{ borderColor: 'var(--border-subtle)' }}
          className="mt-12 space-y-5 border-t pt-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link to="/projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-neural)] hover:opacity-80">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{t('hero.view_projects')}</span>
            </Link>
            {showLikes ? (
              <Suspense fallback={null}><LikeButton projectId={project.id} /></Suspense>
            ) : (
              <button
                type="button"
                onClick={() => setShowLikes(true)}
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                className="min-h-11 rounded-xl border px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
              >
                {t('common.show_reactions')}
              </button>
            )}
          </div>

          <div className={`grid gap-4 ${nextProject ? 'sm:grid-cols-2' : ''}`}>
            {nextProject && (
              <Link
                to={projectPath(nextProject)}
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                className="group flex flex-col justify-between rounded-2xl border p-5 transition-colors hover:border-[var(--border-active)]"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    {isIndonesian ? 'Studi Kasus Berikutnya' : 'Next Case Study'}
                  </p>
                  <p className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-neural)]">
                    {text(nextProject.title)}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-neural)]">
                  <span>{t('projects.view_details')}</span>
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            )}

            <div
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              className="flex flex-col justify-between rounded-2xl border p-5"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">
                  {isIndonesian ? 'Diskusi & Peluang' : 'Open to Work'}
                </p>
                <p className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                  {isIndonesian
                    ? 'Tertarik dengan proyek atau peran serupa?'
                    : 'Interested in similar work or a role?'}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  to="/contact"
                  style={{ backgroundColor: 'var(--accent-neural)' }}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:text-[#05070B]"
                >
                  <Mail size={14} aria-hidden="true" />
                  <span>{t('about.contact')}</span>
                </Link>
                <Link
                  to="/contact?topic=cv"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
                >
                  <span>{t('hero.request_cv')}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
      <ImageDialog image={selectedImage} onClose={() => setSelectedImage(null)} />
    </motion.main>
  </PageTransition>;
}
