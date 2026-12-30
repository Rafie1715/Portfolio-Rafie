import { BriefcaseBusiness, GraduationCap, ArrowUpRight, MapPin, FileText } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import DeveloperIDPreview from './DeveloperIDPreview';
import { experiences } from '../data/experience';

const FEATURED_EXPERIENCE_IDS = [5, 1, 4];

const HomeAboutSnapshot = ({ onOpenPitch }) => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const language = i18n.resolvedLanguage?.startsWith('id') ? 'id' : 'en';
  const revealFromRight = shouldReduceMotion ? undefined : { opacity: 0, y: 16 };

  const localize = (value) => {
    if (!value) return '';
    if (typeof value === 'object' && !Array.isArray(value)) {
      return value[language] || value.en || '';
    }
    return String(value);
  };

  const featuredExperiences = FEATURED_EXPERIENCE_IDS
    .map((id) => experiences.find((item) => item.id === id))
    .filter(Boolean);

  return (
    <section
      style={{
        backgroundColor: 'var(--bg-recessed)',
        borderColor: 'var(--border-subtle)',
      }}
      className="border-y py-14 md:py-20"
      aria-labelledby="home-about-title"
    >
      <div className="container mx-auto grid min-w-0 max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 text-center sm:px-6 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-12 lg:px-8 lg:text-left">
        <DeveloperIDPreview />
        <motion.div
          className="min-w-0"
          initial={revealFromRight}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, delay: shouldReduceMotion ? 0 : 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">
            {t('home.about_snapshot.eyebrow')}
          </p>
          <h2
            id="home-about-title"
            className="mx-auto mt-2.5 max-w-3xl font-display text-3xl font-semibold leading-tight text-[var(--text-primary)] md:text-4xl"
          >
            {t('home.about_snapshot.title')}
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-base leading-7 text-[var(--text-secondary)] md:text-lg md:leading-8">
            {t('home.about_snapshot.summary')}
          </p>

          <div className="mt-4 flex flex-col items-center gap-2 text-sm text-[var(--text-secondary)] lg:items-start">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 flex-none text-[var(--accent-neural)]" aria-hidden="true" />
              <span>{t('about.location')}</span>
            </p>
            <p className="flex items-start gap-2 leading-6">
              <GraduationCap className="mt-1 h-4 w-4 flex-none text-[var(--accent-live)]" aria-hidden="true" />
              <span>{t('home.about_snapshot.education')}</span>
            </p>
          </div>

          {featuredExperiences.length > 0 && (
            <div
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              className="mt-6 rounded-2xl border p-4 text-left"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  <BriefcaseBusiness className="h-3.5 w-3.5 text-[var(--accent-neural)]" aria-hidden="true" />
                  <span>{language === 'id' ? 'Pengalaman & Program Terbaru' : 'Recent Experience & Programs'}</span>
                </p>
                <Link
                  to="/about#experience"
                  className="text-xs font-semibold text-[var(--accent-neural)] hover:underline"
                >
                  {language === 'id' ? 'Semua pengalaman' : 'All experience'}
                </Link>
              </div>
              <ul className="divide-y divide-[var(--border-subtle)]">
                {featuredExperiences.map((item) => (
                  <li key={item.id} className="flex flex-col gap-0.5 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {localize(item.title)}
                      </p>
                      <p className="truncate text-xs text-[var(--text-secondary)]">
                        {item.org}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
                      {localize(item.date)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link
              to="/about"
              style={{ backgroundColor: 'var(--accent-neural)' }}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:text-[#05070B]"
            >
              {t('home.about_snapshot.cta')}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {onOpenPitch && (
              <button
                type="button"
                onClick={onOpenPitch}
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
                aria-haspopup="dialog"
              >
                <FileText className="size-4 text-[var(--accent-neural)]" aria-hidden="true" />
                {t('home.recruiter_pitch.trigger_button')}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HomeAboutSnapshot;
