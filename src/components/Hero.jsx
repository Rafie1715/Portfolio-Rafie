import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { ArrowRight, FileText, Mail, MapPin, Pause, Play } from 'lucide-react';
import { trackCTAClick, trackExternalLink } from '../utils/analytics';

import HeroLightBackground from './HeroLightBackground';
import TypewriterLine from './TypewriterLine';

const Hero = ({ onOpenPitch }) => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef(null);
  const [completedGreetingLanguage, setCompletedGreetingLanguage] = useState(null);
  const language = i18n.resolvedLanguage;
  const isIndonesian = language?.startsWith('id');
  const handleGreetingComplete = useCallback(() => setCompletedGreetingLanguage(language), [language]);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState === 'visible',
  );
  const [bgMode, setBgMode] = useState('wave');
  const [typingPaused, setTypingPaused] = useState(false);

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
      transition: { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  };

  const itemVariants = shouldReduceMotion ? {
    hidden: { opacity: 1 },
    visible: { opacity: 1 },
  } : {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const nameVariants = shouldReduceMotion ? {
    hidden: { opacity: 1 },
    visible: { opacity: 1 },
  } : {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const groupVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.06 },
    },
  };

  const quickCredentials = isIndonesian
    ? [
        'S1 Informatika · IPK 3,89/4,00',
        'Alumni IT Trainee AdIns & Bangkit',
        'Android, React & ML Terapan',
      ]
    : [
        'Informatics Graduate · GPA 3.89/4.00',
        'Ex-IT Trainee AdIns & Bangkit Cohort',
        'Android, React & Applied ML',
      ];

  return (
    <section
      ref={heroRef}
      id="home"
      data-motion-active={isHeroVisible && isDocumentVisible && !shouldReduceMotion}
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
      className="relative flex flex-col items-center justify-center overflow-hidden px-4 pb-12 pt-32 transition-colors duration-300 sm:px-6 sm:pb-16 sm:pt-40 lg:px-8"
    >
      <HeroLightBackground active={isHeroVisible && isDocumentVisible} mode={bgMode} />

      <motion.div
        className="z-20 mx-auto flex h-full w-full max-w-6xl flex-col items-center justify-center text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          variants={itemVariants}
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
        >
          <span className="size-2 rounded-full bg-[var(--accent-live)]" aria-hidden="true" />
          <span className="font-semibold text-[var(--text-primary)]">{t('hero.quick_facts.availability')}</span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
          <MapPin size={13} className="text-[var(--accent-neural)]" aria-hidden="true" />
          <span>{t('hero.quick_facts.location')}</span>
        </motion.div>

        <motion.div variants={itemVariants} className="mb-2 flex w-full justify-center">
          <TypewriterLine
            key={language}
            phrases={[t('hero.greeting')]}
            active={isHeroVisible && isDocumentVisible}
            once
            onComplete={handleGreetingComplete}
          />
        </motion.div>

        <motion.h1
          variants={groupVariants}
          aria-label="Rafie Rojagat Bachri"
          className="hero-name mb-4 px-2 font-display text-[40px] font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl md:text-6xl lg:text-[64px]"
        >
          <span aria-hidden="true" className="block sm:inline">
            <motion.span variants={nameVariants} className="hero-name-word">Rafie</motion.span>
          </span>{' '}
          <span aria-hidden="true" className="block whitespace-nowrap sm:inline">
            <motion.span variants={nameVariants} className="hero-name-word">Rojagat</motion.span>{' '}
            <motion.span variants={nameVariants} className="hero-name-word">Bachri</motion.span>
          </span>
        </motion.h1>

        <motion.p variants={itemVariants} className="max-w-3xl px-2 font-display text-base font-medium leading-relaxed text-[var(--text-secondary)] sm:text-xl">
          {t('hero.role')}
        </motion.p>

        <motion.div variants={itemVariants} className="mt-2.5 flex w-full justify-center">
          <TypewriterLine
            key={language}
            phrases={t('hero.build_phrases', { returnObjects: true })}
            staticText={t('hero.build_summary')}
            active={isHeroVisible && isDocumentVisible && completedGreetingLanguage === language}
            paused={typingPaused}
            summary
          />
        </motion.div>

        <motion.ul
          variants={itemVariants}
          aria-label={isIndonesian ? 'Ringkasan kredensial' : 'Quick credentials'}
          className="mt-5 flex max-w-3xl flex-wrap items-center justify-center gap-2 px-2"
        >
          {quickCredentials.map((fact) => (
            <li
              key={fact}
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
              className="rounded-full border px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
            >
              {fact}
            </li>
          ))}
        </motion.ul>

        <motion.div variants={groupVariants} className="mt-7 flex w-full flex-col items-center justify-center gap-3 px-4 sm:flex-row sm:flex-wrap sm:gap-3 sm:px-0">
          <motion.div variants={itemVariants} className="w-full sm:w-auto">
            <Link
              to="/projects"
              onClick={() => trackCTAClick('view_projects')}
              style={{
                backgroundColor: 'var(--accent-neural)',
              }}
              className="group flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-7 py-3 text-center text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98] hover:-translate-y-0.5 hover:opacity-95 dark:text-[#05070B] sm:w-auto sm:px-7"
            >
              <span>{t('hero.view_projects')}</span>
              <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </motion.div>

          {onOpenPitch && (
            <motion.div variants={itemVariants} className="w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  trackCTAClick('recruiter_summary_hero');
                  onOpenPitch();
                }}
                aria-haspopup="dialog"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-active)',
                }}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border px-6 py-3 text-center text-sm font-semibold text-[var(--text-primary)] transition-all duration-200 active:scale-[0.98] hover:-translate-y-0.5 hover:text-[var(--accent-neural)] sm:w-auto"
              >
                <FileText size={16} className="text-[var(--accent-neural)]" aria-hidden="true" />
                <span>{t('home.recruiter_pitch.trigger_button')}</span>
              </button>
            </motion.div>
          )}

          <motion.div variants={itemVariants} className="w-full sm:w-auto">
            <Link
              to="/contact?topic=cv"
              onClick={() => trackCTAClick('request_cv')}
              style={{
                backgroundColor: 'var(--bg-recessed)',
                borderColor: 'var(--border-subtle)',
              }}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border px-6 py-3 text-center text-sm font-semibold text-[var(--text-secondary)] transition-all duration-200 active:scale-[0.98] hover:border-[var(--border-active)] hover:text-[var(--text-primary)] sm:w-auto"
            >
              <Mail size={15} aria-hidden="true" />
              <span>{t('hero.request_cv')}</span>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div variants={itemVariants} className="mt-6 flex gap-2.5 text-lg text-[var(--text-muted)]">
          {[
            { href: 'https://github.com/Rafie1715', label: 'GitHub', key: 'github', icon: <FaGithub aria-hidden="true" /> },
            { href: 'https://linkedin.com/in/rafie-rojagat', label: 'LinkedIn', key: 'linkedin', icon: <FaLinkedin aria-hidden="true" /> },
            { href: 'https://instagram.com/rafie_rb', label: 'Instagram', key: 'instagram', icon: <FaInstagram aria-hidden="true" /> },
          ].map(({ href, label, key, icon }) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noreferrer"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
              className="inline-flex size-10 items-center justify-center rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
              aria-label={label}
              onClick={(event) => trackExternalLink(key, event.currentTarget.href)}
            >
              {icon}
            </a>
          ))}
        </motion.div>
      </motion.div>

      <div className="z-20 mt-6 flex w-full max-w-6xl justify-end sm:pointer-events-none sm:absolute sm:bottom-4 sm:right-6 sm:mt-0 sm:w-auto">
        <div
          role="group"
          aria-label={t('hero.bg_toggle_label')}
          style={{
            backgroundColor: 'var(--bg-glass)',
            borderColor: 'var(--border-subtle)',
          }}
          className="pointer-events-auto inline-flex items-center rounded-full border p-0.5 opacity-80 backdrop-blur-md transition-opacity hover:opacity-100"
        >
          {[
            { id: 'wave', label: isIndonesian ? 'Jaringan' : 'Network' },
            { id: 'contour', label: t('hero.bg_contour') },
          ].map((option) => {
            const isSelected = bgMode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setBgMode(option.id)}
                aria-pressed={isSelected}
                className={`relative rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  isSelected
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : 'hero-bg-pill'}
                    transition={{ type: 'spring', stiffness: 280, damping: 28, mass: 0.8 }}
                    aria-hidden="true"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                    }}
                    className="absolute inset-0 rounded-full border shadow-sm"
                  />
                )}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
          {!shouldReduceMotion && (
            <>
              <span
                aria-hidden="true"
                style={{ backgroundColor: 'var(--border-subtle)' }}
                className="mx-1 h-3.5 w-px"
              />
              <button
                type="button"
                onClick={() => setTypingPaused((value) => !value)}
                aria-pressed={typingPaused}
                aria-label={t(typingPaused ? 'common.motion_resume' : 'common.motion_pause')}
                title={t(typingPaused ? 'common.motion_resume' : 'common.motion_pause')}
                className="inline-flex size-6 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              >
                {typingPaused ? <Play size={10} aria-hidden="true" /> : <Pause size={10} aria-hidden="true" />}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
