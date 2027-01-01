import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_STEPS } from '../data/siteContent';
import { useMotionPreferences } from './InteractiveMotion';

gsap.registerPlugin(ScrollTrigger);

export function ProcessTimeline() {
  const { reduced, touch, isMobile } = useMotionPreferences();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const lightweightMode = reduced || touch || isMobile;

  useEffect(() => {
    if (lightweightMode || !containerRef.current || !lineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 72%',
            end: 'bottom 58%',
            scrub: 0.4,
            onUpdate: (self) => {
              const idx = Math.min(
                PROCESS_STEPS.length - 1,
                Math.max(0, Math.floor(self.progress * PROCESS_STEPS.length)),
              );
              if (idx !== activeIndexRef.current) {
                activeIndexRef.current = idx;
                setActiveIndex(idx);
              }
            },
          },
        },
      );

      gsap.fromTo(
        '.process-step-card',
        { opacity: 0.25, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 78%',
            once: true,
          },
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, [lightweightMode]);

  return (
    <div ref={containerRef} className="relative">
      <div
        aria-hidden="true"
        className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px -translate-x-1/2 bg-[var(--border-default)]"
      />
      <div
        ref={lineRef}
        aria-hidden="true"
        className="hidden md:block absolute left-1/2 top-4 bottom-4 w-[2px] -translate-x-1/2 origin-top bg-gradient-to-b from-[#7C3AED] via-[#3B82F6] to-[#A78BFA] shadow-[0_0_16px_rgba(124,58,237,0.5)]"
        style={{ transform: reduced ? 'scaleY(1)' : undefined }}
      />

      <div className="space-y-8 md:space-y-12">
        {PROCESS_STEPS.map((step, idx) => {
          const isLeft = idx % 2 === 0;
          const isActive = idx <= activeIndex;

          return (
            <div
              key={step.index}
              onMouseEnter={() => setActiveIndex(idx)}
              className="process-step-card relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-14 items-center"
            >
              <div
                aria-hidden="true"
                className={`hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 h-11 w-11 items-center justify-center rounded-full border font-[var(--font-mono)] text-xs transition-all duration-300 ${
                  isActive
                    ? 'border-[#A78BFA] bg-[#7C3AED] text-[#FAFAFA] shadow-[0_0_24px_rgba(124,58,237,0.55)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-[var(--card-shadow)]'
                }`}
              >
                {step.index}
              </div>

              <div className={isLeft ? 'md:text-right md:pr-4' : 'md:col-start-2 md:pl-4'}>
                <div
                  className={`rounded-2xl border p-6 transition-all duration-300 ${
                    isActive
                      ? 'border-[#7C3AED]/35 dark:border-[#A78BFA]/35 bg-[var(--bg-surface)] shadow-[var(--card-shadow-hover)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] shadow-[var(--card-shadow)] hover:border-[#7C3AED]/25 dark:hover:border-[#FAFAFA]/20'
                  }`}
                >
                  <div
                    className={`flex items-center gap-3 mb-2 ${
                      isLeft ? 'md:justify-end' : 'justify-start'
                    }`}
                  >
                    <span className="md:hidden font-[var(--font-mono)] text-xs text-[var(--text-accent)]">
                      {step.index}
                    </span>
                    <span className="text-xs text-[var(--text-accent)] font-medium">
                      {step.subtitle}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
                    {step.index}. {step.title}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-4">
                    {step.description}
                  </p>
                  <div
                    className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-subtle)] ${
                      isLeft ? 'md:justify-end' : 'justify-start'
                    }`}
                  >
                    {step.deliverables.map((d, di) => (
                      <span key={d} className="inline-flex items-center gap-2">
                        {di > 0 && (
                          <span aria-hidden="true" className="text-[#7C3AED]">
                            ·
                          </span>
                        )}
                        <span>{d}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
