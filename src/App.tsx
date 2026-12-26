import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import { DEFAULT_SITE_CONFIG, PORTFOLIO_PROJECTS, SERVICES } from './data/siteContent';
import { fetchSiteConfig, subscribePublishedProjects, testConnection } from './lib/firebase';
import type { PageRoute, ProjectRecord, SiteConfig } from './types/site';
import { sampleProjectToRecord } from './utils/projectValidation';
import { AiChatbotWidget } from './components/AiChatbotWidget';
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
import { AdminPage } from './pages/AdminPage';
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

function parseRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/services') return { page: 'services' };
  if (clean.startsWith('/services/')) {
    const slug = clean.slice('/services/'.length);
    return { page: 'service-detail', slug };
  }
  if (clean === '/portfolio') return { page: 'portfolio' };
  if (clean.startsWith('/projects/')) {
    const id = decodeURIComponent(clean.slice('/projects/'.length)).trim();
    if (id) return { page: 'project-detail', id };
  }
  if (clean === '/process') return { page: 'process' };
  if (clean === '/blog') return { page: 'blog' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/quote') return { page: 'quote' };
  if (clean === '/admin') return { page: 'admin' };
  return { page: 'home' };
}

function getPageTitle(
  route: PageRoute,
  companyName: string,
  projects: ProjectRecord[],
): string {
  switch (route.page) {
    case 'home':
      return `Travix Solutions | Web & Software Development Agency`;

    case 'about':
      return `About Travix Solutions | Our Technology Agency`;

    case 'services':
      return `Web, App & AI Development Services | Travix Solutions`;

    case 'service-detail': {
      const svc = SERVICES.find((s) => s.slug === route.slug);
      return `${svc ? svc.title : 'Technology Services'} | Travix Solutions`;
    }

    case 'portfolio':
      return `Our Portfolio | Web & Software Projects | Travix Solutions`;

    case 'project-detail': {
      const proj = projects.find((p) => p.id === route.id);
      return `${proj ? proj.title : 'Project Details'} | Travix Solutions`;
    }

    case 'process':
      return `Our Development Process | Travix Solutions`;

    case 'blog':
      return `Technology & Development Blog | Travix Solutions`;

    case 'contact':
      return `Contact Travix Solutions | Start Your Project`;

    case 'quote':
      return `Request a Project Quote | Travix Solutions`;

    case 'admin':
      return `Admin Console | Travix Solutions`;
  }
}

function getPageDescription(route: PageRoute, projects: ProjectRecord[]): string {
  switch (route.page) {
    case 'home':
      return 'Travix Solutions offers web development, custom software, mobile apps, and AI solutions worldwide.';
    case 'about':
      return 'Learn about Travix Solutions and our international technology services.';
    case 'services':
      return 'Explore our web development, app development, AI automation, chatbot, SEO, and design services.';
    case 'service-detail': {
      const service = SERVICES.find((s) => s.slug === route.slug);
      return service?.shortDescription || 'Explore our technology services.';
    }
    case 'portfolio':
      return 'Explore web development, mobile app, AI automation, and design projects.';
    case 'project-detail': {
      const project = projects.find((p) => p.id === route.id);
      return project?.shortDescription || 'Explore our project details.';
    }
    case 'process':
      return 'Discover our process for planning, designing, developing, and launching digital products.';
    case 'blog':
      return 'Read web development, technology, AI automation, and digital growth articles.';
    case 'contact':
      return 'Contact Travix Solutions to discuss your website, software, or AI project.';
    case 'quote':
      return 'Request a custom quote for web development, software, mobile apps, and AI solutions.';
    case 'admin':
      return 'Travix Solutions administration dashboard.';
  }
}
export default function App() {
  const { reduced } = useMotionPreferences();
  const [route, setRoute] = useState<PageRoute>(() => parseRoute(window.location.pathname));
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
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
  const title = getPageTitle(route, siteConfig.companyName, publicProjects);
  const description = getPageDescription(route, publicProjects);

  document.title = title;

  let meta = document.querySelector('meta[name="description"]');

  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'description');
    document.head.appendChild(meta);
  }

  meta.setAttribute('content', description);
    let canonical = document.querySelector('link[rel="canonical"]');

if (!canonical) {
  canonical = document.createElement('link');
  canonical.setAttribute('rel', 'canonical');
  document.head.appendChild(canonical);
}

canonical.setAttribute(
  'href',
  window.location.origin + window.location.pathname
);
}, [route, siteConfig.companyName, publicProjects]);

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
    setRoute(parseRoute(pathOnly));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const routeKey =
    route.page === 'service-detail'
      ? `${route.page}-${route.slug}`
      : route.page === 'project-detail'
        ? `${route.page}-${route.id}`
        : route.page;

  return (
    <ThemeProvider>
      <ErrorBoundary>
        <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-x-clip">
        <ScrollProgressBar />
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
              {route.page === 'blog' && <BlogPage />}
              {route.page === 'contact' && <ContactPage config={siteConfig} />}
              {route.page === 'quote' && <QuotePage config={siteConfig} />}
              {route.page === 'admin' && (
                <AdminPage
                  config={siteConfig}
                  onConfigUpdated={(next) => setSiteConfig(next)}
                  onNavigate={navigate}
                />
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
