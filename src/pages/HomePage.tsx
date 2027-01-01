import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Mail, MapPin, MessageCircle, Star } from 'lucide-react';
import {
  ABOUT_IMAGE,
  PORTFOLIO_CATEGORIES,
  SAMPLE_TESTIMONIALS,
  SERVICES,
  TECHNOLOGIES,
  WHY_CHOOSE_US,
} from '../data/siteContent';
import type { PortfolioCategory, ProjectRecord, ProjectStatus, SiteConfig } from '../types/site';
import { filterAndSortProjects } from '../utils/projectValidation';
import { InquiryForm } from '../components/InquiryForm';

const CrystalCore3D = lazy(() =>
  import('../components/CrystalCore3D').then((m) => ({ default: m.CrystalCore3D })),
);
import {
  MagneticButton,
  ParticleField,
  Reveal,
  TiltCard,
  useMotionPreferences,
} from '../components/InteractiveMotion';
import { PortfolioCardVisual } from '../components/PortfolioCardVisual';
import { ProcessTimeline } from '../components/ProcessTimeline';
import { ServiceIcon } from '../components/ServiceIcon';

interface HomePageProps {
  config: SiteConfig;
  projects: ProjectRecord[];
  onNavigate: (path: string) => void;
}

const HOME_STATUS_BADGE: Record<ProjectStatus, string> = {
  Completed:
    'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  'In Progress':
    'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300',
  Upcoming:
    'border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300',
};

export function HomePage({ config, projects, onNavigate }: HomePageProps) {
  const { reduced, touch, isMobile } = useMotionPreferences();
  const useLightHero = isMobile || touch;
  const disableHeroParallax = reduced || isMobile || touch;
  const [selectedCategory, setSelectedCategory] = useState<PortfolioCategory>('All');
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroProgress, [0, 1], [0, 56]);
  const heroOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.35]);

  const hasLiveProjects = useMemo(
    () => projects.some((p) => !p.isSample),
    [projects],
  );

  const availableCategories = useMemo(() => {
    const present = new Set(projects.map((p) => p.category));
    return PORTFOLIO_CATEGORIES.filter((cat) => cat === 'All' || present.has(cat));
  }, [projects]);

  const filteredProjects = useMemo(
    () => filterAndSortProjects(projects, { category: selectedCategory }).slice(0, 6),
    [projects, selectedCategory],
  );

  return (
    <div className="relative">
      {/* HERO SECTION */}
      <section
        ref={heroRef}
        className="relative min-h-[min(100svh,900px)] flex items-center pt-28 pb-16 overflow-hidden"
      >
        <ParticleField />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -top-24 right-[-8%] h-[560px] w-[560px] rounded-full bg-[#7C3AED]/12 dark:bg-[#7C3AED]/18 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute bottom-0 left-[-10%] h-[420px] w-[420px] rounded-full bg-[#3B82F6]/10 dark:bg-[#3B82F6]/10 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none md:hidden absolute -top-24 right-[-20%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.18)_0%,rgba(124,58,237,0)_70%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1280px] w-full px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <motion.div
              style={disableHeroParallax ? undefined : { opacity: heroOpacity }}
              className="lg:col-span-7 space-y-7"
            >
              <motion.p
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="text-sm font-medium text-[var(--text-accent)] tracking-wide"
              >
                {config.companyName} · Software, AI & Creative Engineering
              </motion.p>

              <motion.h1
                initial={reduced ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="font-[var(--font-display)] text-[clamp(2.5rem,5.2vw,4.5rem)] font-semibold leading-[1.06] tracking-tight text-[var(--text-primary)]"
              >
                Building the Future Through{' '}
                <span className="bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#7C3AED] dark:from-[#A78BFA] dark:via-[#60A5FA] dark:to-[#A78BFA] bg-clip-text text-transparent">
                  Technology.
                </span>
              </motion.h1>

              <motion.p
                initial={reduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-xl text-base sm:text-lg text-[var(--text-muted)] leading-relaxed"
              >
                We transform ambitious ideas into powerful digital experiences through intelligent technology, creative design, and innovative solutions.
              </motion.p>

              <motion.div
                initial={reduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-4 pt-1"
              >
                <MagneticButton
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('services');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                    else onNavigate('/services');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-medium text-[#FAFAFA] shadow-[0_12px_32px_rgba(124,58,237,0.36)] hover:bg-[#6D28D9] transition-colors whitespace-nowrap"
                >
                  Explore Our Services
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>

                <a
                  href="/quote"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/quote');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-3.5 text-sm font-medium text-[var(--text-primary)] shadow-[var(--card-shadow)] hover:border-[#7C3AED]/60 dark:hover:border-[#A78BFA]/60 hover:bg-[#7C3AED]/6 dark:hover:bg-[#7C3AED]/10 transition-colors whitespace-nowrap"
                >
                  Let&apos;s Work Together
                  <ArrowUpRight className="h-4 w-4 text-[var(--text-accent)]" />
                </a>
              </motion.div>

              <motion.div
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.35 }}
                className="pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]"
              >
                <span>Web & Mobile Engineering</span>
                <span aria-hidden="true" className="text-[#7C3AED]">·</span>
                <span>AI Automation & Chatbots</span>
                <span aria-hidden="true" className="text-[#3B82F6]">·</span>
                <span>UI/UX, SEO & Growth</span>
              </motion.div>
            </motion.div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <motion.div
                style={disableHeroParallax ? undefined : { y: heroImageY }}
                initial={reduced || useLightHero ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full max-w-[480px] aspect-square flex items-center justify-center"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden md:block absolute inset-8 rounded-full bg-gradient-to-tr from-[#7C3AED]/16 via-[#3B82F6]/12 to-[#A78BFA]/16 dark:from-[#7C3AED]/24 dark:via-[#7C3AED]/18 dark:to-[#3B82F6]/14 blur-[75px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none md:hidden absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.22)_0%,rgba(59,130,246,0.08)_45%,transparent_72%)]"
                />
                {useLightHero ? (
                  <div
                    className={`relative z-10 w-[86%] max-w-[360px] aspect-square overflow-hidden rounded-[28px] bg-[#09090B] ring-1 ring-[#7C3AED]/25 shadow-[0_18px_40px_rgba(109,40,217,0.2)] dark:bg-transparent dark:ring-0 dark:shadow-none dark:rounded-none dark:mix-blend-lighten ${
                      reduced ? '' : 'animate-gentle-float'
                    }`}
                  >
                    <img
                      src="/brand/hero-crystal-mobile.webp"
                      alt="TRAVIX SOLUTIONS translucent Royal Purple digital crystal emblem"
                      width={480}
                      height={480}
                      decoding="async"
                      fetchPriority="high"
                      className="h-full w-full object-contain dark:[mask-image:radial-gradient(circle_at_center,black_54%,transparent_96%)] dark:[-webkit-mask-image:radial-gradient(circle_at_center,black_54%,transparent_96%)]"
                    />
                  </div>
                ) : (
                  <Suspense fallback={null}>
                    <CrystalCore3D className="z-10 md:drop-shadow-[0_24px_48px_rgba(109,40,217,0.22)] md:dark:drop-shadow-[0_0_52px_rgba(124,58,237,0.34)]" />
                  </Suspense>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* TECHNOLOGIES SECTION */}
      <section aria-label="Technologies we work with" className="border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <p className="text-xs font-medium text-[var(--text-muted)] shrink-0">
              Technologies & platforms we build with
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-wrap lg:items-center lg:justify-end gap-x-8 gap-y-4">
              {TECHNOLOGIES.map((tech) => (
                <span
                  key={tech}
                  className="font-[var(--font-display)] text-base font-medium tracking-tight text-[var(--text-secondary)] hover:text-[var(--text-accent)] transition-colors whitespace-nowrap"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="py-24 sm:py-28">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[var(--text-accent)] mb-3">Our Services</p>
              <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
                Everything You Need to Grow Digitally.
              </h2>
            </div>
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/services');
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-accent)] hover:text-[var(--text-primary)] transition-colors self-start md:self-auto whitespace-nowrap"
            >
              View All Services
              <ArrowRight className="h-4 w-4" />
            </a>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICES.map((service, idx) => (
              <Reveal key={service.slug} delay={idx * 0.05} className="h-full">
                <TiltCard
                  onClick={() => onNavigate(`/services/${service.slug}`)}
                  className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6 cursor-pointer transition-all hover:border-[#7C3AED]/35 dark:hover:border-[#A78BFA]/35 hover:shadow-[var(--card-shadow-hover)]"
                >
                  <div className="flex h-full flex-col">
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED]/15 to-[#3B82F6]/12 text-[var(--text-accent)] border border-[#7C3AED]/20 dark:border-[#7C3AED]/25">
                        <ServiceIcon name={service.iconName} className="h-5 w-5" />
                      </span>
                      <span className="font-[var(--font-mono)] text-xs text-[var(--text-subtle)]">
                        {service.index}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2.5">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed flex-1 mb-6">
                      {service.shortDescription}
                    </p>

                    <a
                      href={`/services/${service.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onNavigate(`/services/${service.slug}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-accent)] hover:text-[var(--text-primary)] transition-colors self-start"
                    >
                      Learn More
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="py-24 sm:py-28 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <Reveal className="lg:col-span-6">
              <div className="relative h-full min-h-[340px] rounded-2xl overflow-hidden border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)]">
                <img
                  src={ABOUT_IMAGE}
                  alt="TRAVIX SOLUTIONS software engineering, AI automation, and UI/UX design workspace in Lahore, Pakistan"
                  width={1200}
                  height={800}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#09090B]/35 via-transparent to-transparent dark:from-[#09090B]/70"
                />
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-sm font-medium text-[var(--text-accent)] mb-3">About Us</p>
                <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
                  Your Technology Partner for Digital Growth.
                </h2>
              </div>

              <p className="text-base text-[var(--text-muted)] leading-relaxed">
                {config.aboutSummary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-[var(--border-default)]">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">Our Mission</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    Build dependable, thoughtfully designed software and AI workflows that make everyday business operations faster and clearer.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">Our Vision</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    Give startups, entrepreneurs, and established teams direct access to world-class engineering and creative execution.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/about');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] shadow-[var(--card-shadow)] hover:border-[#7C3AED]/60 dark:hover:border-[#A78BFA]/60 hover:text-[var(--text-accent)] transition-colors"
                >
                  More About Our Team
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-24 sm:py-28 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <Reveal className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-[var(--text-accent)] mb-3">Why Choose Us</p>
            <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
              Built on Clarity, Craft, and Accountability.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_US.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.05} className="h-full">
                <TiltCard
                  maxTilt={3}
                  className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] shadow-[var(--card-shadow)] p-6 hover:border-[#7C3AED]/30 dark:hover:border-[#A78BFA]/30 hover:shadow-[var(--card-shadow-hover)] transition-all"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED]/15 to-[#3B82F6]/12 text-[var(--text-accent)] mb-4">
                    <ServiceIcon name={item.iconName} className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {item.description}
                  </p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PORTFOLIO SECTION */}
      <section id="portfolio" className="py-24 sm:py-28 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[var(--text-accent)] mb-3">Selected Work</p>
              <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
                {hasLiveProjects ? 'Featured & Recent Projects.' : 'Sample Projects & Concepts.'}
              </h2>
              <p className="mt-3 text-sm text-[var(--text-muted)]">
                {hasLiveProjects
                  ? 'Explore our latest delivered platforms, mobile apps, UI systems, and AI automations.'
                  : 'Illustrative sample projects showcasing our design and engineering direction. Add live projects anytime in the Admin Console.'}
              </p>
            </div>
            <a
              href="/portfolio"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/portfolio');
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-accent)] hover:text-[var(--text-primary)] self-start lg:self-auto whitespace-nowrap"
            >
              Open Full Portfolio
              <ArrowRight className="h-4 w-4" />
            </a>
          </Reveal>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2 mb-10"
          >
            {availableCategories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#7C3AED] text-[#FAFAFA] shadow-[0_8px_22px_rgba(124,58,237,0.3)]'
                      : 'border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-[var(--card-shadow)] hover:text-[var(--text-primary)] hover:border-[#7C3AED]/45 dark:hover:border-[#A78BFA]/40'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] overflow-hidden flex flex-col hover:border-[#7C3AED]/35 dark:hover:border-[#A78BFA]/35 hover:shadow-[var(--card-shadow-hover)] transition-all"
                >
                  <div className="relative">
                    <PortfolioCardVisual project={project} className="aspect-[4/3]" />
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/90 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                          <Star className="h-3 w-3 fill-current" />
                          Featured
                        </span>
                      )}
                      {project.isSample && (
                        <span className="rounded-md bg-[#09090B]/85 md:bg-[#09090B]/70 px-2 py-0.5 text-[11px] font-medium text-white md:backdrop-blur-sm">
                          Sample
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="text-xs text-[var(--text-accent)] font-medium truncate">
                        {project.category}
                      </p>
                      <span
                        className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium ${HOME_STATUS_BADGE[project.status]}`}
                      >
                        {project.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed flex-1 mb-5">
                      {project.shortDescription}
                    </p>
                    <a
                      href={`/projects/${encodeURIComponent(project.id)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/projects/${encodeURIComponent(project.id)}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--text-accent)] transition-colors self-start"
                    >
                      View Details
                      <ArrowUpRight className="h-4 w-4 text-[var(--text-accent)]" />
                    </a>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* WORKING PROCESS */}
      <section className="py-24 sm:py-28 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-sm font-medium text-[var(--text-accent)] mb-3">Our Working Process</p>
            <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
              From First Idea to Confident Launch.
            </h2>
          </Reveal>

          <ProcessTimeline />
        </div>
      </section>

      {/* TESTIMONIALS (clearly labeled sample) */}
      <section className="py-24 sm:py-28 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <Reveal className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-[var(--text-accent)] mb-3">Client Feedback</p>
            <h2 className="text-[clamp(1.9rem,3.2vw,2.5rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
              Sample Testimonials Preview.
            </h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Placeholder quotes provided to demonstrate layout until verified client reviews are added.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.06} className="h-full">
                <figure className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-7 flex flex-col justify-between">
                  <blockquote className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="border-t border-[var(--border-subtle)] pt-4">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{item.author}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{item.role}</p>
                    <p className="text-[11px] text-[var(--text-accent)] mt-2">{item.label}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-20 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <Reveal>
            <div
              className="relative overflow-hidden rounded-3xl border border-[#7C3AED]/20 dark:border-[#A78BFA]/25 shadow-[var(--cta-shadow)] px-7 py-14 sm:px-14 sm:py-16 text-center"
              style={{
                background:
                  'linear-gradient(135deg, var(--cta-surface-from), var(--cta-surface-via), var(--cta-surface-to))',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none hidden md:block absolute -top-24 left-1/2 -translate-x-1/2 h-[320px] w-[520px] rounded-full bg-gradient-to-r from-[#7C3AED]/18 to-[#3B82F6]/16 dark:from-[#7C3AED]/25 dark:to-[#3B82F6]/15 blur-[95px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none md:hidden absolute -top-20 left-1/2 -translate-x-1/2 h-[260px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.22)_0%,transparent_72%)]"
              />
              <div className="relative z-10 max-w-2xl mx-auto">
                <h2 className="text-[clamp(1.9rem,3.6vw,3rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-tight mb-4">
                  Have an Idea? Let&apos;s Build Something Amazing.
                </h2>
                <p className="text-base text-[var(--text-muted)] leading-relaxed mb-8">
                  Whether you need a website, mobile application, AI automation, or digital marketing, we&apos;re ready to help.
                </p>
                <MagneticButton
                  type="button"
                  onClick={() => onNavigate('/quote')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-7 py-3.5 text-sm font-medium text-[#FAFAFA] shadow-[0_12px_32px_rgba(124,58,237,0.38)] hover:bg-[#6D28D9] transition-colors"
                >
                  Start Your Project
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-24 sm:py-28 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <Reveal className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-sm font-medium text-[var(--text-accent)] mb-3">Contact Us</p>
                <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
                  Let&apos;s Create Something Extraordinary.
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                Tell us what you are planning. Share as much or as little as you know today — our team replies clearly with next steps and scope guidance.
              </p>

              <div className="space-y-4 pt-3 border-t border-[var(--border-default)] text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[var(--text-accent)] mt-1 shrink-0" />
                  <div>
                    <p className="text-[var(--text-primary)] font-medium">Email</p>
                    <a
                      href={`mailto:${config.contactEmail}`}
                      className="text-[var(--text-muted)] hover:text-[var(--text-accent)] transition-colors break-all"
                    >
                      {config.contactEmail}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="h-4 w-4 text-[#25D366] mt-1 shrink-0" />
                  <div>
                    <p className="text-[var(--text-primary)] font-medium">WhatsApp</p>
                    <div className="flex flex-col gap-0.5 mt-0.5">
                      <a
                        href="https://wa.me/923426434356"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-[var(--font-mono)] text-[13px] text-[var(--text-muted)] hover:text-[#25D366] transition-colors"
                      >
                        +923426434356
                      </a>
                      <a
                        href="https://wa.me/923258249712"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-[var(--font-mono)] text-[13px] text-[var(--text-muted)] hover:text-[#25D366] transition-colors"
                      >
                        +923258249712
                      </a>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[var(--text-accent)] mt-1 shrink-0" />
                  <div>
                    <p className="text-[var(--text-primary)] font-medium">Working Hours & Model</p>
                    <p className="text-[var(--text-muted)]">{config.location}</p>
                    <p className="text-xs text-[var(--text-subtle)] mt-0.5">{config.officeHours}</p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-7">
              <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6 sm:p-8">
                <InquiryForm
                  source="contact"
                  whatsappNumber={config.whatsappNumber}
                  companyName={config.companyName}
                  compact
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

    </div>
  );
}
