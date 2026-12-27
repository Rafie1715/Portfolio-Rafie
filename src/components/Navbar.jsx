import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Menu, X, Moon, Sun, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useTheme from '../hooks/useTheme';
import { normalizeLanguage } from '../utils/language';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const trigger = useRef(null);
  const nav = useRef(null);
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 26,
    mass: 0.8,
    restDelta: 0.001,
  });
  const lang = normalizeLanguage(i18n.resolvedLanguage || i18n.language);

  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 16);
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);

  useEffect(() => {
    const queryLanguage = new URLSearchParams(location.search).get('lang');
    if (queryLanguage === 'en' || queryLanguage === 'id') i18n.changeLanguage(queryLanguage);
  }, [location.search, i18n]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.type === 'keydown' && event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
      if (event.type === 'pointerdown' && !nav.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
    };
  }, [open]);

  const toggleLanguage = () => {
    const next = lang === 'en' ? 'id' : 'en';
    i18n.changeLanguage(next);
    const nextParams = new URLSearchParams(params);
    nextParams.set('lang', next);
    setParams(nextParams, { replace: true });
  };

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent('open-command-palette'));
  };

  const links = ['home', 'about', 'projects', 'blog', 'contact'];
  const to = (key) => (key === 'home' ? '/' : '/' + key);

  return (
    <nav
      ref={nav}
      aria-label={t('common.nav')}
      className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4"
    >
      <div
        style={{
          backgroundColor: 'var(--bg-glass)',
          borderColor: scrolled || open ? 'var(--border-active)' : 'var(--border-subtle)',
        }}
        className="pointer-events-auto relative mx-auto flex max-w-[780px] items-center justify-between gap-2 overflow-hidden rounded-full border px-4 py-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-colors duration-200 dark:shadow-[0_10px_32px_rgba(0,0,0,0.32)] sm:px-5"
      >
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="inline-flex min-h-10 items-center font-display text-lg font-bold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent-neural)]"
        >
          Rafie<span className="text-[var(--accent-neural)]">.</span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((key) => {
            const targetPath = to(key);
            const isCurrent = targetPath === '/'
              ? location.pathname === '/'
              : location.pathname === targetPath || location.pathname.startsWith(`${targetPath}/`);

            return (
              <NavLink
                key={key}
                to={targetPath}
                className="relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors"
              >
                {isCurrent && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : 'navbar-active-indicator'}
                    transition={{ type: 'spring', stiffness: 280, damping: 28, mass: 0.8 }}
                    aria-hidden="true"
                    style={{
                      backgroundColor: 'var(--glow-neural)',
                    }}
                    className="absolute inset-0 rounded-full"
                  />
                )}
                <span
                  className={`relative z-10 transition-colors ${
                    isCurrent
                      ? 'font-semibold text-[var(--accent-neural)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t('navbar.' + key)}
                </span>
              </NavLink>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Open Command Palette (Ctrl+K)"
            title="Command Palette (Ctrl+K)"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
            className="flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors active:scale-95 hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
          >
            <Search size={14} aria-hidden="true" />
            <span className="hidden font-mono text-[10px] sm:inline">⌘K</span>
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={`${lang === 'en' ? 'ID' : 'EN'}: ${t('common.language')}`}
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
            className="flex h-9 min-w-9 items-center justify-center rounded-full border px-2.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors active:scale-95 hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
          >
            {lang === 'en' ? 'ID' : 'EN'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t(theme === 'dark' ? 'common.theme_light' : 'common.theme_dark')}
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
            className="relative flex size-9 items-center justify-center overflow-hidden rounded-full border text-[var(--text-secondary)] transition-colors active:scale-95 hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={shouldReduceMotion ? false : { rotate: -45, scale: 0.75, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { rotate: 45, scale: 0.75, opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center"
              >
                {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
              </motion.span>
            </AnimatePresence>
          </button>

          <button
            ref={trigger}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={t(open ? 'common.menu_close' : 'common.menu_open')}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
            className="flex size-9 items-center justify-center rounded-full border text-[var(--text-primary)] transition-colors active:scale-95 hover:border-[var(--border-active)] lg:hidden"
          >
            {open ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
          </button>
        </div>

        {!shouldReduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: scrollScaleX, backgroundColor: 'var(--accent-neural)' }}
            className="pointer-events-none absolute inset-x-4 bottom-0 h-[1.5px] origin-left opacity-70"
          />
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-navigation"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: 'var(--bg-glass)',
              borderColor: 'var(--border-subtle)',
            }}
            className="pointer-events-auto mx-auto mt-2 max-w-[780px] overflow-hidden rounded-2xl border p-3 shadow-lg backdrop-blur-xl lg:hidden"
          >
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openCommandPalette();
              }}
              style={{
                backgroundColor: 'var(--bg-recessed)',
                borderColor: 'var(--border-subtle)',
              }}
              className="mb-2 flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)]"
            >
              <span className="flex items-center gap-2">
                <Search size={15} className="text-[var(--accent-neural)]" aria-hidden="true" />
                <span>Command Palette</span>
              </span>
              <kbd className="rounded border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                Ctrl K
              </kbd>
            </button>

            <div className="space-y-1">
              {links.map((key) => (
                <NavLink
                  key={key}
                  to={to(key)}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--glow-neural)] font-semibold text-[var(--accent-neural)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:text-[var(--text-primary)]'
                    }`
                  }
                >
                  {t('navbar.' + key)}
                </NavLink>
              ))}
            </div>

            <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
              <p className="px-2 pb-2 text-xs font-medium text-[var(--text-muted)]">
                {t('navbar.explore_more')}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {['workspace', 'afk'].map((key) => (
                  <NavLink
                    key={key}
                    to={to(key)}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl border px-3 py-2 text-center text-xs font-medium transition-colors ${
                        isActive
                          ? 'border-[var(--border-active)] bg-[var(--glow-neural)] text-[var(--accent-neural)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`
                    }
                  >
                    {t('navbar.' + key)}
                  </NavLink>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
