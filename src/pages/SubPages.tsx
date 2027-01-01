import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  ABOUT_IMAGE,
  BLOG_POSTS,
  PORTFOLIO_CATEGORIES,
  SERVICES,
  TECHNOLOGIES,
  WHY_CHOOSE_US,
} from '../data/siteContent';
import type {
  BlogPost,
  PortfolioCategory,
  ProjectRecord,
  ProjectStatus,
  SiteConfig,
} from '../types/site';
import { filterAndSortProjects } from '../utils/projectValidation';
import { formatWhatsAppUrl } from '../utils/validation';
import { InquiryForm } from '../components/InquiryForm';
import { Reveal, TiltCard } from '../components/InteractiveMotion';
import { PortfolioCardVisual } from '../components/PortfolioCardVisual';
import { ProcessTimeline } from '../components/ProcessTimeline';
import { ServiceIcon } from '../components/ServiceIcon';

function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="relative pt-36 pb-16 border-b border-[var(--border-subtle)] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute -top-24 left-1/3 h-[380px] w-[520px] rounded-full bg-gradient-to-r from-[#7C3AED]/12 to-[#3B82F6]/10 dark:from-[#7C3AED]/16 dark:to-[#3B82F6]/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none md:hidden absolute -top-20 left-1/4 h-[260px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.16)_0%,transparent_72%)]"
      />
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8">
        <p className="text-sm font-medium text-[var(--text-accent)] mb-3">{eyebrow}</p>
        <h1 className="font-[var(--font-display)] text-[clamp(2.2rem,4.5vw,3.75rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.08] max-w-3xl">
          {title}
        </h1>
        <p className="mt-5 text-base sm:text-lg text-[var(--text-muted)] max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>
    </section>
  );
}

export function AboutPage({
  config,
  onNavigate,
}: {
  config: SiteConfig;
  onNavigate: (path: string) => void;
}) {
  return (
    <div>
      <PageHeader
        eyebrow="About Us"
        title="Your Technology Partner for Digital Growth."
        description={config.aboutSummary}
      />

      <section className="py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <Reveal className="lg:col-span-6">
            <div className="h-full min-h-[340px] rounded-2xl overflow-hidden border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)]">
              <img
                src={ABOUT_IMAGE}
                alt="TRAVIX SOLUTIONS engineering and creative studio workspace in Lahore, Pakistan"
                width={1200}
                height={800}
                referrerPolicy="no-referrer"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] tracking-tight">
              Strategy, Design, Engineering, and AI Under One Roof.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              Businesses often lose momentum coordinating separate freelancers for UI/UX, web builds, mobile apps, content writing, SEO, and automation. We unite those disciplines into a single transparent workflow so every screen, line of copy, and automated pipeline reinforces your goals.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[var(--border-default)]">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">Mission</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Deliver practical, maintainable digital products and AI systems built around real business needs.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">Vision</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Serve startups, entrepreneurs, and organizations globally with thoughtful design and reliable engineering.
                </p>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="/quote"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/quote');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-medium text-[#FAFAFA] hover:bg-[#6D28D9] transition-colors"
              >
                Start a Conversation
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="/services"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/services');
                }}
                className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] shadow-[var(--card-shadow)] hover:border-[#7C3AED]/50 dark:hover:border-[#A78BFA]/50 transition-colors"
              >
                Explore Services
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-20 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] tracking-tight mb-10">
            Why Teams Work With Us
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_US.map((item) => (
              <TiltCard
                key={item.title}
                maxTilt={3}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED]/15 to-[#3B82F6]/12 text-[var(--text-accent)] mb-4">
                  <ServiceIcon name={item.iconName} className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">{item.title}</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.description}</p>
              </TiltCard>
            ))}
          </div>
          <div className="mt-12 pt-8 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-8 gap-y-3">
            <span className="text-xs font-medium text-[var(--text-accent)]">Core Stack</span>
            {TECHNOLOGIES.map((t) => (
              <span key={t} className="text-sm text-[var(--text-secondary)] font-[var(--font-display)]">
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function ServicesPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div>
      <PageHeader
        eyebrow="Services"
        title="Eight Capabilities Built to Work Together."
        description="Explore each service in detail to see what problems it solves, how we execute, and how it supports your digital growth."
      />

      <section className="py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((service, idx) => (
            <Reveal key={service.slug} delay={idx * 0.04} className="h-full">
              <TiltCard
                onClick={() => onNavigate(`/services/${service.slug}`)}
                className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-7 cursor-pointer hover:border-[#7C3AED]/35 dark:hover:border-[#A78BFA]/35 hover:shadow-[var(--card-shadow-hover)] transition-all"
              >
                <div className="flex h-full flex-col">
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED]/15 to-[#3B82F6]/12 text-[var(--text-accent)] border border-[#7C3AED]/20 dark:border-[#7C3AED]/25">
                      <ServiceIcon name={service.iconName} className="h-5 w-5" />
                    </span>
                    <span className="font-[var(--font-mono)] text-xs text-[var(--text-muted)]">
                      {service.index}
                    </span>
                  </div>
                  <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-2.5">{service.title}</h2>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-5">
                    {service.shortDescription}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6 text-sm text-[var(--text-secondary)] flex-1">
                    {service.subServices.map((sub) => (
                      <li key={sub} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[var(--text-accent)] shrink-0" />
                        <span>{sub}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={`/services/${service.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onNavigate(`/services/${service.slug}`);
                    }}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-accent)] hover:text-[var(--text-primary)] self-start"
                  >
                    View Service Details
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ServiceDetailPage({
  slug,
  onNavigate,
}: {
  slug: string;
  onNavigate: (path: string) => void;
}) {
  const service = SERVICES.find((s) => s.slug === slug) || SERVICES[0];
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const otherServices = SERVICES.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <div>
      <section className="relative pt-32 pb-16 border-b border-[var(--border-subtle)] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -top-24 right-1/4 h-[380px] w-[520px] rounded-full bg-gradient-to-r from-[#7C3AED]/12 to-[#3B82F6]/10 dark:from-[#7C3AED]/16 dark:to-[#3B82F6]/10 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none md:hidden absolute -top-20 right-1/4 h-[260px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.16)_0%,transparent_72%)]"
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8">
          <a
            href="/services"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/services');
            }}
            className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            All Services
          </a>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3 mb-4">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED]/15 to-[#3B82F6]/12 text-[var(--text-accent)] border border-[#7C3AED]/20 dark:border-[#7C3AED]/25">
                  <ServiceIcon name={service.iconName} className="h-5 w-5" />
                </span>
                <span className="font-[var(--font-mono)] text-xs text-[var(--text-accent)]">
                  Service {service.index}
                </span>
              </div>
              <h1 className="font-[var(--font-display)] text-[clamp(2.2rem,4.5vw,3.75rem)] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.08]">
                {service.title}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
                {service.overview}
              </p>
            </div>

            <a
              href={`/quote?service=${encodeURIComponent(service.title)}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/quote?service=${encodeURIComponent(service.title)}`);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-medium text-[#FAFAFA] shadow-[0_12px_28px_rgba(124,58,237,0.34)] hover:bg-[#6D28D9] transition-colors shrink-0 self-start lg:self-auto"
            >
              Get a Quote
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-7">
              <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-5">What We Solve</h2>
              <ul className="space-y-3.5 text-sm text-[var(--text-muted)] leading-relaxed">
                {service.problemsSolved.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--text-accent)] shrink-0" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-7">
              <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-5">Key Features</h2>
              <ul className="space-y-3.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                {service.features.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-[var(--text-accent)] mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-4">
                Included Capabilities
              </h2>
              <ul className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                {service.subServices.map((sub) => (
                  <li key={sub} className="py-3.5 text-sm text-[var(--text-secondary)] flex items-center justify-between">
                    <span>{sub}</span>
                    <Check className="h-4 w-4 text-[var(--text-accent)]" />
                  </li>
                ))}
              </ul>

              <h3 className="text-lg font-semibold text-[var(--text-primary)] mt-8 mb-3">Key Benefits</h3>
              <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
                {service.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <span className="text-[var(--text-accent)]">·</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-5">
                Our Working Approach
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {service.approach.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-5"
                  >
                    <p className="font-[var(--font-mono)] text-xs text-[var(--text-accent)] mb-2">
                      {item.step}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-5">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-[var(--border-default)] border-y border-[var(--border-default)]">
              {service.faqs.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={faq.question} className="py-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-4 text-left text-base font-medium text-[var(--text-primary)]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--text-accent)] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                          className="pt-3 text-sm text-[var(--text-muted)] leading-relaxed"
                        >
                          {faq.answer}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--border-subtle)]">
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-6">Explore Other Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {otherServices.map((other) => (
                <a
                  key={other.slug}
                  href={`/services/${other.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/services/${other.slug}`);
                  }}
                  className="block rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-5 text-left hover:border-[#7C3AED]/35 dark:hover:border-[#A78BFA]/35 transition-colors"
                >
                  <p className="font-[var(--font-mono)] text-xs text-[var(--text-accent)] mb-2">{other.index}</p>
                  <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">{other.title}</h3>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2">{other.shortDescription}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const PORTFOLIO_STATUS_CLASS: Record<ProjectStatus, string> = {
  Completed:
    'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  'In Progress':
    'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300',
  Upcoming:
    'border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300',
};

export function PortfolioPage({
  projects,
  projectsLoaded,
  onNavigate,
}: {
  projects: ProjectRecord[];
  projectsLoaded: boolean;
  onNavigate: (path: string) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<PortfolioCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const hasLiveProjects = useMemo(
    () => projects.some((p) => !p.isSample),
    [projects],
  );

  const featuredProjects = useMemo(
    () => projects.filter((p) => p.featured),
    [projects],
  );

  const filtered = useMemo(
    () =>
      filterAndSortProjects(projects, {
        category: selectedCategory,
        search: searchQuery,
      }),
    [projects, selectedCategory, searchQuery],
  );

  const showFeaturedSection =
    selectedCategory === 'All' && !searchQuery.trim() && featuredProjects.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow="Portfolio"
        title={
          hasLiveProjects
            ? 'Projects Built Across Web, Mobile, Design, and AI.'
            : 'Sample Work Across Web, Mobile, Design, and AI.'
        }
        description={
          hasLiveProjects
            ? 'Browse our published case studies and ongoing builds. Filter by category or search by project title, feature, or technology stack.'
            : 'Illustrative concept projects built to show how we structure interfaces, workflows, and digital products. Add live projects anytime from the Admin Console.'
        }
      />

      <section className="py-16">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-14">
          {/* Search + Category Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
              {PORTFOLIO_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === category
                      ? 'bg-[#7C3AED] text-[#FAFAFA] shadow-[0_8px_20px_rgba(124,58,237,0.3)]'
                      : 'border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-[var(--card-shadow)] hover:text-[var(--text-primary)] hover:border-[#7C3AED]/45'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects or tech..."
                aria-label="Search portfolio projects"
                className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-[var(--card-shadow)] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          {!projectsLoaded && projects.length === 0 ? (
            <div className="py-16 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--text-accent)]" />
            </div>
          ) : (
            <>
              {/* Separate Featured Projects Section */}
              {showFeaturedSection && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-300 border border-amber-500/25">
                      <Star className="h-4 w-4 fill-current" />
                    </span>
                    <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
                      Featured Projects
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {featuredProjects.slice(0, 4).map((project) => (
                      <article
                        key={`featured-${project.id}`}
                        className="group rounded-2xl border border-[#7C3AED]/25 bg-[var(--bg-surface)] shadow-[var(--card-shadow)] overflow-hidden flex flex-col sm:flex-row hover:border-[#7C3AED]/50 hover:shadow-[var(--card-shadow-hover)] transition-all"
                      >
                        <div className="relative sm:w-[46%] shrink-0">
                          <PortfolioCardVisual
                            project={project}
                            className="aspect-[4/3] sm:aspect-auto sm:h-full"
                          />
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-md bg-amber-500/90 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                            <Star className="h-3 w-3 fill-current" />
                            Featured
                          </span>
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <p className="text-xs text-[var(--text-accent)] font-medium truncate">
                              {project.category}
                            </p>
                            <span
                              className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium ${PORTFOLIO_STATUS_CLASS[project.status]}`}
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
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--text-accent)] self-start"
                          >
                            View Details
                            <ArrowUpRight className="h-4 w-4 text-[var(--text-accent)]" />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* All / Filtered Projects */}
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
                    {selectedCategory === 'All' && !searchQuery.trim()
                      ? 'All Projects'
                      : `Matching Projects (${filtered.length})`}
                  </h2>
                  {(selectedCategory !== 'All' || searchQuery.trim()) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('All');
                        setSearchQuery('');
                      }}
                      className="text-xs font-medium text-[var(--text-accent)] hover:underline"
                    >
                      Clear filters
                    </button>
                  )}
                </div>

                {filtered.length === 0 ? (
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center space-y-3 shadow-[var(--card-shadow)]">
                    <p className="text-base font-medium text-[var(--text-primary)]">
                      No projects match your current search or category.
                    </p>
                    <p className="text-sm text-[var(--text-muted)]">
                      Try clearing your search term or selecting a different category.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map((project) => (
                      <article
                        key={project.id}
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
                              className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium ${PORTFOLIO_STATUS_CLASS[project.status]}`}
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
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--text-accent)] self-start"
                          >
                            View Details
                            <ArrowUpRight className="h-4 w-4 text-[var(--text-accent)]" />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export function ProcessPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div>
      <PageHeader
        eyebrow="Our Process"
        title="A Clear Six-Step Delivery Workflow."
        description="Every engagement follows the same disciplined rhythm — keeping scope, design, engineering, testing, and launch predictable."
      />
      <section className="py-20">
        <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
          <ProcessTimeline />
          <div className="mt-16 text-center">
            <a
              href="/quote"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/quote');
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-medium text-[#FAFAFA] hover:bg-[#6D28D9] transition-colors"
            >
              Start Step 01 — Discovery
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export function BlogPage({
  initialSlug,
  onNavigate,
}: {
  initialSlug?: string;
  onNavigate?: (path: string) => void;
} = {}) {
  const [activePost, setActivePost] = useState<BlogPost | null>(() =>
    initialSlug ? BLOG_POSTS.find((p) => p.id === initialSlug) || null : null,
  );

  useEffect(() => {
    if (!initialSlug) {
      setActivePost(null);
      return;
    }
    setActivePost(BLOG_POSTS.find((p) => p.id === initialSlug) || null);
  }, [initialSlug]);

  const openPost = (post: BlogPost) => {
    setActivePost(post);
    if (onNavigate) onNavigate(`/blog/${post.id}`);
  };

  const closePost = () => {
    setActivePost(null);
    if (onNavigate && initialSlug) onNavigate('/blog');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Blog & Notes"
        title="Practical Guides on Web, AI, and Design."
        description="Sample editorial articles explaining how we approach scoping, automation, search foundations, and product craft."
      />
      <section className="py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-7 flex flex-col hover:border-[#7C3AED]/35 dark:hover:border-[#A78BFA]/35 hover:shadow-[var(--card-shadow-hover)] transition-all"
            >
              <p className="text-xs text-[var(--text-accent)] font-medium mb-3">
                {post.category} · {post.readTime}
              </p>
              <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-3 leading-snug">
                {post.title}
              </h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed flex-1 mb-6">
                {post.excerpt}
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
                <span className="text-xs text-[var(--text-muted)]">{post.date}</span>
                <a
                  href={`/blog/${post.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    openPost(post);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-accent)] hover:text-[var(--text-primary)]"
                >
                  Read Article
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {activePost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[var(--bg-modal-backdrop)] backdrop-blur-sm md:backdrop-blur-md p-4"
            onClick={closePost}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activePost.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[0_32px_90px_rgba(15,23,42,0.28)] dark:shadow-[0_32px_90px_rgba(0,0,0,0.8)] p-7 sm:p-9 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-xs text-[var(--text-accent)] font-medium">
                  {activePost.category} · {activePost.date} · {activePost.readTime}
                </p>
                <button
                  type="button"
                  onClick={closePost}
                  aria-label="Close article"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-tight">
                {activePost.title}
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                {activePost.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ContactPage({ config }: { config: SiteConfig }) {
  return (
    <div>
      <PageHeader
        eyebrow="Contact Us"
        title="Let's Create Something Extraordinary."
        description="Send us your questions, project scope, or partnership idea. You can also reach us directly via WhatsApp."
      />
      <section className="py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="sr-only">Contact Details</h2>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[var(--text-accent)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Email</p>
                  <a
                    href={`mailto:${config.contactEmail}`}
                    className="text-[var(--text-muted)] hover:text-[var(--text-accent)] break-all"
                  >
                    {config.contactEmail}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageCircle className="h-5 w-5 text-[#25D366] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[var(--text-primary)]">WhatsApp</p>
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
                <MapPin className="h-5 w-5 text-[var(--text-accent)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Location</p>
                  <p className="text-[var(--text-muted)]">{config.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-[var(--text-accent)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Office Hours</p>
                  <p className="text-[var(--text-muted)]">{config.officeHours}</p>
                </div>
              </div>
              <a
                href={formatWhatsAppUrl(
                  config.whatsappNumber,
                  `Hi ${config.companyName}, I would like to discuss a project.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#7C3AED]/35 bg-[#7C3AED]/10 dark:bg-[#7C3AED]/15 px-4 py-3 text-sm font-medium text-[var(--text-accent)] hover:bg-[#7C3AED]/18 dark:hover:bg-[#7C3AED]/25 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Direct WhatsApp Contact
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6 sm:p-8">
              <InquiryForm
                source="contact"
                whatsappNumber={config.whatsappNumber}
                companyName={config.companyName}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function QuotePage({ config }: { config: SiteConfig }) {
  const params = new URLSearchParams(window.location.search);
  const preselectedService = params.get('service') || '';

  return (
    <div>
      <PageHeader
        eyebrow="Get a Quote"
        title="Request a Tailored Project Proposal."
        description="Tell us what you are building, your preferred service, and an approximate budget range so we can respond with practical recommendations and a realistic timeline."
      />
      <section className="py-20">
        <div className="mx-auto max-w-[1000px] px-5 sm:px-8">
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6 sm:p-10">
            <InquiryForm
              source="quote"
              defaultService={preselectedService}
              whatsappNumber={config.whatsappNumber}
              companyName={config.companyName}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
