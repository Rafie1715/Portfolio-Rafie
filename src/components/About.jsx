import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  MapPin,
  Send,
} from 'lucide-react';

const TYPE_DELAY_MS = 52;
const DELETE_DELAY_MS = 28;
const HOLD_DELAY_MS = 2400;
const PAUSE_BEFORE_NEXT_MS = 260;

function HeadlineTypewriter({ phrases, reducedMotion }) {
  const [isVisible, setIsVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState === 'visible',
  );
  const [state, setState] = useState({
    phraseIndex: 0,
    charCount: 0,
    phase: 'typing',
  });

  useEffect(() => {
    const handleVisibility = () => {
      setIsVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const currentPhrase = phrases[state.phraseIndex] || '';
  const isMotionPaused =
    reducedMotion ||
    !isVisible ||
    (typeof document !== 'undefined' && document.documentElement.hasAttribute('data-motion-off'));

  useEffect(() => {
    if (isMotionPaused || !currentPhrase) return undefined;

    let delay = TYPE_DELAY_MS;
    if (state.phase === 'holding') delay = HOLD_DELAY_MS;
    else if (state.phase === 'deleting') delay = DELETE_DELAY_MS;
    else if (state.phase === 'next') delay = PAUSE_BEFORE_NEXT_MS;

    const timer = window.setTimeout(() => {
      setState((prev) => {
        const activePhrase = phrases[prev.phraseIndex] || '';
        if (prev.phase === 'typing') {
          if (prev.charCount < activePhrase.length) {
            return { ...prev, charCount: prev.charCount + 1 };
          }
          return { ...prev, phase: 'holding' };
        }
        if (prev.phase === 'holding') {
          return { ...prev, phase: 'deleting' };
        }
        if (prev.phase === 'deleting') {
          if (prev.charCount > 0) {
            return { ...prev, charCount: prev.charCount - 1 };
          }
          return { ...prev, phase: 'next' };
        }
        return {
          phraseIndex: (prev.phraseIndex + 1) % phrases.length,
          charCount: 0,
          phase: 'typing',
        };
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [currentPhrase, isMotionPaused, phrases, state.charCount, state.phase]);

  const displayedText = isMotionPaused
    ? phrases[0] || ''
    : currentPhrase.slice(0, state.charCount);

  return (
    <span aria-hidden="true" className="grid">
      {phrases.map((phrase) => (
        <span key={phrase} className="invisible col-start-1 row-start-1 select-none">
          {phrase}
        </span>
      ))}
      <span className="col-start-1 row-start-1 text-[var(--accent-neural)]">
        <span>{displayedText}</span>
        {!isMotionPaused && (
          <span
            data-running={state.phase === 'holding' ? 'true' : 'false'}
            className="typing-caret ml-1 inline-block h-[0.86em] w-[2.5px] translate-y-[0.08em] rounded-full bg-[var(--accent-neural)]"
          />
        )}
      </span>
    </span>
  );
}

const About = () => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const language = i18n.resolvedLanguage?.startsWith('id') ? 'id' : 'en';

  const headlinePrefix = language === 'id'
    ? 'Saya mengubah ide produk menjadi'
    : 'I turn product ideas into practical';
  const headlinePhrases = language === 'id'
    ? [
        'aplikasi Android yang praktis.',
        'pengalaman web yang responsif.',
        'produk terintegrasi AI.',
      ]
    : [
        'Android apps.',
        'web experiences.',
        'AI-integrated products.',
      ];

  return (
    <section
      id="about"
      aria-labelledby="about-intro-title"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
      className="relative scroll-mt-24 overflow-hidden py-10 md:py-14"
    >
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid gap-y-6 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:grid-rows-[auto_auto] lg:gap-x-12 lg:gap-y-5">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="min-w-0 lg:col-start-2 lg:row-start-1 lg:self-end"
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">
              {t('about.eyebrow')}
            </p>
            <h2
              id="about-intro-title"
              className="max-w-3xl font-display text-3xl font-bold leading-tight text-[var(--text-primary)] md:text-4xl"
            >
              <span className="sr-only">{t('about.headline')}</span>
              <span aria-hidden="true" className="block">{headlinePrefix}</span>
              <HeadlineTypewriter
                key={language}
                phrases={headlinePhrases}
                reducedMotion={shouldReduceMotion}
              />
            </h2>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative mx-auto w-full max-w-[240px] sm:max-w-[280px] lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:max-w-[360px] lg:self-center"
          >
            <div
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
              className="overflow-hidden rounded-2xl border p-1.5"
            >
              <img
                src="/images/profile.webp"
                alt="Rafie Rojagat Bachri"
                width="3015"
                height="3864"
                decoding="async"
                className="aspect-[4/5] w-full rounded-xl object-cover object-center"
              />
            </div>
            <span aria-hidden="true" className="absolute -bottom-0.5 left-6 h-1 w-14 rounded-full bg-[var(--accent-neural)]" />
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
            className="min-w-0 lg:col-start-2 lg:row-start-2 lg:self-start"
          >
            <p className="max-w-3xl text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
              {t('about.summary')}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)] md:text-base">
              {t('about.summary_secondary')}
            </p>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-2">
                <MapPin size={17} className="text-[var(--accent-neural)]" aria-hidden="true" />
                {t('about.location')}
              </span>
              <span className="inline-flex items-center gap-2">
                <BriefcaseBusiness size={17} className="text-[var(--accent-neural)]" aria-hidden="true" />
                {t('about.availability')}
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/projects"
                style={{ backgroundColor: 'var(--accent-neural)' }}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:text-[#05070B]"
              >
                <FolderKanban size={17} aria-hidden="true" />
                {t('about.view_projects')}
              </Link>
              <Link
                to="/contact?topic=cv"
                style={{ borderColor: 'var(--border-active)', backgroundColor: 'var(--bg-surface)' }}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold text-[var(--accent-neural)] transition-colors hover:bg-[var(--glow-neural)]"
              >
                <FileText size={17} aria-hidden="true" />
                {t('about.request_cv')}
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-neural)]"
              >
                <Send size={17} aria-hidden="true" />
                {t('about.contact')}
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default About;
