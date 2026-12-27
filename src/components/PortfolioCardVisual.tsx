import { useState } from 'react';
import { Bot, Layers, MessageSquare, TrendingUp } from 'lucide-react';
import type { PortfolioProject, ProjectRecord } from '../types/site';

type VisualProject = PortfolioProject | ProjectRecord;

function getImageSrc(project: VisualProject): string {
  if ('thumbnailUrl' in project) {
    return project.thumbnailUrl || project.images?.[0] || '';
  }
  return project.imageUrl || '';
}

export function PortfolioCardVisual({
  project,
  className = '',
}: {
  project: VisualProject;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = getImageSrc(project);

  if (src && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[var(--bg-secondary)] ${className}`}>
        <img
          src={src}
          alt={`${project.title} — ${project.category} project by TRAVIX SOLUTIONS`}
          width={800}
          height={600}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/35 via-transparent to-transparent dark:from-[#09090B]/80 dark:via-[#09090B]/15"
        />
      </div>
    );
  }

  if (project.visualVariant === 'chatbot') {
    return (
      <div
        className={`relative overflow-hidden bg-[#EEF2FF] dark:bg-[#0D0D12] flex items-center justify-center p-6 ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(124,58,237,0.18),transparent_58%)] dark:bg-[radial-gradient(circle_at_30%_25%,rgba(124,58,237,0.28),transparent_58%)]"
        />
        <div className="relative w-full max-w-[260px] space-y-2.5 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
          <div className="flex items-start gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#7C3AED]/15 dark:bg-[#7C3AED]/25 text-[var(--text-accent)]">
              <Bot className="h-3.5 w-3.5" />
            </span>
            <div className="rounded-xl rounded-tl-sm border border-[var(--border-default)] bg-[var(--bg-surface)] dark:bg-[#16161D] px-3 py-2 text-[11px] text-[var(--text-primary)] shadow-sm dark:shadow-none">
              How can I help with your web or AI project?
            </div>
          </div>
          <div className="flex justify-end">
            <div className="rounded-xl rounded-tr-sm bg-[#7C3AED] px-3 py-2 text-[11px] text-[#FAFAFA] shadow-sm">
              مجھے اپنی کمپنی کے لیے ویب سائٹ چاہیے
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#7C3AED]/15 dark:bg-[#7C3AED]/25 text-[var(--text-accent)]">
              <MessageSquare className="h-3.5 w-3.5" />
            </span>
            <div className="rounded-xl rounded-tl-sm border border-[#7C3AED]/25 dark:border-[#A78BFA]/25 bg-[var(--bg-surface)] dark:bg-[#16161D] px-3 py-2 text-[11px] text-[var(--text-accent)] shadow-sm dark:shadow-none">
              Bilingual inquiry captured · Ready for team review
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (project.visualVariant === 'marketing') {
    return (
      <div
        className={`relative overflow-hidden bg-[#EEF2FF] dark:bg-[#0D0D12] flex items-center justify-center p-6 ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(59,130,246,0.16),transparent_60%)] dark:bg-[radial-gradient(circle_at_70%_25%,rgba(124,58,237,0.28),transparent_60%)]"
        />
        <div className="relative w-full max-w-[260px] transition-transform duration-500 ease-out group-hover:scale-[1.03]">
          <div className="flex items-center justify-between mb-4">
            <span className="inline-flex items-center gap-2 text-xs text-[var(--text-accent)] font-medium">
              <TrendingUp className="h-4 w-4" />
              Campaign Funnel View
            </span>
            <span className="font-[var(--font-mono)] text-[11px] text-[var(--text-muted)]">
              Sample Model
            </span>
          </div>
          <div className="grid grid-cols-5 items-end gap-2 h-24">
            {[32, 48, 44, 68, 86].map((pct, i) => (
              <div key={i} className="h-full flex items-end">
                <div
                  style={{ height: `${pct}%` }}
                  className={`w-full rounded-t-md border-t border-[#7C3AED]/55 dark:border-[#A78BFA]/50 ${
                    i === 4
                      ? 'bg-gradient-to-t from-[#7C3AED]/65 to-[#3B82F6]/85 dark:from-[#7C3AED]/45 dark:to-[#A78BFA]/85'
                      : 'bg-gradient-to-t from-[#7C3AED]/20 to-[#7C3AED]/55 dark:from-[#7C3AED]/15 dark:to-[#7C3AED]/50'
                  }`}
                />
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-muted)] border-t border-[var(--border-subtle)] pt-2.5">
            <span>SEO</span>
            <span>Social</span>
            <span>Paid Ads</span>
            <span>Leads</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#EEF2FF] via-[#F5F3FF] to-[#E0F2FE] dark:from-[#120E1D] dark:via-[#111115] dark:to-[#0C1220] flex flex-col items-center justify-center p-6 text-center ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(124,58,237,0.16),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(59,130,246,0.14),transparent_55%)]"
      />
      <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-surface)]/90 border border-[var(--border-default)] text-[var(--text-accent)] shadow-sm mb-3 transition-transform duration-300 group-hover:scale-105">
        <Layers className="h-6 w-6" />
      </span>
      <p className="relative text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-accent)]">
        {project.category}
      </p>
      <p className="relative mt-1 text-xs text-[var(--text-muted)] line-clamp-1 max-w-[220px]">
        {project.title}
      </p>
    </div>
  );
}
