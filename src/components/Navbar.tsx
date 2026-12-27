import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { SERVICES } from '../data/siteContent';
import type { PageRoute } from '../types/site';
import { MagneticButton, useMotionPreferences } from './InteractiveMotion';
import { ServiceIcon } from './ServiceIcon';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  currentRoute: PageRoute;
  companyName: string;
  onNavigate: (path: string) => void;
}

export const OFFICIAL_LOGO_SRC = '/assets/aistudio/Futuristic_Neon_Purple_T_Emblem_a809dcd7.png';

const BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 30,
  mass: 0.72,
};

const ACTIVE_BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 28,
  mass: 0.8,
};

const FLOATING_PARTICLES = [
  { id: 'p1', size: 'h-2 w-2', left: '12%', top: '-4px', dx: -6, dy: -11, delay: 0, dur: 1.9 },
  { id: 'p2', size: 'h-1.5 w-1.5', left: '78%', top: '-2px', dx: 7, dy: -10, delay: 0.14, dur: 2.1 },
  { id: 'p3', size: 'h-1.5 w-1.5', left: '28%', bottom: '-4px', dx: -4, dy: 9, delay: 0.28, dur: 1.8 },
  { id: 'p4', size: 'h-2 w-2', left: '90%', bottom: '-3px', dx: 8, dy: 8, delay: 0.08, dur: 2.2 },
  { id: 'p5', size: 'h-1 w-1', left: '52%', top: '-6px', dx: 2, dy: -12, delay: 0.22, dur: 1.7 },
] as const;

function NavBubbleParticles({ reduced }: { reduced: boolean }) {
  if (reduced) return null;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute -inset-x-3 -inset-y-2 z-0 overflow-visible">
      {FLOATING_PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
          animate={{
            opacity: [0, 0.85, 0.55, 0],
            scale: [0.35, 1.05, 0.85, 0.4],
            x: [0, p.dx * 0.5, p.dx],
            y: [0, p.dy * 0.55, p.dy],
          }}
          exit={{ opacity: 0, scale: 0.2 }}
          transition={{
            duration: p.dur,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
          style={{
            left: p.left,
            top: 'top' in p ? p.top : undefined,
            bottom: 'bottom' in p ? p.bottom : undefined,
          }}
          className={`absolute rounded-full border border-[#A855F7]/65 bg-gradient-to-br from-white/80 via-[#A855F7]/55 to-[#7C3AED]/70 shadow-[0_0_8px_rgba(124,58,237,0.55)] dark:from-[#E9D5FF]/90 dark:via-[#A855F7]/65 dark:to-[#7C3AED]/85 ${p.size}`}
        />
      ))}
    </span>
  );
}

function LiquidGlassBubble({
  variant,
  layoutId,
  reduced,
}: {
  variant: 'active' | 'hover';
  layoutId: string;
  reduced: boolean;
}) {
  const isActive = variant === 'active';
  return (
    <motion.span
      layoutId={layoutId}
      aria-hidden="true"
      transition={reduced ? { duration: 0.1 } : isActive ? ACTIVE_BUBBLE_SPRING : BUBBLE_SPRING}
      className={`pointer-events-none absolute -inset-x-3 -inset-y-1.5 rounded-full backdrop-blur-md ${
        isActive
          ? 'z-0 border border-[#7C3AED]/38 bg-gradient-to-b from-[#7C3AED]/16 via-[#A855F7]/14 to-[#7C3AED]/20 shadow-[0_0_20px_rgba(124,58,237,0.3),inset_0_1px_0_rgba(255,255,255,0.45)] dark:border-[#A855F7]/48 dark:bg-gradient-to-b dark:from-[#7C3AED]/30 dark:via-[#A855F7]/24 dark:to-[#7C3AED]/18 dark:shadow-[0_0_22px_rgba(124,58,237,0.38),inset_0_1px_0_rgba(255,255,255,0.28)]'
          : 'z-[1] border border-[#A855F7]/35 bg-gradient-to-b from-[#A855F7]/20 via-[#7C3AED]/16 to-[#A855F7]/12 shadow-[0_0_24px_rgba(124,58,237,0.35),inset_0_1px_0_rgba(255,255,255,0.55)] dark:border-[#A855F7]/45 dark:bg-gradient-to-b dark:from-[#A855F7]/28 dark:via-[#7C3AED]/24 dark:to-[#09090B]/20 dark:shadow-[0_0_26px_rgba(124,58,237,0.42),inset_0_1px_0_rgba(255,255,255,0.32)]'
      }`}
    >
      {/* Liquid-glass top specular reflection */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2.5 top-[2px] h-[36%] rounded-full bg-gradient-to-b from-white/45 to-transparent dark:from-white/25"
      />
      {/* Subtle lower purple caustic glow */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-3 bottom-[1px] h-[28%] rounded-full blur-[3px] ${
          isActive
            ? 'bg-gradient-to-r from-[#7C3AED]/25 via-[#A855F7]/40 to-[#7C3AED]/25'
            : 'bg-gradient-to-r from-[#7C3AED]/30 via-[#A855F7]/50 to-[#7C3AED]/30'
        }`}
      />
    </motion.span>
  );
}

export function BrandMark({
  name,
  size = 'nav',
}: {
  name: string;
  size?: 'nav' | 'footer';
}) {
  const iconSize =
    size === 'footer'
      ? 'h-10 w-10 sm:h-11 sm:w-11'
      : 'h-8 w-8 sm:h-9 sm:w-9';
  const textSize =
    size === 'footer'
      ? 'text-[17px] sm:text-lg tracking-[0.06em]'
      : 'text-[14px] sm:text-[15px] lg:text-base tracking-[0.05em]';

  return (
    <span className="group inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0">
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#050507] ring-1 ring-[#7C3AED]/45 shadow-[0_0_16px_-4px_rgba(124,58,237,0.45)] transition-all duration-300 ease-out group-hover:scale-105 group-hover:rotate-[4deg] group-hover:ring-[#7C3AED]/85 group-hover:shadow-[0_0_24px_-2px_rgba(124,58,237,0.7)] dark:ring-[#A78BFA]/50 dark:group-hover:ring-[#A78BFA]/90 dark:group-hover:shadow-[0_0_24px_-2px_rgba(167,139,250,0.65)] motion-reduce:transform-none ${iconSize}`}
      >
        <img
          src={OFFICIAL_LOGO_SRC}
          alt={`${name} — IT Services Agency Logo`}
          width={44}
          height={44}
          decoding="async"
          className="h-full w-full scale-[1.12] object-cover transition-transform duration-300 ease-out group-hover:scale-[1.18] motion-reduce:transform-none"
        />
      </span>
      <span
        className={`font-[var(--font-display)] font-semibold uppercase text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--text-accent)] ${textSize}`}
      >
        {name}
      </span>
    </span>
  );
}

export function Navbar({ currentRoute, companyName, onNavigate }: NavbarProps) {
  const { reduced, touch } = useMotionPreferences();
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [hoveredServiceSlug, setHoveredServiceSlug] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const openedByHoverAtRef = useRef(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLink = (path: string) => {
    setServicesOpen(false);
    setHoveredKey(null);
    setHoveredServiceSlug(null);
    setMobileOpen(false);
    onNavigate(path);
  };

  const navItems: Array<{ label: string; path: string; active: boolean }> = [
    { label: 'Home', path: '/', active: currentRoute.page === 'home' },
    { label: 'About', path: '/about', active: currentRoute.page === 'about' },
    { label: 'Portfolio', path: '/portfolio', active: currentRoute.page === 'portfolio' },
    { label: 'Process', path: '/process', active: currentRoute.page === 'process' },
    { label: 'Blog', path: '/blog', active: currentRoute.page === 'blog' },
    { label: 'Contact', path: '/contact', active: currentRoute.page === 'contact' },
  ];

  const isServicesActive =
    currentRoute.page === 'services' || currentRoute.page === 'service-detail';

  const showParticles = !reduced && !touch;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-nav py-3' : 'bg-transparent py-5 border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 sm:gap-6 px-5 sm:px-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="focus-visible:outline-[var(--text-accent)] rounded-lg whitespace-nowrap shrink-0"
          aria-label={`${companyName} Home`}
        >
          <BrandMark name={companyName} />
        </a>

        <LayoutGroup id="travix-navbar-bubbles">
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredKey(null)}
            className="hidden lg:flex items-center gap-6 text-sm text-[var(--text-muted)]"
          >
            {navItems.slice(0, 2).map((item) => {
              const isHovered = hoveredKey === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onMouseEnter={() => setHoveredKey(item.path)}
                  onFocus={() => setHoveredKey(item.path)}
                  onBlur={() => setHoveredKey((prev) => (prev === item.path ? null : prev))}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLink(item.path);
                  }}
                  className={`group relative isolate py-1 whitespace-nowrap shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A855F7] transition-colors duration-200 ${
                    item.active
                      ? 'text-[var(--text-primary)] font-medium'
                      : isHovered
                        ? 'text-[var(--text-primary)]'
                        : 'hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.active && (
                    <LiquidGlassBubble
                      variant="active"
                      layoutId="nav-active-bubble"
                      reduced={reduced}
                    />
                  )}
                  {isHovered && (
                    <>
                      <LiquidGlassBubble
                        variant="hover"
                        layoutId="nav-hover-bubble"
                        reduced={reduced}
                      />
                      {showParticles && <NavBubbleParticles reduced={reduced} />}
                    </>
                  )}
                  <motion.span
                    animate={
                      reduced
                        ? undefined
                        : { scale: isHovered ? 1.06 : 1, y: isHovered ? -0.5 : 0 }
                    }
                    transition={BUBBLE_SPRING}
                    className="relative z-10 inline-block"
                  >
                    {item.label}
                  </motion.span>
                </a>
              );
            })}

            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => {
                setHoveredKey('services');
                if (!servicesOpen) {
                  openedByHoverAtRef.current = Date.now();
                  setServicesOpen(true);
                }
              }}
              onMouseLeave={() => {
                setServicesOpen(false);
                setHoveredServiceSlug(null);
              }}
            >
              <button
                type="button"
                aria-expanded={servicesOpen}
                aria-haspopup="menu"
                onFocus={() => setHoveredKey('services')}
                onBlur={() => setHoveredKey((prev) => (prev === 'services' ? null : prev))}
                onClick={() => {
                  if (servicesOpen && Date.now() - openedByHoverAtRef.current < 450) {
                    return;
                  }
                  setServicesOpen((prev) => !prev);
                }}
                className={`group relative isolate inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A855F7] transition-colors duration-200 ${
                  isServicesActive
                    ? 'text-[var(--text-primary)] font-medium'
                    : hoveredKey === 'services' || servicesOpen
                      ? 'text-[var(--text-primary)]'
                      : 'hover:text-[var(--text-primary)]'
                }`}
              >
                {isServicesActive && (
                  <LiquidGlassBubble
                    variant="active"
                    layoutId="nav-active-bubble"
                    reduced={reduced}
                  />
                )}
                {(hoveredKey === 'services' || servicesOpen) && (
                  <>
                    <LiquidGlassBubble
                      variant="hover"
                      layoutId="nav-hover-bubble"
                      reduced={reduced}
                    />
                    {showParticles && <NavBubbleParticles reduced={reduced} />}
                  </>
                )}
                <motion.span
                  animate={
                    reduced
                      ? undefined
                      : {
                          scale: hoveredKey === 'services' || servicesOpen ? 1.06 : 1,
                          y: hoveredKey === 'services' || servicesOpen ? -0.5 : 0,
                        }
                  }
                  transition={BUBBLE_SPRING}
                  className="relative z-10 inline-flex items-center gap-1"
                >
                  Services
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      servicesOpen ? 'rotate-180 text-[#7C3AED] dark:text-[#A855F7]' : ''
                    }`}
                  />
                </motion.span>
              </button>

              <AnimatePresence>
                {servicesOpen && (
                  <motion.div
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.94 }}
                    animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
                    transition={reduced ? { duration: 0.12 } : BUBBLE_SPRING}
                    role="menu"
                    style={{ transformOrigin: 'top center' }}
                    className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[540px]"
                  >
                    <div className="relative overflow-hidden rounded-3xl border border-[#7C3AED]/28 dark:border-[#A855F7]/32 bg-[var(--bg-panel)]/95 dark:bg-[#09090B]/92 backdrop-blur-2xl p-4 shadow-[0_24px_60px_rgba(124,58,237,0.22),inset_0_1px_0_rgba(255,255,255,0.35)] dark:shadow-[0_28px_70px_rgba(0,0,0,0.72),0_0_40px_rgba(124,58,237,0.22),inset_0_1px_0_rgba(255,255,255,0.18)]">
                      {/* Ambient liquid-glass aura inside dropdown */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 h-32 w-72 rounded-full bg-gradient-to-r from-[#7C3AED]/22 via-[#A855F7]/24 to-[#7C3AED]/18 blur-2xl"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#A855F7]/65 to-transparent"
                      />

                      <div
                        className="relative grid grid-cols-2 gap-1.5"
                        onMouseLeave={() => setHoveredServiceSlug(null)}
                      >
                        {SERVICES.map((service) => {
                          const svcHovered = hoveredServiceSlug === service.slug;
                          return (
                            <a
                              key={service.slug}
                              href={`/services/${service.slug}`}
                              role="menuitem"
                              onMouseEnter={() => setHoveredServiceSlug(service.slug)}
                              onFocus={() => setHoveredServiceSlug(service.slug)}
                              onClick={(e) => {
                                e.preventDefault();
                                handleLink(`/services/${service.slug}`);
                              }}
                              className="group/svc relative isolate flex items-start gap-3 rounded-2xl p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#A855F7]"
                            >
                              {svcHovered && (
                                <motion.span
                                  layoutId="services-dropdown-bubble"
                                  aria-hidden="true"
                                  transition={reduced ? { duration: 0.1 } : BUBBLE_SPRING}
                                  className="pointer-events-none absolute inset-0 z-0 rounded-2xl border border-[#A855F7]/32 bg-gradient-to-br from-[#7C3AED]/16 via-[#A855F7]/12 to-transparent shadow-[0_0_20px_rgba(124,58,237,0.22),inset_0_1px_0_rgba(255,255,255,0.28)] dark:border-[#A855F7]/38 dark:from-[#7C3AED]/26 dark:via-[#A855F7]/18 dark:to-[#09090B]/10"
                                />
                              )}
                              <span
                                className={`relative z-10 mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#7C3AED]/22 bg-[#7C3AED]/12 text-[var(--text-accent)] transition-all duration-200 ${
                                  svcHovered
                                    ? 'scale-105 border-[#A855F7]/50 bg-[#7C3AED]/22 shadow-[0_0_14px_rgba(124,58,237,0.35)]'
                                    : ''
                                }`}
                              >
                                <ServiceIcon name={service.iconName} className="h-4 w-4" />
                              </span>
                              <span className="relative z-10 min-w-0">
                                <span className="block text-sm font-medium text-[var(--text-primary)]">
                                  {service.title}
                                </span>
                                <span className="block text-xs text-[var(--text-muted)] line-clamp-1 mt-0.5">
                                  {service.subServices[0]}
                                </span>
                              </span>
                            </a>
                          );
                        })}
                      </div>

                      <div className="relative mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between px-1">
                        <span className="text-xs text-[var(--text-muted)]">
                          Full-spectrum digital capabilities
                        </span>
                        <a
                          href="/services"
                          onClick={(e) => {
                            e.preventDefault();
                            handleLink('/services');
                          }}
                          className="group/all inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[var(--text-accent)] border border-transparent hover:border-[#A855F7]/35 hover:bg-[#7C3AED]/12 hover:text-[var(--text-primary)] hover:shadow-[0_0_16px_rgba(124,58,237,0.28)] transition-all duration-200 whitespace-nowrap"
                        >
                          View All Services
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/all:translate-x-0.5" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navItems.slice(2).map((item) => {
              const isHovered = hoveredKey === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onMouseEnter={() => setHoveredKey(item.path)}
                  onFocus={() => setHoveredKey(item.path)}
                  onBlur={() => setHoveredKey((prev) => (prev === item.path ? null : prev))}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLink(item.path);
                  }}
                  className={`group relative isolate py-1 whitespace-nowrap shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A855F7] transition-colors duration-200 ${
                    item.active
                      ? 'text-[var(--text-primary)] font-medium'
                      : isHovered
                        ? 'text-[var(--text-primary)]'
                        : 'hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.active && (
                    <LiquidGlassBubble
                      variant="active"
                      layoutId="nav-active-bubble"
                      reduced={reduced}
                    />
                  )}
                  {isHovered && (
                    <>
                      <LiquidGlassBubble
                        variant="hover"
                        layoutId="nav-hover-bubble"
                        reduced={reduced}
                      />
                      {showParticles && <NavBubbleParticles reduced={reduced} />}
                    </>
                  )}
                  <motion.span
                    animate={
                      reduced
                        ? undefined
                        : { scale: isHovered ? 1.06 : 1, y: isHovered ? -0.5 : 0 }
                    }
                    transition={BUBBLE_SPRING}
                    className="relative z-10 inline-block"
                  >
                    {item.label}
                  </motion.span>
                </a>
              );
            })}
          </nav>
        </LayoutGroup>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeToggle />

          <MagneticButton
            type="button"
            onClick={() => handleLink('/quote')}
            className="hidden sm:inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-sm font-medium text-[#FAFAFA] shadow-[0_8px_24px_rgba(124,58,237,0.3)] hover:bg-[#6D28D9] transition-colors whitespace-nowrap shrink-0"
          >
            Get a Quote
          </MagneticButton>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--card-shadow)] hover:border-[#7C3AED]/50 dark:hover:border-[#A78BFA]/50 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.98 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            transition={reduced ? { duration: 0.14 } : BUBBLE_SPRING}
            className="lg:hidden border-t border-[#7C3AED]/25 dark:border-[#A855F7]/25 bg-[var(--bg-mobile-nav)] backdrop-blur-2xl shadow-[0_20px_48px_rgba(124,58,237,0.18)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
          >
            <LayoutGroup id="travix-mobile-nav-bubbles">
              <nav
                aria-label="Mobile navigation"
                className="mx-auto max-w-[1280px] px-5 py-5 flex flex-col gap-1 max-h-[82vh] overflow-y-auto"
              >
                {navItems.slice(0, 2).map((item) => (
                  <motion.a
                    key={item.path}
                    href={item.path}
                    whileTap={reduced ? undefined : { scale: 0.97 }}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink(item.path);
                    }}
                    className={`relative isolate rounded-2xl px-3.5 py-3 text-left text-base font-medium transition-colors ${
                      item.active
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[#7C3AED]/10 hover:shadow-[0_0_16px_rgba(124,58,237,0.18)]'
                    }`}
                  >
                    {item.active && (
                      <motion.span
                        layoutId="mobile-nav-active-bubble"
                        aria-hidden="true"
                        transition={reduced ? { duration: 0.1 } : ACTIVE_BUBBLE_SPRING}
                        className="pointer-events-none absolute inset-0 z-0 rounded-2xl border border-[#A855F7]/38 bg-gradient-to-r from-[#7C3AED]/18 via-[#A855F7]/14 to-[#7C3AED]/10 shadow-[0_0_20px_rgba(124,58,237,0.28),inset_0_1px_0_rgba(255,255,255,0.28)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </motion.a>
                ))}

                <motion.button
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.97 }}
                  aria-expanded={mobileServicesOpen}
                  onClick={() => setMobileServicesOpen((prev) => !prev)}
                  className={`relative isolate flex items-center justify-between rounded-2xl px-3.5 py-3 text-left text-base font-medium transition-colors ${
                    isServicesActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[#7C3AED]/10'
                  }`}
                >
                  {isServicesActive && (
                    <motion.span
                      layoutId="mobile-nav-active-bubble"
                      aria-hidden="true"
                      transition={reduced ? { duration: 0.1 } : ACTIVE_BUBBLE_SPRING}
                      className="pointer-events-none absolute inset-0 z-0 rounded-2xl border border-[#A855F7]/38 bg-gradient-to-r from-[#7C3AED]/18 via-[#A855F7]/14 to-[#7C3AED]/10 shadow-[0_0_20px_rgba(124,58,237,0.28),inset_0_1px_0_rgba(255,255,255,0.28)]"
                    />
                  )}
                  <span className="relative z-10">Services</span>
                  <ChevronDown
                    className={`relative z-10 h-4 w-4 transition-transform duration-200 ${
                      mobileServicesOpen ? 'rotate-180 text-[#7C3AED] dark:text-[#A855F7]' : ''
                    }`}
                  />
                </motion.button>

                <AnimatePresence initial={false}>
                  {mobileServicesOpen && (
                    <motion.div
                      initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      animate={reduced ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={reduced ? { duration: 0.12 } : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="ml-3 mb-2 flex flex-col gap-1 border-l border-[#7C3AED]/30 pl-3">
                        <a
                          href="/services"
                          onClick={(e) => {
                            e.preventDefault();
                            handleLink('/services');
                          }}
                          className="rounded-xl px-2.5 py-2 text-left text-sm font-medium text-[var(--text-accent)] hover:bg-[#7C3AED]/12 hover:shadow-[0_0_12px_rgba(124,58,237,0.2)] transition-all"
                        >
                          All Services Overview
                        </a>
                        {SERVICES.map((service) => (
                          <a
                            key={service.slug}
                            href={`/services/${service.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleLink(`/services/${service.slug}`);
                            }}
                            className="rounded-xl px-2.5 py-2 text-left text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[#7C3AED]/10 hover:shadow-[0_0_12px_rgba(124,58,237,0.16)] transition-all"
                          >
                            {service.title}
                          </a>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {navItems.slice(2).map((item) => (
                  <motion.a
                    key={item.path}
                    href={item.path}
                    whileTap={reduced ? undefined : { scale: 0.97 }}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink(item.path);
                    }}
                    className={`relative isolate rounded-2xl px-3.5 py-3 text-left text-base font-medium transition-colors ${
                      item.active
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[#7C3AED]/10 hover:shadow-[0_0_16px_rgba(124,58,237,0.18)]'
                    }`}
                  >
                    {item.active && (
                      <motion.span
                        layoutId="mobile-nav-active-bubble"
                        aria-hidden="true"
                        transition={reduced ? { duration: 0.1 } : ACTIVE_BUBBLE_SPRING}
                        className="pointer-events-none absolute inset-0 z-0 rounded-2xl border border-[#A855F7]/38 bg-gradient-to-r from-[#7C3AED]/18 via-[#A855F7]/14 to-[#7C3AED]/10 shadow-[0_0_20px_rgba(124,58,237,0.28),inset_0_1px_0_rgba(255,255,255,0.28)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </motion.a>
                ))}

                <div className="pt-3 mt-2 border-t border-[var(--border-default)]">
                  <a
                    href="/quote"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink('/quote');
                    }}
                    className="block w-full rounded-xl bg-[#7C3AED] px-4 py-3 text-center text-sm font-medium text-[#FAFAFA] hover:bg-[#6D28D9] shadow-[0_8px_24px_rgba(124,58,237,0.35)] transition-colors"
                  >
                    Get a Free Quote
                  </a>
                </div>
              </nav>
            </LayoutGroup>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
