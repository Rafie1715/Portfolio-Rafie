import Contact from '../components/Contact';
import SEO from '../components/SEO';
import { useTranslation } from 'react-i18next';
import PageTransition from '../components/PageTransition';
import { motion, useReducedMotion } from 'framer-motion';

const ContactPage = () => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <PageTransition>
      <main className="relative min-h-screen overflow-hidden bg-light pb-12 pt-20 transition-colors duration-300 dark:bg-dark md:pb-20 md:pt-24">
        <SEO
          title={t('contact.seo_title')}
          description={t('contact.seo_desc')}
          url="https://rafierb.me/contact"
          keywords="Contact Rafie Rojagat, Hire Software Engineer, Android Developer Contact, Front-End Developer, Collaboration Opportunities"
          type="website"
        />

        <header className="relative z-10 mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6 md:pb-12 md:pt-14 lg:px-8">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <div className="mb-4 flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-6 bg-stone-400 dark:bg-slate-600" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-slate-400">
                {t('pages.contact.eyebrow')}
              </p>
            </div>
            <h1 className="max-w-3xl text-4xl font-black leading-tight text-dark dark:text-white sm:text-5xl md:text-6xl">
              {t('pages.contact.title_prefix')} {t('pages.contact.title_highlight')}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-gray-600 dark:text-gray-300 md:text-lg">
              {t('pages.contact.subtitle')}
            </p>
          </motion.div>
        </header>

        <Contact />
      </main>
    </PageTransition>
  );
};

export default ContactPage;
