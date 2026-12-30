import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  Code2,
  Command,
  Cpu,
  FileText,
  Gamepad2,
  Github,
  Home,
  Instagram,
  Languages,
  Laptop,
  LayoutGrid,
  Linkedin,
  Mail,
  Moon,
  Search,
  Send,
  Sun,
  Terminal,
  User,
  X,
} from 'lucide-react';
import useTheme from '../hooks/useTheme';
import { normalizeLanguage } from '../utils/language';
import { projects } from '../data/projects';
import { portfolioProfile } from '../data/portfolioProfile';
import { projectPath } from '../utils/projectRoutes';

const CONTACT_EMAIL = portfolioProfile.contact.email;
const MOTION_STORAGE_KEY = 'rafie-motion-off';

const getInitialMotionOff = () => {
  if (typeof window === 'undefined') return false;
  try {
    return (
      document.documentElement.hasAttribute('data-motion-off') ||
      window.localStorage.getItem(MOTION_STORAGE_KEY) === 'true'
    );
  } catch {
    return false;
  }
};

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [motionOff, setMotionOff] = useState(getInitialMotionOff);
  const [cliOutput, setCliOutput] = useState(null);

  const inputRef = useRef(null);
  const listRef = useRef(null);
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  const lang = normalizeLanguage(i18n.resolvedLanguage || i18n.language);
  const isIndonesian = lang === 'id';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (motionOff) {
      document.documentElement.setAttribute('data-motion-off', 'true');
    } else {
      document.documentElement.removeAttribute('data-motion-off');
    }
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, String(motionOff));
    } catch {
      return;
    }
  }, [motionOff]);

  const openPalette = useCallback(() => {
    setQuery('');
    setSelectedIndex(0);
    setCliOutput(null);
    setIsOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && (event.key === 'k' || event.key === 'K')) {
        event.preventDefault();
        setIsOpen((prev) => {
          if (!prev) {
            setQuery('');
            setSelectedIndex(0);
            setCliOutput(null);
          }
          return !prev;
        });
      } else if (event.key === 'Escape' && isOpen) {
        event.preventDefault();
        setIsOpen(false);
      }
    };

    const handleCustomOpen = () => openPalette();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-command-palette', handleCustomOpen);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-command-palette', handleCustomOpen);
    };
  }, [isOpen, openPalette]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const toggleMotionPreference = useCallback(() => {
    setMotionOff((prev) => {
      const next = !prev;
      setCliOutput({
        command: 'toggle-motion',
        lines: [
          isIndonesian
            ? `Mode kurangi animasi: ${next ? 'Aktif' : 'Nonaktif'}`
            : `Reduced motion mode: ${next ? 'Enabled' : 'Disabled'}`,
          isIndonesian
            ? next
              ? 'Animasi halaman telah dijeda. Jalankan perintah ini lagi untuk mengaktifkannya kembali.'
              : 'Animasi halaman kembali aktif mengikuti preferensi sistem.'
            : next
              ? 'Page animations are paused. Run this command again to re-enable them.'
              : 'Page animations are active again.',
        ],
      });
      return next;
    });
  }, [isIndonesian]);

  const commands = useMemo(() => {
    const cliItems = [
      {
        id: 'cli-whoami',
        category: isIndonesian ? 'Perintah' : 'Command',
        keywords: 'whoami profile bio identity status open to work adins',
        title: 'whoami',
        subtitle: isIndonesian
          ? 'Lihat ringkasan profil, pendidikan, & ketersediaan saat ini'
          : 'Show profile summary, education, & current availability',
        icon: Terminal,
        keepOpen: true,
        perform: () => {
          setCliOutput({
            command: 'whoami',
            lines: [
              `${portfolioProfile.name} · ${portfolioProfile.education.degree} (GPA ${portfolioProfile.education.gpa})`,
              `${isIndonesian ? 'Status: Open to work' : 'Status: Open to work'} · ${portfolioProfile.location}`,
              `${isIndonesian ? 'Fokus' : 'Focus'}: ${portfolioProfile.focus.join(' · ')}`,
              portfolioProfile.availability[lang] || portfolioProfile.availability.en,
            ],
            action: {
              label: isIndonesian ? 'Buka halaman Tentang' : 'Open About page',
              onClick: () => {
                navigate('/about');
                closePalette();
              },
            },
          });
        },
      },
      {
        id: 'cli-stack',
        category: isIndonesian ? 'Perintah' : 'Command',
        keywords: 'stack skills tech architecture learning kotlin react python',
        title: 'stack',
        subtitle: isIndonesian
          ? 'Ringkasan teknologi utama & yang sedang dipelajari'
          : 'Inspect established stack & currently learning technologies',
        icon: Cpu,
        keepOpen: true,
        perform: () => {
          setCliOutput({
            command: 'stack',
            lines: [
              `Mobile: ${portfolioProfile.skills.mobile.slice(0, 6).join(', ')}`,
              `Web: ${portfolioProfile.skills.web.slice(0, 8).join(', ')}`,
              `AI / ML: ${portfolioProfile.skills.aiAndData.slice(0, 6).join(', ')}`,
              `${isIndonesian ? 'Sedang dipelajari' : 'Currently learning'}: ${portfolioProfile.learning.join(', ')}`,
            ],
            action: {
              label: isIndonesian ? 'Lihat daftar skill' : 'View full skills',
              onClick: () => {
                navigate('/about#skills');
                closePalette();
              },
            },
          });
        },
      },
      {
        id: 'cli-projects',
        category: isIndonesian ? 'Perintah' : 'Command',
        keywords: 'projects ls work portfolio restup sentry planetku',
        title: 'projects',
        subtitle: isIndonesian
          ? 'Buka seluruh daftar proyek Android, Web, & AI'
          : 'Go to full Android, Web, & AI project index',
        icon: Briefcase,
        perform: () => navigate('/projects'),
      },
      {
        id: 'cli-toggle-motion',
        category: isIndonesian ? 'Perintah' : 'Command',
        keywords: 'toggle-motion motion animation reduced performance',
        title: 'toggle-motion',
        subtitle: motionOff
          ? isIndonesian
            ? 'Animasi dijeda — aktifkan kembali animasi'
            : 'Animations paused — re-enable animations'
          : isIndonesian
            ? 'Animasi aktif — jeda animasi antarmuka'
            : 'Animations active — pause interface animations',
        icon: Activity,
        keepOpen: true,
        perform: toggleMotionPreference,
      },
    ];

    const actionItems = [
      {
        id: 'action-recruiter-pitch',
        category: isIndonesian ? 'Aksi Cepat' : 'Quick Actions',
        title: isIndonesian ? 'Ringkasan 1-Halaman (Recruiter Pitch Mode)' : '1-Page Summary (Recruiter Pitch Mode)',
        subtitle: isIndonesian ? 'Format ringkas untuk screening cepat 30 detik' : 'Concise rapid screening summary for recruiters',
        icon: LayoutGrid,
        perform: () => {
          navigate('/?pitch=true');
          window.setTimeout(() => {
            window.dispatchEvent(new CustomEvent('open-recruiter-pitch'));
          }, 50);
        },
      },
      {
        id: 'action-cv',
        category: isIndonesian ? 'Aksi Cepat' : 'Quick Actions',
        title: isIndonesian ? 'Minta Resume / CV' : 'Request Resume / CV',
        subtitle: isIndonesian ? 'Kirim permintaan CV lengkap melalui halaman Kontak' : 'Request the full CV privately via Contact',
        icon: FileText,
        perform: () => navigate('/contact?topic=cv'),
      },
      {
        id: 'action-copy-email',
        category: isIndonesian ? 'Aksi Cepat' : 'Quick Actions',
        title: copiedEmail
          ? isIndonesian
            ? 'Email Berhasil Disalin!'
            : 'Email Copied!'
          : isIndonesian
            ? 'Salin Alamat Email'
            : 'Copy Email Address',
        subtitle: CONTACT_EMAIL,
        icon: copiedEmail ? Check : Mail,
        perform: async () => {
          try {
            await navigator.clipboard.writeText(CONTACT_EMAIL);
            setCopiedEmail(true);
            window.setTimeout(() => setCopiedEmail(false), 2000);
          } catch {
            window.location.href = `mailto:${CONTACT_EMAIL}`;
          }
        },
      },
      {
        id: 'action-toggle-theme',
        category: isIndonesian ? 'Aksi Cepat' : 'Quick Actions',
        title:
          theme === 'dark'
            ? isIndonesian
              ? 'Ganti ke Mode Terang'
              : 'Switch to Light Mode'
            : isIndonesian
              ? 'Ganti ke Mode Gelap'
              : 'Switch to Dark Mode',
        subtitle: theme === 'dark' ? 'Light theme' : 'Dark theme',
        icon: theme === 'dark' ? Sun : Moon,
        perform: () => toggleTheme(),
      },
      {
        id: 'action-toggle-language',
        category: isIndonesian ? 'Aksi Cepat' : 'Quick Actions',
        title: isIndonesian ? 'Ganti Bahasa ke English' : 'Ganti Bahasa ke Indonesia',
        subtitle: isIndonesian ? 'Switch language to English' : 'Ubah bahasa ke Bahasa Indonesia',
        icon: Languages,
        perform: () => {
          const next = lang === 'en' ? 'id' : 'en';
          i18n.changeLanguage(next);
        },
      },
    ];

    const navItems = [
      {
        id: 'nav-home',
        category: isIndonesian ? 'Navigasi' : 'Navigation',
        title: isIndonesian ? 'Beranda' : 'Home',
        subtitle: '/',
        icon: Home,
        perform: () => navigate('/'),
      },
      {
        id: 'nav-about',
        category: isIndonesian ? 'Navigasi' : 'Navigation',
        title: isIndonesian ? 'Tentang Rafie' : 'About Rafie',
        subtitle: '/about',
        icon: User,
        perform: () => navigate('/about'),
      },
      {
        id: 'nav-projects',
        category: isIndonesian ? 'Navigasi' : 'Navigation',
        title: isIndonesian ? 'Daftar Proyek' : 'Projects',
        subtitle: '/projects',
        icon: Briefcase,
        perform: () => navigate('/projects'),
      },
      {
        id: 'nav-blog',
        category: isIndonesian ? 'Navigasi' : 'Navigation',
        title: 'Blog',
        subtitle: '/blog',
        icon: BookOpen,
        perform: () => navigate('/blog'),
      },
      {
        id: 'nav-workspace',
        category: isIndonesian ? 'Navigasi' : 'Navigation',
        title: 'Workspace',
        subtitle: '/workspace',
        icon: Laptop,
        perform: () => navigate('/workspace'),
      },
      {
        id: 'nav-afk',
        category: isIndonesian ? 'Navigasi' : 'Navigation',
        title: 'AFK',
        subtitle: '/afk',
        icon: Gamepad2,
        perform: () => navigate('/afk'),
      },
      {
        id: 'nav-contact',
        category: isIndonesian ? 'Navigasi' : 'Navigation',
        title: isIndonesian ? 'Hubungi Saya' : 'Contact',
        subtitle: '/contact',
        icon: Send,
        perform: () => navigate('/contact'),
      },
    ];

    const projectItems = projects.slice(0, 6).map((proj) => {
      const title = typeof proj.title === 'object' ? proj.title[lang] || proj.title.en : proj.title;
      const desc = typeof proj.shortDesc === 'object' ? proj.shortDesc[lang] || proj.shortDesc.en : proj.shortDesc;
      return {
        id: `project-${proj.id}`,
        category: isIndonesian ? 'Proyek' : 'Projects',
        title,
        subtitle: desc,
        icon: Code2,
        perform: () => navigate(projectPath(proj)),
      };
    });

    const socialItems = [
      {
        id: 'social-github',
        category: isIndonesian ? 'Tautan' : 'Links',
        title: 'GitHub',
        subtitle: 'github.com/Rafie1715',
        icon: Github,
        perform: () => window.open('https://github.com/Rafie1715', '_blank', 'noreferrer'),
      },
      {
        id: 'social-linkedin',
        category: isIndonesian ? 'Tautan' : 'Links',
        title: 'LinkedIn',
        subtitle: 'linkedin.com/in/rafie-rojagat',
        icon: Linkedin,
        perform: () => window.open('https://linkedin.com/in/rafie-rojagat', '_blank', 'noreferrer'),
      },
      {
        id: 'social-instagram',
        category: isIndonesian ? 'Tautan' : 'Links',
        title: 'Instagram',
        subtitle: '@rafie_rb',
        icon: Instagram,
        perform: () => window.open('https://instagram.com/rafie_rb', '_blank', 'noreferrer'),
      },
    ];

    return [...actionItems, ...navItems, ...projectItems, ...cliItems, ...socialItems];
  }, [
    isIndonesian,
    lang,
    navigate,
    closePalette,
    copiedEmail,
    theme,
    toggleTheme,
    i18n,
    motionOff,
    toggleMotionPreference,
  ]);

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) => {
      const matchTitle = cmd.title.toLowerCase().includes(q);
      const matchSubtitle = cmd.subtitle?.toLowerCase().includes(q);
      const matchCategory = cmd.category.toLowerCase().includes(q);
      const matchKeywords = cmd.keywords?.toLowerCase().includes(q);
      return matchTitle || matchSubtitle || matchCategory || matchKeywords;
    });
  }, [commands, query]);

  useEffect(() => {
    if (listRef.current) {
      const selectedItemEl = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      selectedItemEl?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const handleQueryChange = (event) => {
    setQuery(event.target.value);
    setSelectedIndex(0);
  };

  const executeItem = (item) => {
    if (!item) return;
    item.perform();
    if (!item.keepOpen) {
      setIsOpen(false);
    }
  };

  const handleInputKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((prev) => (filteredCommands.length > 0 ? (prev + 1) % filteredCommands.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((prev) =>
        filteredCommands.length > 0 ? (prev - 1 + filteredCommands.length) % filteredCommands.length : 0
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      executeItem(filteredCommands[selectedIndex]);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center p-3 sm:p-6 sm:pt-20"
          role="dialog"
          aria-modal="true"
          aria-label={isIndonesian ? 'Menu Perintah Cepat' : 'Command Palette'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.15 }}
            onClick={closePalette}
            className="fixed inset-0 bg-[#05070B]/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[84vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleQueryChange}
                onKeyDown={handleInputKeyDown}
                placeholder={
                  isIndonesian
                    ? 'Cari halaman, proyek, atau ketik whoami, stack, toggle-motion...'
                    : 'Search pages, projects, or run whoami, stack, toggle-motion...'
                }
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedIndex(0);
                  }}
                  className="rounded px-1.5 py-0.5 text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  {isIndonesian ? 'Hapus' : 'Clear'}
                </button>
              )}
              <kbd className="hidden items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)] sm:inline-flex">
                ESC
              </kbd>
            </div>

            {cliOutput && (
              <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-4 py-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--accent-neural)]">
                    {cliOutput.command}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCliOutput(null)}
                    aria-label="Close command output"
                    className="rounded p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {cliOutput.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                {cliOutput.action && (
                  <button
                    type="button"
                    onClick={cliOutput.action.onClick}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-active)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-neural)] transition-colors hover:bg-[var(--glow-neural)]"
                  >
                    <span>{cliOutput.action.label}</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            <div
              ref={listRef}
              className="flex-1 overflow-y-auto bg-[var(--bg-surface)] p-2 sm:p-3"
              role="listbox"
            >
              {filteredCommands.length === 0 ? (
                <div className="py-10 text-center">
                  <Search className="mx-auto mb-2 h-7 w-7 text-[var(--text-muted)]" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {isIndonesian ? 'Tidak ada hasil yang cocok' : 'No matching commands'}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {isIndonesian
                      ? 'Coba cari RestUP, CV, Tema, atau perintah whoami / stack'
                      : 'Try searching for RestUP, CV, Theme, or whoami / stack'}
                  </p>
                </div>
              ) : (
                filteredCommands.map((item, index) => {
                  const IconComponent = item.icon;
                  const isSelected = index === selectedIndex;
                  const isCommand = item.id.startsWith('cli-');

                  return (
                    <div
                      key={item.id}
                      data-index={index}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => executeItem(item)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`group flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                        isSelected
                          ? 'bg-[var(--glow-neural)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                            isSelected
                              ? 'border-[var(--border-active)] bg-[var(--bg-surface)] text-[var(--accent-neural)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-recessed)] text-[var(--text-muted)]'
                          }`}
                        >
                          <IconComponent className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-semibold leading-tight text-[var(--text-primary)] ${
                              isCommand ? 'font-mono' : ''
                            }`}
                          >
                            {item.title}
                          </p>
                          {item.subtitle && (
                            <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)] sm:inline-block">
                          {item.category}
                        </span>
                        <ArrowRight
                          className={`h-4 w-4 transition-transform ${
                            isSelected ? 'translate-x-0.5 text-[var(--accent-neural)]' : 'opacity-0'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-4 py-2.5 text-xs text-[var(--text-muted)]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
                    ↑
                  </kbd>
                  <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
                    ↓
                  </kbd>
                  <span className="hidden sm:inline">{isIndonesian ? 'Navigasi' : 'Navigate'}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
                    ↵
                  </kbd>
                  <span className="hidden sm:inline">{isIndonesian ? 'Pilih' : 'Select'}</span>
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <Command className="h-3.5 w-3.5 text-[var(--accent-neural)]" aria-hidden="true" />
                <span>Command Palette</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
