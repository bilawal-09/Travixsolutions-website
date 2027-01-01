import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Github,
  Loader2,
  Star,
  X,
} from 'lucide-react';
import { fetchProjectById } from '../lib/firebase';
import type { ProjectRecord, ProjectStatus } from '../types/site';
import {
  formatCompletionDate,
  isSafeHttpUrl,
} from '../utils/projectValidation';
import { PortfolioCardVisual } from '../components/PortfolioCardVisual';

interface ProjectDetailPageProps {
  projectId: string;
  projects: ProjectRecord[];
  projectsLoaded: boolean;
  onNavigate: (path: string) => void;
}

const STATUS_CLASS: Record<ProjectStatus, string> = {
  Completed:
    'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  'In Progress':
    'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300',
  Upcoming:
    'border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300',
};

export function ProjectDetailPage({
  projectId,
  projects,
  projectsLoaded,
  onNavigate,
}: ProjectDetailPageProps) {
  const fromList = useMemo(
    () => projects.find((p) => p.id === projectId) || null,
    [projects, projectId],
  );
  const [fetched, setFetched] = useState<ProjectRecord | null>(null);
  const [fetching, setFetching] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const project = fromList || fetched;

  useEffect(() => {
    setActiveIdx(0);
    setLightboxOpen(false);
    if (fromList || !projectsLoaded) return;
    let active = true;
    setFetching(true);
    void fetchProjectById(projectId)
      .then((res) => {
        if (active) setFetched(res);
      })
      .catch(() => {
        if (active) setFetched(null);
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [projectId, fromList, projectsLoaded]);

  const gallery = useMemo(() => {
    if (!project) return [];
    const unique: string[] = [];
    const pushUnique = (u?: string) => {
      if (!u || !u.trim()) return;
      if (!unique.includes(u)) unique.push(u);
    };
    pushUnique(project.thumbnailUrl);
    for (const img of project.images || []) pushUnique(img);
    return unique;
  }, [project]);

  const related = useMemo(() => {
    if (!project) return [];
    return projects
      .filter((p) => p.id !== project.id)
      .sort((a, b) => {
        const aSame = a.category === project.category ? 1 : 0;
        const bSame = b.category === project.category ? 1 : 0;
        if (aSame !== bSame) return bSame - aSame;
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return 0;
      })
      .slice(0, 3);
  }, [project, projects]);

  useEffect(() => {
    if (!lightboxOpen || gallery.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i + 1) % gallery.length);
      if (e.key === 'ArrowLeft') setActiveIdx((i) => (i - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, gallery.length]);

  if ((!projectsLoaded && !project) || fetching) {
    return (
      <div className="min-h-screen pt-36 pb-24 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--text-accent)]" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen pt-36 pb-24 px-5 text-center space-y-5">
        <h1 className="text-3xl font-semibold text-[var(--text-primary)]">Project Not Found</h1>
        <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
          This project may have been removed or moved back to draft status.
        </p>
        <a
          href="/portfolio"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/portfolio');
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#6D28D9]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </a>
      </div>
    );
  }

  const hasLiveDemo = Boolean(project.liveDemoUrl && isSafeHttpUrl(project.liveDemoUrl));
  const hasGithub = Boolean(project.githubUrl && isSafeHttpUrl(project.githubUrl));
  const paragraphs = project.fullDescription
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Back link */}
        <a
          href="/portfolio"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/portfolio');
          }}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-accent)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </a>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[var(--border-subtle)]">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
              <span className="rounded-md border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-2.5 py-1 text-[var(--text-accent)]">
                {project.category}
              </span>
              <span className={`rounded-md border px-2.5 py-1 ${STATUS_CLASS[project.status]}`}>
                {project.status}
              </span>
              {project.featured && (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-400/12 px-2.5 py-1 text-amber-600 dark:text-amber-300">
                  <Star className="h-3 w-3 fill-current" />
                  Featured
                </span>
              )}
              {project.completionDate && (
                <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatCompletionDate(project.completionDate)}
                </span>
              )}
            </div>

            <h1 className="font-[var(--font-display)] text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-tight tracking-tight text-[var(--text-primary)]">
              {project.title}
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
              {project.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {hasLiveDemo && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(124,58,237,0.3)] hover:brightness-105 transition-all"
              >
                <ExternalLink className="h-4 w-4" />
                Live Demo
              </a>
            )}
            {hasGithub && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] shadow-[var(--card-shadow)] hover:border-[#7C3AED]/50 hover:text-[var(--text-accent)] transition-colors"
              >
                <Github className="h-4 w-4" />
                GitHub Repository
              </a>
            )}
          </div>
        </div>

        {/* Cover & Gallery */}
        <div className="mt-10 space-y-4">
          {gallery.length > 0 ? (
            <>
              <div className="group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] aspect-[16/9]">
                <img
                  src={gallery[activeIdx] || gallery[0]}
                  alt={`${project.title} — ${project.category} screenshot ${activeIdx + 1} by TRAVIX SOLUTIONS`}
                  width={1280}
                  height={720}
                  loading="eager"
                  decoding="async"
                  onClick={() => setLightboxOpen(true)}
                  className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                />
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous screenshot"
                      onClick={() => setActiveIdx((i) => (i - 1 + gallery.length) % gallery.length)}
                      className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#09090B]/75 md:bg-[#09090B]/65 text-white border border-white/15 md:backdrop-blur-md hover:bg-[#09090B]/85 transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next screenshot"
                      onClick={() => setActiveIdx((i) => (i + 1) % gallery.length)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#09090B]/75 md:bg-[#09090B]/65 text-white border border-white/15 md:backdrop-blur-md hover:bg-[#09090B]/85 transition-colors"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-3">
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`View screenshot ${idx + 1}`}
                      className={`overflow-hidden rounded-xl border-2 aspect-[4/3] transition-all ${
                        activeIdx === idx
                          ? 'border-[#7C3AED] dark:border-[#A78BFA] shadow-[0_0_0_2px_rgba(124,58,237,0.2)]'
                          : 'border-[var(--border-subtle)] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${project.title} — ${project.category} thumbnail ${idx + 1} by TRAVIX SOLUTIONS`}
                        width={240}
                        height={180}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] shadow-[var(--card-shadow)]">
              <PortfolioCardVisual project={project} className="aspect-[16/9]" />
            </div>
          )}
        </div>

        {/* Details Grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-10">
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
                Project Overview
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                {paragraphs.map((p, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {p}
                  </p>
                ))}
              </div>
            </section>

            {project.features && project.features.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
                  Key Features
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.features.map((feat, idx) => (
                    <li
                      key={`${feat}-${idx}`}
                      className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-secondary)] shadow-[var(--card-shadow)]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[var(--text-accent)] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            {project.technologies && project.technologies.length > 0 && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--card-shadow)] space-y-4">
                <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <Code2 className="h-4 w-4 text-[var(--text-accent)]" />
                  Technologies & Tools
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-[#7C3AED]/25 bg-gradient-to-br from-[#7C3AED]/8 via-[var(--bg-surface)] to-[#3B82F6]/8 p-6 shadow-[var(--card-shadow)] space-y-4">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Interested in a similar project?
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Tell us about your goals, timeline, and required features. Our team will reply with a tailored plan.
              </p>
              <a
                href="/quote"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/quote');
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] px-5 py-3 text-sm font-semibold text-white hover:brightness-105 transition-all"
              >
                Start Your Project
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </aside>
        </div>

        {/* Related projects */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[var(--border-subtle)] space-y-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
                More Projects
              </h2>
              <a
                href="/portfolio"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/portfolio');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-accent)] hover:text-[var(--text-primary)]"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <article
                  key={item.id}
                  className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] overflow-hidden flex flex-col hover:border-[#7C3AED]/35 hover:shadow-[var(--card-shadow-hover)] transition-all"
                >
                  <PortfolioCardVisual project={item} className="aspect-[4/3]" />
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-xs font-medium text-[var(--text-accent)] mb-1.5">
                      {item.category}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--text-primary)] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] line-clamp-2 flex-1 mb-4">
                      {item.shortDescription}
                    </p>
                    <a
                      href={`/projects/${encodeURIComponent(item.id)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/projects/${encodeURIComponent(item.id)}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--text-accent)] self-start"
                    >
                      View Details
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-accent)]" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && gallery[activeIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm md:backdrop-blur-md"
          >
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={gallery[activeIdx]}
              alt={`${project.title} — ${project.category} full resolution preview`}
              decoding="async"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
