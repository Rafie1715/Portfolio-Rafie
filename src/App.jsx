import { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from './components/ErrorBoundary';

import Navbar from './components/Navbar';
import Loading from './components/Loading';
import Spotlight from './components/Spotlight';
import CommandPalette from './components/CommandPalette';
import { HelmetProvider } from 'react-helmet-async';
import Footer from './components/Footer';
import { ToastProvider } from './components/ToastProvider';
import { usePageTracking } from './hooks/usePageTracking';

const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const UsesPage = lazy(() => import('./pages/WorkspacePage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AfkPage = lazy(() => import('./pages/AfkPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const Chatbot = lazy(() => import('./components/Chatbot'));
const RequireAuth = lazy(() => import('./components/RequireAuth'));

const Login = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ManageProjects = lazy(() => import('./pages/admin/ManageProjects'));
const AddProject = lazy(() => import('./pages/admin/AddProject'));
const EditProject = lazy(() => import('./pages/admin/EditProject'));
const ManageCertifications = lazy(() => import('./pages/admin/ManageCertifications'));
const AddCertification = lazy(() => import('./pages/admin/AddCertification'));
const EditCertification = lazy(() => import('./pages/admin/EditCertification'));
const ManageMoviePicks = lazy(() => import('./pages/admin/ManageMoviePicks'));
const ManageGamePicks = lazy(() => import('./pages/admin/ManageGamePicks'));
const CinemaLogPreview = lazy(() => import('./pages/admin/CinemaLogPreview'));

function App() {
  const location = useLocation();
  const { t } = useTranslation();
  const [shouldLoadChatbot, setShouldLoadChatbot] = useState(false);
  
  usePageTracking();

  useEffect(() => {
    let targetId = '';
    try { targetId = decodeURIComponent(location.hash.replace(/^#/, '')); } catch { return undefined; }
    if (!targetId) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return undefined;
    }

    let timeoutId;
    let attempts = 0;
    const scrollToTarget = () => {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ block: 'start', behavior: 'auto' });
        return;
      }

      attempts += 1;
      if (attempts < 20) timeoutId = window.setTimeout(scrollToTarget, 75);
    };

    scrollToTarget();
    return () => window.clearTimeout(timeoutId);
  }, [location.hash, location.pathname]);

  useEffect(() => {
    const revealChatbot = () => {
      if (window.scrollY > 160) setShouldLoadChatbot(true);
    };
    const idleTimer = window.setTimeout(() => setShouldLoadChatbot(true), 3000);

    revealChatbot();
    window.addEventListener('scroll', revealChatbot, { passive: true });

    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener('scroll', revealChatbot);
    };
  }, []);

  const isAdminRoute = location.pathname.startsWith('/admin') || location.pathname === '/login';

  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
      <ToastProvider>
        <a href="#main-content" className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-lg bg-primary px-5 py-3 font-bold text-white focus:translate-y-0">{t('common.skip')}</a>
        <div className="bg-blueprint-grid" aria-hidden="true"></div>
        <Spotlight />
        <CommandPalette />

        {!isAdminRoute && <Navbar />}

        <div id="main-content" tabIndex={-1} className="outline-none">
        <ErrorBoundary key={location.pathname}>
        <Suspense fallback={<Loading />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/workspace" element={<UsesPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogDetail />} />
            <Route path="/afk" element={<AfkPage />} />
            <Route path="/login" element={<Login />} />

            <Route
              path="/admin/dashboard"
              element={
                <RequireAuth>
                  <Dashboard />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/projects"
              element={
                <RequireAuth>
                  <ManageProjects />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/add-project"
              element={
                <RequireAuth>
                  <AddProject />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/edit-project/:id"
              element={
                <RequireAuth>
                  <EditProject />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/certifications"
              element={
                <RequireAuth>
                  <ManageCertifications />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/add-certification"
              element={
                <RequireAuth>
                  <AddCertification />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/movie-picks"
              element={
                <RequireAuth>
                  <ManageMoviePicks />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/games"
              element={
                <RequireAuth>
                  <ManageGamePicks />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/cinema-log-preview"
              element={
                <RequireAuth>
                  <CinemaLogPreview />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/edit-certification/:id"
              element={
                <RequireAuth>
                  <EditCertification />
                </RequireAuth>
              }
            />
            <Route path="*" element={<NotFound />} />
            </Routes>
          </AnimatePresence>
        </Suspense>

        </ErrorBoundary>
        </div>
        {!isAdminRoute && <Footer />}

        {!isAdminRoute && location.pathname !== '/contact' && shouldLoadChatbot && (
          <Suspense fallback={null}>
            <Chatbot />
          </Suspense>
        )}
      </ToastProvider>
      </MotionConfig>
    </HelmetProvider>
  );
}

export default App;
