import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Mail, Printer, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { normalizeLanguage } from '../utils/language';
import { buildRecruiterSummary, recruiterSummaryText, summaryLenses } from '../data/recruiterSummary';

function SummarySheet({ onClose, initialLens, projects, loading, error, retry }) {
  const { i18n } = useTranslation();
  const lang = normalizeLanguage(i18n.resolvedLanguage || i18n.language);
  const id = lang === 'id';
  const [lens, setLens] = useState(initialLens);
  const [copyState, setCopyState] = useState('idle');
  const dialogRef = useRef(null);
  const summary = buildRecruiterSummary(projects, lens, lang);
  const unavailable = loading || error;

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus();
    };
  }, []);

  useEffect(() => {
    if (copyState === 'idle') return undefined;
    const timeout = window.setTimeout(() => setCopyState('idle'), 2500);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(recruiterSummaryText(summary, lang));
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
  };
  const controlClass =
    'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--accent-neural)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-neural)] disabled:opacity-50';

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby="pitch-modal-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
      className="recruiter-pitch-dialog fixed inset-0 m-auto max-h-[95dvh] w-[calc(100%-1rem)] max-w-4xl overflow-y-auto rounded-2xl border p-0 shadow-2xl backdrop:bg-[#05070B]/75"
    >
      <div className="recruiter-pitch-sheet p-5 sm:p-7">
        <div
          style={{ borderColor: 'var(--border-subtle)' }}
          className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-4"
        >
          <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {id ? 'Ringkasan 1 Halaman' : '1-Page Summary'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={copySummary} disabled={unavailable} className={controlClass}>
              {copyState === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              {id ? 'Salin teks' : 'Copy text'}
            </button>
            <button type="button" onClick={() => window.print()} disabled={unavailable} className={controlClass}>
              <Printer size={15} aria-hidden="true" />
              {id ? 'Cetak / PDF' : 'Print / PDF'}
            </button>
            <Link to="/contact?topic=cv" onClick={onClose} className={controlClass}>
              <Mail size={15} aria-hidden="true" />
              {id ? 'Minta CV Lengkap' : 'Request Full CV'}
            </Link>
            <button autoFocus type="button" onClick={onClose} aria-label={id ? 'Tutup ringkasan' : 'Close summary'} className={controlClass}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <p role="status" className="text-xs text-[var(--accent-live)] empty:hidden">
            {copyState === 'copied'
              ? (id ? 'Ringkasan tersalin.' : 'Summary copied.')
              : copyState === 'error'
                ? (id ? 'Tidak dapat menyalin. Gunakan Cetak / PDF atau pilih teks secara manual.' : 'Could not copy. Use Print / PDF or select the text manually.')
                : ''}
          </p>
        </div>

        <header style={{ borderColor: 'var(--border-subtle)' }} className="summary-header border-b pb-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">{summary.role}</p>
          <h2 id="pitch-modal-title" className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">{summary.name}</h2>
          <p className="mt-2 text-xs leading-6 text-[var(--text-secondary)]">{summary.education}<br />{summary.location}</p>
          <div className="summary-contacts mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-[var(--accent-neural)]">
            <a href={'mailto:' + summary.contact.email} className="break-all hover:underline">{summary.contact.email}</a>
            <a href="https://rafierb.me" target="_blank" rel="noreferrer" className="hover:underline">rafierb.me</a>
            <a href={summary.contact.linkedin} target="_blank" rel="noreferrer" className="hover:underline">LinkedIn: rafie-rojagat</a>
            <a href={summary.contact.github} target="_blank" rel="noreferrer" className="hover:underline">GitHub: Rafie1715</a>
          </div>
          <p className="mt-3 text-xs leading-5 text-[var(--text-secondary)]">{summary.availability}</p>
        </header>

        <div className="no-print my-4 flex flex-wrap gap-2" role="group" aria-label={id ? 'Fokus ringkasan' : 'Summary focus'}>
          {Object.entries(summaryLenses).map(([key, config]) => {
            const active = lens === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => { setLens(key); setCopyState('idle'); }}
                style={active ? { backgroundColor: 'var(--accent-neural)', borderColor: 'var(--accent-neural)' } : { backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)' }}
                className={`min-h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'text-white dark:text-[#05070B]'
                    : 'text-[var(--text-secondary)] hover:border-[var(--border-active)] hover:text-[var(--text-primary)]'
                }`}
              >
                {config.title[lang]}
              </button>
            );
          })}
        </div>

        <section className="summary-section my-5" aria-label={summary.focus}>
          <h3 className="mb-1 font-display text-sm font-bold text-[var(--text-primary)]">{summary.focus}</h3>
          <p className="text-sm leading-6 text-[var(--text-secondary)]">{summary.headline}</p>
        </section>

        <section className="summary-section my-5" aria-labelledby="summary-projects-title">
          <h3 id="summary-projects-title" className="mb-3 font-display text-sm font-bold text-[var(--text-primary)]">
            {id ? 'Proyek pilihan' : 'Selected projects'}
          </h3>
          {loading && <p className="text-sm text-[var(--text-secondary)]" role="status">{id ? 'Memuat proyek terbaru…' : 'Loading current projects…'}</p>}
          {error && <button className={controlClass} onClick={retry} type="button">{id ? 'Proyek gagal dimuat. Coba lagi' : 'Projects unavailable. Try again'}</button>}
          {!unavailable && !summary.projects.length && <p className="text-sm text-[var(--text-secondary)]">{id ? 'Belum ada proyek publik untuk fokus ini.' : 'No public projects for this focus yet.'}</p>}
          <div className="summary-projects grid gap-3">
            {summary.projects.map(project => (
              <article
                key={project.id}
                style={{ borderColor: 'var(--accent-neural)' }}
                className="summary-project border-l-2 pl-3"
              >
                <Link to={project.path} onClick={onClose} className="text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent-neural)] hover:underline">
                  {project.title}
                </Link>
                {(project.role || project.period) && (
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {[project.role, project.period].filter(Boolean).join(' · ')}
                  </p>
                )}
                <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">{project.description}</p>
                {project.evidence && <p className="mt-1 text-xs font-semibold text-[var(--accent-live)]">{project.evidence}</p>}
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-[var(--accent-neural)]">
                  <Link to={project.path} onClick={onClose} className="hover:underline">{id ? 'Studi kasus' : 'Case study'} ↗</Link>
                  {project.github && <a href={project.github} target="_blank" rel="noreferrer" className="hover:underline">GitHub ↗</a>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="summary-section my-5" aria-labelledby="summary-skills-title">
          <h3 id="summary-skills-title" className="mb-3 font-display text-sm font-bold text-[var(--text-primary)]">
            {id ? 'Keterampilan teknis' : 'Technical skills'}
          </h3>
          <dl className="summary-skills grid gap-x-5 gap-y-3 sm:grid-cols-2">
            {summary.skills.map(group => (
              <div key={group.title}>
                <dt className="text-xs font-semibold text-[var(--text-primary)]">{group.title}</dt>
                <dd className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">{group.items.join(' · ')}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-5 text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">{id ? 'Sedang dipelajari' : 'Currently learning'}:</strong> {summary.learning.join(' · ')}
          </p>
        </section>

        <section
          style={{ borderColor: 'var(--border-subtle)' }}
          className="summary-section mt-5 border-t pt-3"
          aria-labelledby="summary-credentials-title"
        >
          <h3 id="summary-credentials-title" className="mb-2 font-display text-sm font-bold text-[var(--text-primary)]">
            {id ? 'Pelatihan & sertifikasi' : 'Training & certifications'}
          </h3>
          <ul className="space-y-1 text-xs leading-5 text-[var(--text-secondary)]">
            {summary.credentials.map(cert => (
              <li key={cert.title}>
                {cert.href ? <a href={cert.href} target="_blank" rel="noreferrer" className="text-[var(--accent-neural)] hover:underline">{cert.title} ↗</a> : cert.title} · {cert.issuer}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </dialog>,
    document.body,
  );
}

export default function RecruiterPitchModal({ isOpen, initialLens = 'overview', ...props }) {
  return isOpen ? <SummarySheet key={initialLens} initialLens={initialLens} {...props} /> : null;
}
