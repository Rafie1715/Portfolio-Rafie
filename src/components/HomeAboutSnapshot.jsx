import { GraduationCap, ArrowUpRight, MapPin, FileText } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import DeveloperIDPreview from './DeveloperIDPreview';

const HomeAboutSnapshot = ({ onOpenPitch }) => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const revealFromRight = shouldReduceMotion ? undefined : { opacity: 0, y: 16 };

  return (
    <section
      style={{
        backgroundColor: 'var(--bg-recessed)',
        borderColor: 'var(--border-subtle)',
      }}
      className="border-y py-14 md:py-20"
      aria-labelledby="home-about-title"
    >
      <div className="container mx-auto grid min-w-0 max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 text-center sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12 lg:px-8 lg:text-left">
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

          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-[var(--text-secondary)] lg:justify-start">
            <MapPin className="h-4 w-4 flex-none text-[var(--accent-neural)]" aria-hidden="true" />
            {t('about.location')}
          </p>

          <p className="mt-2.5 flex items-start justify-center gap-2 text-sm leading-6 text-[var(--text-secondary)] lg:justify-start">
            <GraduationCap className="mt-1 h-4 w-4 flex-none text-[var(--accent-live)]" aria-hidden="true" />
            <span>{t('home.about_snapshot.education')}</span>
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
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
