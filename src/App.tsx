import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import { DEFAULT_SITE_CONFIG, PORTFOLIO_PROJECTS } from './data/siteContent';
import { fetchSiteConfig, subscribePublishedProjects, testConnection } from './lib/firebase';
import type { PageRoute, ProjectRecord, SiteConfig } from './types/site';
import { sampleProjectToRecord } from './utils/projectValidation';
import {
  applySeoToDocument,
  getSeoMetadata,
  parseAppRoute,
  resolveClientOrigin,
} from './utils/seo';
import {
  applySearchConsoleVerification,
  initGoogleAnalytics,
  trackPageView,
} from './utils/analytics';
import { AiChatbotWidget } from './components/AiChatbotWidget';
import { AmbientTechBackground } from './components/AmbientTechBackground';
import { ForwardTSymbol } from './components/BrandLogo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingContactButtons } from './components/FloatingContactButtons';
import { Footer } from './components/Footer';
import { ThemeProvider } from './context/ThemeContext';
import {
  CustomCursor,
  MouseGlow,
  ScrollProgressBar,
  useMotionPreferences,
} from './components/InteractiveMotion';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import {
  AboutPage,
  BlogPage,
  ContactPage,
  PortfolioPage,
  ProcessPage,
  QuotePage,
  ServiceDetailPage,
  ServicesPage,
} from './pages/SubPages';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((mod) => ({ default: mod.AdminPage })),
);

export default function App() {
  const { reduced } = useMotionPreferences();
  const [route, setRoute] = useState<PageRoute>(() => parseAppRoute(window.location.pathname));
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [liveProjects, setLiveProjects] = useState<ProjectRecord[]>([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);

  const fallbackProjects = useMemo(
    () => PORTFOLIO_PROJECTS.map(sampleProjectToRecord),
    [],
  );
  const publicProjects = liveProjects.length > 0 ? liveProjects : fallbackProjects;

  useEffect(() => {
    void testConnection();
    void fetchSiteConfig().then((loaded) => setSiteConfig(loaded));
    const unsubscribe = subscribePublishedProjects(
      (rows) => {
        setLiveProjects(rows);
        setProjectsLoaded(true);
      },
      () => {
        setProjectsLoaded(true);
      },
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    applySearchConsoleVerification();
    initGoogleAnalytics();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseAppRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const meta = getSeoMetadata(
      route,
      siteConfig,
      publicProjects,
      resolveClientOrigin(),
    );
    applySeoToDocument(meta);
    if (route.page !== 'admin') {
      trackPageView(meta.canonicalPath, meta.title);
    }
  }, [route, siteConfig, publicProjects]);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);
    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reduced]);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', path);
    }
    const pathOnly = path.split('?')[0];
    setRoute(parseAppRoute(pathOnly));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const routeKey =
    route.page === 'service-detail'
      ? `${route.page}-${route.slug}`
      : route.page === 'project-detail'
        ? `${route.page}-${route.id}`
        : route.page === 'blog' && route.slug
          ? `${route.page}-${route.slug}`
          : route.page;

  return (
    <ThemeProvider>
      <ErrorBoundary>
        <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-x-clip">
        <ScrollProgressBar />
        {route.page !== 'admin' && <AmbientTechBackground page={route.page} />}
        <MouseGlow />
        <CustomCursor />

        <Navbar
          currentRoute={route}
          companyName={siteConfig.companyName}
          onNavigate={navigate}
        />

        <main className="relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={routeKey}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              {route.page === 'home' && (
                <HomePage
                  config={siteConfig}
                  projects={publicProjects}
                  onNavigate={navigate}
                />
              )}
              {route.page === 'about' && (
                <AboutPage config={siteConfig} onNavigate={navigate} />
              )}
              {route.page === 'services' && <ServicesPage onNavigate={navigate} />}
              {route.page === 'service-detail' && (
                <ServiceDetailPage slug={route.slug} onNavigate={navigate} />
              )}
              {route.page === 'portfolio' && (
                <PortfolioPage
                  projects={publicProjects}
                  projectsLoaded={projectsLoaded}
                  onNavigate={navigate}
                />
              )}
              {route.page === 'project-detail' && (
                <ProjectDetailPage
                  projectId={route.id}
                  projects={publicProjects}
                  projectsLoaded={projectsLoaded}
                  onNavigate={navigate}
                />
              )}
              {route.page === 'process' && <ProcessPage onNavigate={navigate} />}
              {route.page === 'blog' && (
                <BlogPage initialSlug={route.slug} onNavigate={navigate} />
              )}
              {route.page === 'contact' && <ContactPage config={siteConfig} />}
              {route.page === 'quote' && <QuotePage config={siteConfig} />}
              {route.page === 'admin' && (
                <Suspense
                  fallback={
                    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-sm text-[var(--text-secondary)]">
                      <ForwardTSymbol className="h-9 w-auto animate-pulse motion-reduce:animate-none" />
                      <span>Loading Admin Console…</span>
                    </div>
                  }
                >
                  <AdminPage
                    config={siteConfig}
                    onConfigUpdated={(next) => setSiteConfig(next)}
                    onNavigate={navigate}
                  />
                </Suspense>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer config={siteConfig} onNavigate={navigate} />

        <FloatingContactButtons aboveChatWidget={route.page !== 'admin'} />

        {route.page !== 'admin' && (
          <AiChatbotWidget config={siteConfig} onNavigate={navigate} />
        )}
        </div>
      </ErrorBoundary>
    </ThemeProvider>
  );
}
