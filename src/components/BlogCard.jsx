import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, CalendarDays, Clock3 } from 'lucide-react';
import {
  getBlogLanguage,
  getBlogReadingMinutes,
  getLocalizedBlogValue,
} from '../utils/blog';

const CONTAINED_BLOG_SLUGS = new Set([
  'restup-random-forest-android',
  'mandiri-news-paging-android',
]);

const BlogCard = ({ blog, animateLayout = false, compact = false }) => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const language = getBlogLanguage(i18n);
  const title = getLocalizedBlogValue(blog.title, language);
  const excerpt = getLocalizedBlogValue(blog.excerpt, language);
  const readingMinutes = getBlogReadingMinutes(blog, language);
  const isContained = blog.imageFit === 'contain' || CONTAINED_BLOG_SLUGS.has(blog.slug);
  const formattedDate = new Date(blog.publishedAt).toLocaleDateString(
    language === 'id' ? 'id-ID' : 'en-US',
    { year: 'numeric', month: 'short', day: 'numeric' },
  );

  const revealProps = shouldReduceMotion
    ? {}
    : animateLayout
      ? {
          layout: true,
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -8 },
          transition: {
            duration: 0.24,
            ease: 'easeOut',
            layout: { duration: 0.28, ease: 'easeOut' },
          },
        }
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '-80px' },
          transition: { duration: 0.4, ease: 'easeOut' },
        };

  return (
    <motion.article {...revealProps} className="h-full">
      <Link
        to={`/blog/${blog.slug}`}
        aria-label={`${t('pages.blog.read_article')}: ${title}`}
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-active)]"
      >
        <div
          style={isContained ? undefined : { backgroundColor: 'var(--bg-recessed)' }}
          className={`${compact ? 'hidden aspect-[16/9] overflow-hidden md:block' : 'aspect-[16/9] overflow-hidden'} ${
            isContained ? 'bg-slate-900/95 p-2.5 sm:p-3' : ''
          }`}
        >
          <img
            src={blog.image}
            style={{ objectFit: isContained ? 'contain' : 'cover' }}
            alt={title}
            loading="lazy"
            decoding="async"
            className={`h-full w-full transition-transform duration-500 ${
              isContained
                ? 'object-contain motion-safe:group-hover:scale-[1.02]'
                : 'object-cover motion-safe:group-hover:scale-[1.025]'
            }`}
          />
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent-neural)]">
            {t(`pages.blog.categories.${blog.category}`)}
          </p>

          <h2 className="mt-2 font-display text-xl font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-neural)] sm:text-2xl">
            {title}
          </h2>

          <p className={(compact ? 'hidden md:block ' : '') + 'mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base'}>
            {excerpt}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[var(--text-muted)] sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              {formattedDate}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-4 w-4" aria-hidden="true" />
              {t('pages.blog.read_time', { count: readingMinutes })}
            </span>
          </div>

          <div className={(compact ? 'hidden md:flex' : 'flex') + ' mt-5 flex-wrap gap-2'} aria-label="Article tags">
            {blog.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                style={{ backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)' }}
                className="rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>

          <span className="mt-6 inline-flex items-center gap-2 self-start text-sm font-semibold text-[var(--accent-neural)]">
            {t('pages.blog.read_article')}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </motion.article>
  );
};

export default BlogCard;
