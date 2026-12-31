import Icon from './Icon';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Coffee, FileText, Heart } from 'lucide-react';

const VisitorCounter = lazy(() => import('./VisitorCounter'));

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const visitorSlotRef = useRef(null);
  const [showVisitorCounter, setShowVisitorCounter] = useState(false);

  useEffect(() => {
    const element = visitorSlotRef.current;
    if (!element) return undefined;

    let observer;

    const observeCounter = () => {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setShowVisitorCounter(true);
            observer.disconnect();
          }
        },
        { rootMargin: '160px' },
      );

      observer.observe(element);
    };

    if (window.scrollY > 0) {
      observeCounter();
    } else {
      window.addEventListener('scroll', observeCounter, { passive: true, once: true });
    }

    return () => {
      window.removeEventListener('scroll', observeCounter);
      observer?.disconnect();
    };
  }, []);

  const socialLinks = [
    { label: 'GitHub', icon: 'fab fa-github', url: 'https://github.com/Rafie1715', external: true },
    { label: 'LinkedIn', icon: 'fab fa-linkedin', url: 'https://linkedin.com/in/rafie-rojagat', external: true },
    { label: 'Instagram', icon: 'fab fa-instagram', url: 'https://instagram.com/rafie_rb', external: true },
    { label: 'Email', icon: 'fas fa-envelope', url: 'mailto:rojagatrafie@gmail.com', external: false },
  ];

  const footerLinks = [
    { name: t('navbar.home'), path: '/' },
    { name: t('navbar.about'), path: '/about' },
    { name: t('navbar.projects'), path: '/projects' },
    { name: t('navbar.blog'), path: '/blog' },
    { name: t('navbar.workspace'), path: '/workspace' },
    { name: t('navbar.afk'), path: '/afk' },
    { name: t('navbar.contact'), path: '/contact' },
  ];

  const footerVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.45,
        ease: [0.16, 1, 0.3, 1],
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <footer
      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
      className="relative mt-16 border-t transition-colors duration-300"
    >
      <div className="container mx-auto max-w-[1240px] px-4 pb-24 pt-12 sm:px-6 sm:pb-20 lg:px-8">
        <motion.div
          className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-3"
          variants={footerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
        >
          <motion.div variants={itemVariants} className="flex flex-col items-center space-y-4 md:items-start">
            <Link
              to="/"
              className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent-neural)]"
            >
              Rafie<span className="text-[var(--accent-neural)]">.</span>
            </Link>
            <p className="max-w-xs text-center text-sm leading-relaxed text-[var(--text-secondary)] md:text-left">
              {t('footer.description')}
            </p>
            <div ref={visitorSlotRef} className="min-h-6 pt-1">
              {showVisitorCounter && (
                <Suspense fallback={null}>
                  <VisitorCounter />
                </Suspense>
              )}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-col items-center space-y-4 md:items-start">
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {t('footer.quick_links')}
            </h3>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2.5 md:justify-start">
              {footerLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-neural)]"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-col items-center space-y-4 md:items-end">
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {t('footer.connect')}
            </h3>
            <div className="flex gap-2.5">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target={social.external ? '_blank' : undefined}
                  rel={social.external ? 'noreferrer' : undefined}
                  aria-label={social.label}
                  title={social.label}
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border text-[var(--text-secondary)] transition-all hover:-translate-y-0.5 hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
                >
                  <Icon className={`${social.icon} text-base`} aria-hidden="true" />
                </a>
              ))}
            </div>
            <Link
              to="/contact?topic=cv"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              className="flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
            >
              <FileText size={14} aria-hidden="true" />
              <span>{t('footer.request_cv')}</span>
            </Link>
          </motion.div>
        </motion.div>

        <div
          style={{ borderColor: 'var(--border-subtle)' }}
          className="flex flex-col items-center justify-between gap-4 border-t pt-8 text-xs text-[var(--text-muted)] md:flex-row md:pr-20"
        >
          <p>© {currentYear} Rafie Rojagat. {t('footer.rights')}</p>
          <p className="flex items-center gap-1.5">
            <span>{t('footer.made_with')}</span>
            <Heart size={13} className="text-[var(--text-muted)]" aria-hidden="true" />
            <span>{t('footer.and')}</span>
            <Coffee size={13} className="text-[var(--text-muted)]" aria-hidden="true" />
            <span>{t('footer.in')} Jakarta</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
