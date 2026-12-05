import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { BriefcaseBusiness, FileText } from 'lucide-react';
import { trackCTAClick, trackExternalLink } from '../utils/analytics';

import HeroLightBackground from './HeroLightBackground';
import TypewriterLine from './TypewriterLine';

const supportsWebGL = () => {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch { return false; }
};

const Hero = () => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef(null);
  const [completedGreetingLanguage, setCompletedGreetingLanguage] = useState(null);
  const language = i18n.resolvedLanguage;
  const handleGreetingComplete = useCallback(() => setCompletedGreetingLanguage(language), [language]);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState === 'visible',
  );
  const [canUse3D] = useState(() => typeof window !== 'undefined' && supportsWebGL());
  const [bgMode, setBgMode] = useState(() => {
    if (typeof window === 'undefined' || !canUse3D) return 'contour';
    return window.matchMedia('(min-width: 768px)').matches ? 'wave' : 'contour';
  });

  useEffect(() => {
    const element = heroRef.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsHeroVisible(entry.isIntersecting),
      { threshold: 0.08 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsDocumentVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);



  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.08 },
    },
  };

  const itemVariants = shouldReduceMotion ? {
    hidden: { opacity: 1 },
    visible: { opacity: 1 },
  } : {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: 'easeOut' },
    },
  };

  const nameVariants = shouldReduceMotion ? {
    hidden: { opacity: 1 },
    visible: { opacity: 1 },
  } : {
    hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const groupVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.07 },
    },
  };

  return (
    <section
      ref={heroRef}
      id="home"
      data-motion-active={isHeroVisible && isDocumentVisible && !shouldReduceMotion}
      className="relative flex flex-col items-center justify-center bg-light dark:bg-dark text-dark dark:text-white px-4 sm:px-6 lg:px-8 pt-32 pb-8 sm:pt-40 sm:pb-10 overflow-hidden transition-colors duration-300"
    >
      <HeroLightBackground active={isHeroVisible && isDocumentVisible} mode={bgMode} />

      <motion.div
        className="z-20 text-center max-w-6xl mx-auto flex flex-col items-center justify-center h-full w-full"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="mb-3 flex w-full justify-center">
          <TypewriterLine
            key={language}
            phrases={[t('hero.greeting')]}
            active={isHeroVisible && isDocumentVisible}
            once
            onComplete={handleGreetingComplete}
          />
        </motion.div>

        <motion.h1 variants={groupVariants} aria-label="Rafie Rojagat Bachri"
          className="hero-name mb-3 px-2 text-4xl sm:text-5xl md:text-6xl lg:text-[5rem] font-black tracking-tight">
          <span aria-hidden="true" className="block sm:inline">
            <motion.span variants={nameVariants} className="hero-name-word">Rafie</motion.span>
          </span>{' '}
          <span aria-hidden="true" className="block whitespace-nowrap sm:inline">
            <motion.span variants={nameVariants} className="hero-name-word">Rojagat</motion.span>{' '}
            <motion.span variants={nameVariants} className="hero-name-word">Bachri</motion.span>
          </span>
        </motion.h1>

        <motion.p variants={itemVariants} className="max-w-3xl px-2 text-base font-semibold leading-relaxed text-slate-700 dark:text-slate-200 sm:text-xl">{t('hero.role')}</motion.p>
        <motion.div variants={itemVariants} className="mt-3 flex w-full justify-center">
          <TypewriterLine
            key={language}
            phrases={t('hero.build_phrases', { returnObjects: true })}
            staticText={t('hero.build_summary')}
            active={isHeroVisible && isDocumentVisible && completedGreetingLanguage === language}
            summary
          />
        </motion.div>

        <motion.p
          variants={itemVariants}
          className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500 dark:text-slate-400"
        >
          <span>{t('hero.quick_facts.location')}</span>
          <span aria-hidden="true" className="text-stone-300 dark:text-slate-700">/</span>
          <span>IT Trainee @ AdIns</span>
        </motion.p>

        <motion.div variants={groupVariants} className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-3.5 w-full px-4 sm:px-0">
          <motion.div variants={itemVariants} className="w-full sm:w-auto">
            <Link
              to="/projects"
              onClick={() => trackCTAClick('view_projects')}
              className="group w-full sm:w-auto px-7 py-3 sm:px-8 sm:py-3.5 bg-stone-950 text-white dark:bg-white dark:text-stone-950 rounded-xl font-bold text-sm sm:text-base transition-all duration-200 active:scale-[0.98] hover:bg-primary dark:hover:bg-primary dark:hover:text-white text-center min-h-[44px] flex items-center justify-center gap-2"
            >
              <BriefcaseBusiness size={17} aria-hidden="true" />
              <span>{t('hero.view_projects')}</span>
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="w-full sm:w-auto">
            <Link
              to="/contact?topic=cv"
              onClick={() => trackCTAClick('request_cv')}
              className="w-full sm:w-auto px-7 py-3 sm:px-8 sm:py-3.5 border border-stone-300 dark:border-white/15 text-stone-900 dark:text-slate-100 rounded-xl font-bold text-sm sm:text-base hover:border-stone-950 dark:hover:border-white/40 hover:bg-stone-100/80 dark:hover:bg-white/5 transition-all duration-200 active:scale-[0.98] bg-white/80 dark:bg-darkLight/70 backdrop-blur-sm text-center min-h-[44px] flex items-center justify-center gap-2"
            >
              <FileText size={17} aria-hidden="true" />
              <span>{t('hero.request_cv')}</span>
            </Link>
          </motion.div>
        </motion.div>



        <motion.div variants={itemVariants} className="mt-5 flex gap-3 text-lg text-slate-500 dark:text-slate-400">
          <a href="https://github.com/Rafie1715" target="_blank" rel="noreferrer" className="inline-flex size-11 items-center justify-center p-2 hover:text-dark dark:hover:text-white hover:-translate-y-1 transition-all rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800/50" aria-label="GitHub" onClick={event => trackExternalLink('github', event.currentTarget.href)}>
            <FaGithub />
          </a>
          <a href="https://linkedin.com/in/rafie-rojagat" target="_blank" rel="noreferrer" className="inline-flex size-11 items-center justify-center p-2 hover:text-blue-600 hover:-translate-y-1 transition-all rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800/50" aria-label="LinkedIn" onClick={event => trackExternalLink('linkedin', event.currentTarget.href)}>
            <FaLinkedin />
          </a>
          <a href="https://instagram.com/rafie_rb" target="_blank" rel="noreferrer" className="inline-flex size-11 items-center justify-center p-2 hover:text-pink-500 hover:-translate-y-1 transition-all rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800/50" aria-label="Instagram" onClick={event => trackExternalLink('instagram', event.currentTarget.href)}>
            <FaInstagram />
          </a>
        </motion.div>

        {canUse3D && (
          <motion.div variants={itemVariants} className="mt-6 flex flex-col items-center">
            <div
              role="group"
              aria-label={t('hero.bg_toggle_label')}
              className="inline-flex items-center rounded-full border border-slate-200/90 bg-slate-100/90 p-1 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80"
            >
              {[
                { id: 'wave', label: t('hero.bg_wave') },
                { id: 'contour', label: t('hero.bg_contour') },
              ].map((option) => {
                const isSelected = bgMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setBgMode(option.id)}
                    aria-pressed={isSelected}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'text-primary dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={shouldReduceMotion ? undefined : 'hero-bg-pill'}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-slate-800"
                      />
                    )}
                    <span className="relative z-10">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

      </motion.div>
    </section>
  );
};

export default Hero;
