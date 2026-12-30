import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import About from "../components/About";
import Education from "../components/Education";
import PageTransition from "../components/PageTransition";
import SEO from "../components/SEO";
import Skills from "../components/Skills";
import Timeline from "../components/Timeline";

const Certifications = lazy(() => import("../components/Certifications"));

const DeferredSection = ({ id, children, minHeight = 320 }) => {
  const targetRef = useRef(null);
  const [shouldRender, setShouldRender] = useState(
    () => typeof window === "undefined" || !("IntersectionObserver" in window),
  );

  useEffect(() => {
    const target = targetRef.current;
    if (!target || shouldRender) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: "700px 0px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [shouldRender]);

  return (
    <div id={id} ref={targetRef} className="scroll-mt-24" style={shouldRender ? undefined : { minHeight }}>
      {shouldRender ? children : null}
    </div>
  );
};

const SectionFallback = () => (
  <div className="bg-stone-100/60 py-16 dark:bg-darkLight/40" aria-hidden="true">
    <div className="container mx-auto max-w-6xl px-4 sm:px-6">
      <div className="h-8 w-56 animate-pulse rounded bg-stone-200 dark:bg-slate-800" />
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-56 animate-pulse rounded-lg bg-stone-200 dark:bg-slate-800" />
        ))}
      </div>
    </div>
  </div>
);

const AboutPage = () => {
  const { t } = useTranslation();

  const quickLinks = [
    { href: "#about", label: t("about.quick_nav.profile") },
    { href: "#skills", label: t("about.quick_nav.skills") },
    { href: "#experience", label: t("about.quick_nav.experience") },
    { href: "#education", label: t("about.quick_nav.education") },
    { href: "#certifications", label: t("about.quick_nav.certifications") },
  ];

  return (
    <PageTransition>
      <main className="min-h-screen overflow-hidden bg-light pt-20 text-dark transition-colors duration-300 dark:bg-dark dark:text-white">
        <SEO
          title="About Rafie Rojagat Bachri | Mobile, Front-End & AI Developer"
          description="Meet Rafie Rojagat Bachri, an Informatics graduate open to work in Android, front-end, and AI-integrated product development."
          url="https://rafierb.me/about"
          keywords="Rafie Rojagat Bachri, Android Developer, Kotlin Developer, React Developer, Front-End Developer, AI Developer, Informatics Graduate"
          type="profile"
        />

        <header className="border-b border-stone-200/80 bg-light dark:border-slate-800 dark:bg-dark">
          <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-11">
            <div className="mb-3 flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-6 bg-stone-400 dark:bg-slate-600" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-slate-400">
                {t("about.eyebrow")}
              </p>
            </div>
            <h1 className="text-3xl font-black text-dark dark:text-white md:text-4xl">
              {t("pages.about.title_prefix")} {t("pages.about.title_highlight")}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600 dark:text-gray-300 md:text-base">
              {t("pages.about.subtitle")}
            </p>

            <nav
              aria-label={t("about.quick_nav.label")}
              className="mt-6 flex flex-wrap items-center gap-2"
            >
              {quickLinks.map((item, index) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950 dark:border-white/10 dark:bg-darkLight dark:text-slate-300 dark:hover:border-white/30 dark:hover:text-white"
                >
                  <span className="font-mono text-[10px] text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{item.label}</span>
                </a>
              ))}
            </nav>
          </div>
        </header>

        <About />
        <Skills />

        <section id="experience" className="scroll-mt-24 bg-light py-16 dark:bg-dark sm:py-20">
          <div className="container mx-auto mb-10 max-w-6xl px-4 sm:px-6">
            <div className="mb-3 flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-6 bg-stone-400 dark:bg-slate-600" />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-slate-400">
                {t("experience.eyebrow")}
              </p>
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <h2 className="text-3xl font-bold text-dark dark:text-white sm:text-4xl">{t("experience.title")}</h2>
              <p className="max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-400 md:text-right">{t("experience.subtitle")}</p>
            </div>
          </div>
          <Timeline />
        </section>

        <Education />

        <DeferredSection id="certifications" minHeight={420}>
          <Suspense fallback={<SectionFallback />}>
            <Certifications />
          </Suspense>
        </DeferredSection>

        <section
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
          className="border-t py-14"
        >
          <div className="container mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">
                {t('about.setup_banner.eyebrow', 'Next Steps')}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                {t('common.connect')}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
                {t('about.setup_banner.desc', 'Explore the projects behind these skills, reach out for opportunities, or inspect my daily workspace setup.')}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-center gap-3 md:justify-end">
              <Link
                to="/projects"
                style={{ backgroundColor: 'var(--accent-neural)' }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:text-[#05070B]"
              >
                <span>{t('about.view_projects')}</span>
              </Link>
              <Link
                to="/contact"
                style={{ borderColor: 'var(--border-active)', backgroundColor: 'var(--bg-surface)' }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-neural)]"
              >
                <span>{t('about.contact')}</span>
              </Link>
              <Link
                to="/workspace"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
              >
                <span>{t('navbar.workspace')} →</span>
              </Link>
            </div>
          </div>
        </section>

      </main>
    </PageTransition>
  );
};

export default AboutPage;
