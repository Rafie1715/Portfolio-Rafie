import Icon from './Icon';
import { Link, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, BookOpen, Layers } from 'lucide-react';
import { portfolioProfile } from '../data/portfolioProfile';
import { projectPath } from '../utils/projectRoutes';

const TechOrbit3D = lazy(() => import('./TechOrbit3D'));

const supportsWebGL = () => {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
};

const technologyCatalog = {
  kotlin: {
    name: 'Kotlin',
    icon: 'devicon-kotlin-plain',
    color: '#22D3EE',
    category: 'Mobile',
    projectIds: ['OD60ttuTSwZW62TRJFm6', 'mandiri-news', 'planetku'],
  },
  android_studio: {
    name: 'Android Studio',
    icon: 'devicon-androidstudio-plain',
    color: '#34D399',
    category: 'IDE / Tooling',
    projectIds: ['OD60ttuTSwZW62TRJFm6', 'mandiri-news', 'planetku'],
  },
  firebase: {
    name: 'Firebase',
    icon: 'devicon-firebase-plain',
    color: '#F59E0B',
    category: 'Cloud / Auth',
    projectIds: ['OD60ttuTSwZW62TRJFm6', 'planetku', 'portfolio-website'],
  },
  gradle: {
    name: 'Gradle',
    icon: 'devicon-gradle-original',
    color: '#22D3EE',
    category: 'Build Tool',
    projectIds: ['OD60ttuTSwZW62TRJFm6', 'mandiri-news', 'planetku'],
  },
  tensorflow: {
    name: 'TensorFlow',
    icon: 'devicon-tensorflow-original',
    color: '#F59E0B',
    category: 'AI / ML',
    projectIds: ['planetku'],
  },
  react: {
    name: 'React.js',
    query: 'React',
    icon: 'devicon-react-original',
    color: '#22D3EE',
    category: 'Front-End',
    projectIds: ['portfolio-website', 'personal-notes'],
  },
  github: {
    name: 'GitHub',
    icon: 'devicon-github-original',
    color: '#94A3B8',
    category: 'Version Control',
    projectIds: ['OD60ttuTSwZW62TRJFm6', 'mandiri-news', 'planetku', 'portfolio-website'],
  },
  javascript: {
    name: 'JavaScript',
    icon: 'devicon-javascript-plain',
    color: '#F59E0B',
    category: 'Front-End',
    projectIds: ['computer-crafter', 'portfolio-website', 'personal-notes'],
  },
  vite: {
    name: 'Vite',
    icon: 'devicon-vitejs-plain',
    color: '#22D3EE',
    category: 'Build Tool',
    projectIds: ['portfolio-website', 'personal-notes'],
  },
  tailwind: {
    name: 'Tailwind CSS',
    icon: 'devicon-tailwindcss-original',
    color: '#22D3EE',
    category: 'Styling',
    projectIds: ['portfolio-website'],
  },
  php: {
    name: 'PHP',
    icon: 'devicon-php-plain',
    color: '#94A3B8',
    category: 'Backend',
    projectIds: ['computer-crafter'],
  },
  mysql: {
    name: 'MySQL',
    icon: 'devicon-mysql-original',
    color: '#22D3EE',
    category: 'Database',
    projectIds: ['computer-crafter'],
  },
  python: {
    name: 'Python',
    icon: 'devicon-python-plain',
    color: '#34D399',
    category: 'AI / Data',
    projectIds: ['OD60ttuTSwZW62TRJFm6', 'sentimen-deepseek'],
  },
  scikit_learn: {
    name: 'Scikit-Learn',
    icon: 'devicon-scikitlearn-plain',
    color: '#F59E0B',
    category: 'Machine Learning',
    projectIds: ['OD60ttuTSwZW62TRJFm6', 'sentimen-deepseek'],
  },
  pandas: {
    name: 'Pandas',
    icon: 'devicon-pandas-plain',
    color: '#22D3EE',
    category: 'Data Analysis',
    projectIds: ['sentimen-deepseek'],
  },
  threejs: {
    name: 'Three.js',
    icon: 'devicon-threejs-original',
    color: '#34D399',
    category: '3D / WebGL',
    projectIds: ['portfolio-website'],
  },
};

const technologiesByLens = {
  overview: ['kotlin', 'python', 'react', 'firebase', 'github'],
  android: ['kotlin', 'android_studio', 'firebase', 'gradle', 'tensorflow', 'scikit_learn'],
  frontend: ['react', 'javascript', 'vite', 'tailwind', 'threejs', 'mysql'],
  ai: ['python', 'tensorflow', 'scikit_learn', 'pandas', 'kotlin', 'firebase'],
};

const layerLabels = {
  en: ['Client Layer', 'API & Integration', 'Data & ML'],
  id: ['Lapisan Klien', 'API & Integrasi', 'Data & ML'],
};

const architectureNodes = [
  {
    id: 'android-client',
    layer: 0,
    x: 112,
    y: 96,
    label: 'Kotlin / Android',
    sublabel: 'MVVM · XML · Coroutines',
    role: {
      en: 'Native Android interfaces, local state, and product flows built with Kotlin.',
      id: 'Antarmuka Android native, state lokal, dan alur produk yang dibangun dengan Kotlin.',
    },
    evidence: [
      { label: 'RestUP', id: 'OD60ttuTSwZW62TRJFm6' },
      { label: 'Mandiri News', id: 'mandiri-news' },
      { label: 'Planetku', id: 'planetku' },
    ],
  },
  {
    id: 'web-client',
    layer: 0,
    x: 112,
    y: 236,
    label: 'React / Vite',
    sublabel: 'Tailwind · Responsive UI',
    role: {
      en: 'Component-driven responsive web applications and accessible interactive surfaces.',
      id: 'Aplikasi web responsif berbasis komponen dengan antarmuka interaktif dan aksesibel.',
    },
    evidence: [
      { label: 'Sentry', id: 'stLpQKeX8K2JXu8zGb5r' },
      { label: 'rafierb.me', id: 'portfolio-website' },
    ],
  },
  {
    id: 'retrofit-layer',
    layer: 1,
    x: 370,
    y: 74,
    label: 'Retrofit / Paging 3',
    sublabel: 'Async REST Integration',
    role: {
      en: 'Structured Android networking, pagination, and asynchronous coroutine pipelines.',
      id: 'Integrasi jaringan Android terstruktur, paginasi, dan alur asinkron Coroutines.',
    },
    evidence: [
      { label: 'Mandiri News', id: 'mandiri-news' },
      { label: 'Planetku', id: 'planetku' },
    ],
  },
  {
    id: 'fastapi-layer',
    layer: 1,
    x: 370,
    y: 168,
    label: 'REST / FastAPI',
    sublabel: 'Analysis Endpoints',
    role: {
      en: 'Client-to-API analysis pipelines for URL/message risk checks and relational catalogs.',
      id: 'Alur integrasi API untuk analisis URL/pesan serta katalog data relasional.',
    },
    evidence: [
      { label: 'Sentry', id: 'stLpQKeX8K2JXu8zGb5r' },
      { label: 'Computer Crafter', id: 'computer-crafter' },
    ],
  },
  {
    id: 'netlify-layer',
    layer: 1,
    x: 370,
    y: 262,
    label: 'Netlify Functions',
    sublabel: 'Serverless API Proxy',
    role: {
      en: 'Rate-limited serverless endpoints isolating Gemini, TMDB, RAWG, Spotify, and Firebase Admin.',
      id: 'Endpoint serverless dengan rate limit untuk mengisolasi Gemini, TMDB, RAWG, Spotify, dan Firebase Admin.',
    },
    evidence: [
      { label: 'rafierb.me', id: 'portfolio-website' },
    ],
  },
  {
    id: 'firebase-mysql',
    layer: 2,
    x: 632,
    y: 58,
    label: 'Firebase / MySQL',
    sublabel: 'Auth · Firestore · SQL',
    role: {
      en: 'Authentication, Firestore collections, Realtime DB engagement, and relational SQL schemas.',
      id: 'Autentikasi, koleksi Firestore, Realtime DB, serta skema relasional SQL.',
    },
    evidence: [
      { label: 'RestUP', id: 'OD60ttuTSwZW62TRJFm6' },
      { label: 'Planetku', id: 'planetku' },
      { label: 'Computer Crafter', id: 'computer-crafter' },
    ],
  },
  {
    id: 'sklearn-rf',
    layer: 2,
    x: 632,
    y: 132,
    label: 'Scikit-Learn / RF',
    sublabel: '92.06% Sleep · NLP',
    role: {
      en: 'Evaluated classical ML models (Random Forest sleep classifier on 63 test samples & sentiment NLP).',
      id: 'Model ML klasik teruji (Random Forest klasifikasi tidur pada 63 sampel uji & analisis sentimen).',
    },
    evidence: [
      { label: 'RestUP', id: 'OD60ttuTSwZW62TRJFm6' },
      { label: 'Deepseek Sentiment', id: 'sentimen-deepseek' },
    ],
  },
  {
    id: 'tflite-layer',
    layer: 2,
    x: 632,
    y: 206,
    label: 'TensorFlow Lite',
    sublabel: 'On-Device Integration',
    role: {
      en: 'Android integration of the ML team classifier for waste-category detection in Planetku.',
      id: 'Integrasi model klasifikasi tim ML pada aplikasi Android Planetku.',
    },
    evidence: [
      { label: 'Planetku', id: 'planetku' },
    ],
  },
  {
    id: 'gemini-api',
    layer: 2,
    x: 632,
    y: 280,
    label: 'Gemini API',
    sublabel: 'Portfolio Assistant',
    role: {
      en: 'Grounded portfolio assistant powered by Google Gemini via Netlify serverless functions.',
      id: 'Asisten portofolio berbasis Google Gemini melalui fungsi serverless Netlify.',
    },
    evidence: [
      { label: 'rafierb.me', id: 'portfolio-website' },
    ],
  },
];

const architectureEdges = [
  { id: 'e1', from: 'android-client', to: 'retrofit-layer', color: 'neural', duration: '3.6s' },
  { id: 'e2', from: 'android-client', to: 'firebase-mysql', color: 'live', duration: '4.4s' },
  { id: 'e3', from: 'retrofit-layer', to: 'firebase-mysql', color: 'neural', duration: '3.2s' },
  { id: 'e4', from: 'retrofit-layer', to: 'sklearn-rf', color: 'live', duration: '3.9s' },
  { id: 'e5', from: 'retrofit-layer', to: 'tflite-layer', color: 'neural', duration: '4.1s' },
  { id: 'e6', from: 'web-client', to: 'fastapi-layer', color: 'neural', duration: '3.5s' },
  { id: 'e7', from: 'web-client', to: 'netlify-layer', color: 'live', duration: '3.8s' },
  { id: 'e8', from: 'fastapi-layer', to: 'sklearn-rf', color: 'neural', duration: '4.0s' },
  { id: 'e9', from: 'netlify-layer', to: 'firebase-mysql', color: 'neural', duration: '4.3s' },
  { id: 'e10', from: 'netlify-layer', to: 'gemini-api', color: 'live', duration: '3.1s' },
];

const nodeMap = Object.fromEntries(architectureNodes.map((node) => [node.id, node]));

const getEdgePath = (fromNode, toNode) => {
  const startX = fromNode.x + 84;
  const startY = fromNode.y;
  const endX = toNode.x - 84;
  const endY = toNode.y;
  const midX = (startX + endX) / 2;
  return `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
};

const LivingTechStack = ({ mode = 'overview' }) => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const location = useLocation();
  const sectionRef = useRef(null);
  const [isInView, setIsInView] = useState(
    () => typeof window !== 'undefined' && !('IntersectionObserver' in window),
  );
  const [canUse3D] = useState(() => typeof window !== 'undefined' && supportsWebGL());
  const [viewMode, setViewMode] = useState('architecture');
  const [selection, setSelection] = useState(null);
  const [activeArchNodeId, setActiveArchNodeId] = useState('android-client');
  const isId = i18n.resolvedLanguage?.startsWith('id');

  const selectedLensList = technologiesByLens[mode] || technologiesByLens.overview;
  const technologies = selectedLensList.map((id) => ({ id, ...technologyCatalog[id] }));
  const activeTechnology = selection?.mode === mode
    ? technologies.find((technology) => technology.id === selection.id) || technologies[0]
    : technologies[0];

  const activeArchNode = nodeMap[activeArchNodeId] || architectureNodes[0];
  const activeLayerName = (isId ? layerLabels.id : layerLabels.en)[activeArchNode.layer];
  const connectedNodeIds = new Set([activeArchNodeId]);
  const connectedEdgeIds = new Set();
  for (const edge of architectureEdges) {
    if (edge.from === activeArchNodeId || edge.to === activeArchNodeId) {
      connectedEdgeIds.add(edge.id);
      connectedNodeIds.add(edge.from);
      connectedNodeIds.add(edge.to);
    }
  }

  const projectSearch = new URLSearchParams({ q: activeTechnology.query || activeTechnology.name });
  const language = new URLSearchParams(location.search).get('lang');
  if (language) projectSearch.set('lang', language);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: '80px 0px', threshold: 0.12 },
    );
    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  const handleTechnologySelect = (technology) => {
    setSelection({ mode, id: technology.id });
  };

  const renderArchitectureView = () => (
    <div
      style={{
        backgroundColor: 'var(--bg-recessed)',
        borderColor: 'var(--border-subtle)',
      }}
      className="relative overflow-hidden rounded-2xl border p-4 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-secondary)]">
          <Layers size={14} className="text-[var(--accent-neural)]" aria-hidden="true" />
          <span>{isId ? 'Arsitektur Sistem Proyek' : 'Project System Architecture'}</span>
        </span>
        <span>{isId ? 'Pilih komponen untuk melihat proyek terkait' : 'Select any component to inspect related work'}</span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 744 332"
          role="img"
          aria-label={isId ? 'Diagram arsitektur sistem proyek Rafie' : 'Interactive system architecture diagram of Rafie projects'}
          className="h-auto w-full min-w-[640px] select-none"
        >
          <text x="112" y="20" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            Client
          </text>
          <text x="370" y="20" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            API &amp; Integration
          </text>
          <text x="632" y="20" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            Data &amp; ML
          </text>

          {architectureEdges.map((edge, edgeIndex) => {
            const fromNode = nodeMap[edge.from];
            const toNode = nodeMap[edge.to];
            const d = getEdgePath(fromNode, toNode);
            const isHighlighted = connectedEdgeIds.has(edge.id);
            const strokeColor = edge.color === 'live' ? 'var(--accent-live)' : 'var(--accent-neural)';
            const packetBegin = `${((edgeIndex * 0.45) % 2.7).toFixed(2)}s`;

            return (
              <g key={edge.id}>
                <path
                  id={`arch-edge-${edge.id}`}
                  d={d}
                  fill="none"
                  stroke={isHighlighted ? strokeColor : 'var(--border-subtle)'}
                  strokeWidth={isHighlighted ? 1.8 : 1.15}
                  strokeOpacity={isHighlighted ? 0.9 : 0.7}
                />
                {!shouldReduceMotion && isInView && (
                  <>
                    <circle
                      r={isHighlighted ? 5.5 : 4}
                      fill={strokeColor}
                      opacity={isHighlighted ? 0.24 : 0.14}
                    >
                      <animateMotion dur={edge.duration} begin={packetBegin} repeatCount="indefinite" path={d} />
                    </circle>
                    <circle
                      r={isHighlighted ? 2.9 : 2.1}
                      fill={strokeColor}
                      opacity={isHighlighted ? 0.98 : 0.65}
                    >
                      <animateMotion dur={edge.duration} begin={packetBegin} repeatCount="indefinite" path={d} />
                    </circle>
                  </>
                )}
              </g>
            );
          })}

          {architectureNodes.map((node) => {
            const isActive = node.id === activeArchNodeId;
            const isConnected = connectedNodeIds.has(node.id);
            return (
              <g
                key={node.id}
                transform={`translate(${node.x - 84}, ${node.y - 26})`}
                onMouseEnter={() => setActiveArchNodeId(node.id)}
                onClick={() => setActiveArchNodeId(node.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActiveArchNodeId(node.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-pressed={isActive}
                className="cursor-pointer outline-none"
              >
                <rect
                  width="168"
                  height="52"
                  rx="10"
                  fill="var(--bg-surface)"
                  stroke={isActive ? 'var(--accent-neural)' : isConnected ? 'var(--border-active)' : 'var(--border-subtle)'}
                  strokeWidth={isActive ? 1.6 : 1}
                />
                <circle
                  cx="14"
                  cy="18"
                  r="3"
                  fill={isActive ? 'var(--accent-live)' : isConnected ? 'var(--accent-neural)' : 'var(--text-muted)'}
                />
                <text
                  x="24"
                  y="21"
                  fill="var(--text-primary)"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="Space Grotesk, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x="24"
                  y="37"
                  fill="var(--text-muted)"
                  fontSize="9.5"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );

  const renderGridView = () => (
    <div
      style={{
        backgroundColor: 'var(--bg-recessed)',
        borderColor: 'var(--border-subtle)',
      }}
      className={`living-tech-stage relative min-h-[220px] overflow-hidden rounded-2xl border p-4 ${isInView ? 'is-active' : ''}`}
    >
      <div className="relative">
        <div
          className="relative grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3"
          role="group"
          aria-label={t('home.recruiter_lens.living_stack.control_label')}
        >
          {technologies.map((technology, index) => {
            const isSelected = activeTechnology.id === technology.id;

            return (
              <div
                key={`${mode}-${technology.id}`}
                className="living-tech-node min-w-0"
                style={{
                  '--tech-enter-delay': `${index * 55}ms`,
                  '--tech-slide-origin': index < 3 ? '-20px' : '20px',
                }}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleTechnologySelect(technology)}
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: isSelected ? 'var(--accent-neural)' : 'var(--border-subtle)',
                  }}
                  className="group flex h-[74px] w-full min-w-0 items-center gap-2.5 rounded-xl border px-3 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-[var(--border-active)] sm:h-[78px]"
                >
                  <span
                    className={`living-tech-mark flex size-9 flex-none items-center justify-center rounded-lg sm:size-11 ${isSelected ? 'is-selected' : ''}`}
                    style={{
                      backgroundColor: `${technology.color}18`,
                      color: technology.color,
                    }}
                  >
                    <Icon className={`${technology.icon} text-[22px]`} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block truncate font-display text-xs font-semibold leading-4 text-[var(--text-primary)] sm:text-sm">
                      {technology.name}
                    </span>
                    {technology.category && (
                      <span className="block truncate text-[11px] text-[var(--text-muted)]">
                        {technology.category}
                      </span>
                    )}
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const viewOptions = [
    { id: 'architecture', label: isId ? 'Arsitektur' : 'Architecture' },
    ...(canUse3D ? [{ id: '3d', label: t('home.recruiter_lens.living_stack.orbit_view') }] : []),
    { id: 'grid', label: t('home.recruiter_lens.living_stack.grid_view') },
  ];

  return (
    <div ref={sectionRef} className="mt-4 border-t border-[var(--border-subtle)] pt-10">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-neural)]">
            {t('home.recruiter_lens.living_stack.eyebrow')}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            {t('home.recruiter_lens.living_stack.title')}
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
            {t('home.recruiter_lens.living_stack.summary')}
          </p>
        </div>

        <div
          style={{
            backgroundColor: 'var(--bg-recessed)',
            borderColor: 'var(--border-subtle)',
          }}
          className="flex flex-none items-center gap-1 self-start rounded-full border p-1 md:self-auto"
        >
          {viewOptions.map((option) => {
            const isSelected = viewMode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setViewMode(option.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : 'living-stack-view-pill'}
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
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.42fr)_minmax(280px,0.58fr)] lg:items-stretch">
        <div className="min-w-0">
          {viewMode === 'architecture' ? (
            renderArchitectureView()
          ) : viewMode === '3d' && canUse3D ? (
            <Suspense fallback={renderGridView()}>
              <TechOrbit3D
                technologies={technologies}
                activeTechnology={activeTechnology}
                onSelectTechnology={(tech) => handleTechnologySelect(tech)}
                labels={{
                  orbit_view: t('home.recruiter_lens.living_stack.orbit_view'),
                  orbit_hint: t('home.recruiter_lens.living_stack.orbit_hint'),
                  orbit_touch_hint: t('home.recruiter_lens.living_stack.orbit_touch_hint'),
                  orbit_reset: t('home.recruiter_lens.living_stack.orbit_reset'),
                  orbit_pause: t('home.recruiter_lens.living_stack.orbit_pause'),
                  orbit_play: t('home.recruiter_lens.living_stack.orbit_play'),
                }}
              />
            </Suspense>
          ) : (
            renderGridView()
          )}
        </div>

        {viewMode === 'architecture' ? (
          <div
            key={activeArchNode.id}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            className="living-tech-detail relative flex min-h-[240px] flex-col justify-between rounded-2xl border p-5 sm:p-6"
            aria-live="polite"
          >
            <div>
              <p className="text-xs font-semibold text-[var(--accent-neural)]">
                {activeLayerName}
              </p>

              <h3 className="mt-2 font-display text-xl font-semibold text-[var(--text-primary)]">
                {activeArchNode.label}
              </h3>
              <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                {activeArchNode.sublabel}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {isId ? activeArchNode.role.id : activeArchNode.role.en}
              </p>
            </div>

            <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
              <p className="mb-2.5 text-xs font-semibold text-[var(--text-muted)]">
                {isId ? 'Digunakan di proyek' : 'Used in projects'}
              </p>
              <div className="flex flex-wrap gap-2">
                {activeArchNode.evidence.map((item) => (
                  <Link
                    key={item.id}
                    to={projectPath(item.id)}
                    style={{
                      backgroundColor: 'var(--bg-recessed)',
                      borderColor: 'var(--border-subtle)',
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--accent-neural)]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div
            key={`${mode}-${activeTechnology.id}`}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            className="living-tech-detail flex min-h-[220px] flex-col justify-center rounded-2xl border p-5 sm:p-6"
            aria-live="polite"
          >
            <div className="flex items-center justify-between gap-4">
              <span
                className="flex size-12 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: `${activeTechnology.color}18`,
                  color: activeTechnology.color,
                }}
                aria-hidden="true"
              >
                <Icon className={`${activeTechnology.icon} text-[26px]`} />
              </span>
              {activeTechnology.category && (
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                  {activeTechnology.category}
                </span>
              )}
            </div>

            <p className="mt-4 text-xs font-semibold text-[var(--text-muted)]">
              {t('home.recruiter_lens.living_stack.active_label')}
            </p>
            <h4 className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]">
              {activeTechnology.name}
            </h4>
            <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
              {t(`home.recruiter_lens.technologies.${activeTechnology.id}.role`)}
            </p>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">
                {t('home.recruiter_lens.living_stack.used_in')}:{' '}
              </span>
              {t(`home.recruiter_lens.technologies.${activeTechnology.id}.usage`)}
            </p>
            <Link
              to={{ pathname: '/projects', search: '?' + projectSearch.toString() }}
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--accent-neural)] underline decoration-[var(--border-active)] underline-offset-4"
            >
              <span>{t('common.related_work', { technology: activeTechnology.name })}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>

      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
        className="mt-6 rounded-2xl border p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              style={{ color: 'var(--accent-signal)', borderColor: 'rgba(245, 158, 11, 0.3)', backgroundColor: 'rgba(245, 158, 11, 0.08)' }}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold"
            >
              <BookOpen size={12} aria-hidden="true" />
              <span>{isId ? 'Sedang dipelajari' : 'Currently learning'}</span>
            </span>
            <p className="text-xs text-[var(--text-muted)]">
              {isId
                ? 'Dari program IT Trainee AdIns (Nov–Des 2026) & pembelajaran mandiri'
                : 'From AdIns IT Trainee program (Nov–Dec 2026) & self-study'}
            </p>
          </div>
          <Link
            to="/about#skills"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-neural)] hover:underline"
          >
            <span>{isId ? 'Lihat semua skill' : 'View full skill list'}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          {portfolioProfile.learning.map((skill) => (
            <span
              key={skill}
              style={{
                backgroundColor: 'var(--bg-recessed)',
                borderColor: 'var(--border-subtle)',
              }}
              className="rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LivingTechStack;
