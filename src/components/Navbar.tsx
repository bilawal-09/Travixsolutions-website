import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { SERVICES } from '../data/siteContent';
import type { PageRoute } from '../types/site';
import { MagneticButton } from './InteractiveMotion';
import { ServiceIcon } from './ServiceIcon';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  currentRoute: PageRoute;
  companyName: string;
  onNavigate: (path: string) => void;
}

export const OFFICIAL_LOGO_SRC = '/assets/aistudio/Futuristic_Neon_Purple_T_Emblem_a809dcd7.png';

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
          alt={`${name} logo`}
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
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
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

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm text-[var(--text-muted)]"
        >
          {navItems.slice(0, 2).map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                handleLink(item.path);
              }}
              className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                item.active ? 'text-[var(--text-primary)] font-medium' : 'hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
              <span
                className={`absolute left-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] transition-all duration-200 ${
                  item.active ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </a>
          ))}

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => {
              if (!servicesOpen) {
                openedByHoverAtRef.current = Date.now();
                setServicesOpen(true);
              }
            }}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              aria-expanded={servicesOpen}
              aria-haspopup="menu"
              onClick={() => {
                if (servicesOpen && Date.now() - openedByHoverAtRef.current < 450) {
                  return;
                }
                setServicesOpen((prev) => !prev);
              }}
              className={`group relative inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors ${
                isServicesActive ? 'text-[var(--text-primary)] font-medium' : 'hover:text-[var(--text-primary)]'
              }`}
            >
              Services
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  servicesOpen ? 'rotate-180 text-[var(--text-accent)]' : ''
                }`}
              />
              <span
                className={`absolute left-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] transition-all duration-200 ${
                  isServicesActive ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </button>

            <AnimatePresence>
              {servicesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  role="menu"
                  className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[540px]"
                >
                  <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-panel)] backdrop-blur-xl p-4 shadow-[0_24px_60px_rgba(15,23,42,0.16)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                    <div className="grid grid-cols-2 gap-1.5">
                      {SERVICES.map((service) => (
                        <button
                          key={service.slug}
                          type="button"
                          role="menuitem"
                          onClick={() => handleLink(`/services/${service.slug}`)}
                          className="flex items-start gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-[#7C3AED]/10 dark:hover:bg-[#7C3AED]/12 focus-visible:bg-[#7C3AED]/15"
                        >
                          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#7C3AED]/12 text-[var(--text-accent)]">
                            <ServiceIcon name={service.iconName} className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-medium text-[var(--text-primary)]">
                              {service.title}
                            </span>
                            <span className="block text-xs text-[var(--text-muted)] line-clamp-1 mt-0.5">
                              {service.subServices[0]}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between px-1">
                      <span className="text-xs text-[var(--text-muted)]">
                        Full-spectrum digital capabilities
                      </span>
                      <button
                        type="button"
                        onClick={() => handleLink('/services')}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-accent)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                      >
                        View All Services
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {navItems.slice(2).map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                handleLink(item.path);
              }}
              className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                item.active ? 'text-[var(--text-primary)] font-medium' : 'hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
              <span
                className={`absolute left-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] transition-all duration-200 ${
                  item.active ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </a>
          ))}
        </nav>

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
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden border-t border-[var(--border-default)] bg-[var(--bg-mobile-nav)] backdrop-blur-xl shadow-[0_20px_40px_rgba(15,23,42,0.12)] dark:shadow-none"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto max-w-[1280px] px-5 py-5 flex flex-col gap-1 max-h-[82vh] overflow-y-auto"
            >
              {navItems.slice(0, 2).map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleLink(item.path)}
                  className={`rounded-xl px-3 py-3 text-left text-base font-medium transition-colors ${
                    item.active
                      ? 'bg-[#7C3AED]/12 text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[#7C3AED]/6'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <button
                type="button"
                aria-expanded={mobileServicesOpen}
                onClick={() => setMobileServicesOpen((prev) => !prev)}
                className={`flex items-center justify-between rounded-xl px-3 py-3 text-left text-base font-medium transition-colors ${
                  isServicesActive
                    ? 'bg-[#7C3AED]/12 text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[#7C3AED]/6'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${mobileServicesOpen ? 'rotate-180 text-[var(--text-accent)]' : ''}`}
                />
              </button>

              {mobileServicesOpen && (
                <div className="ml-3 mb-2 flex flex-col gap-1 border-l border-[var(--border-default)] pl-3">
                  <button
                    type="button"
                    onClick={() => handleLink('/services')}
                    className="rounded-lg px-2.5 py-2 text-left text-sm font-medium text-[var(--text-accent)] hover:bg-[#7C3AED]/10"
                  >
                    All Services Overview
                  </button>
                  {SERVICES.map((service) => (
                    <button
                      key={service.slug}
                      type="button"
                      onClick={() => handleLink(`/services/${service.slug}`)}
                      className="rounded-lg px-2.5 py-2 text-left text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[#7C3AED]/6"
                    >
                      {service.title}
                    </button>
                  ))}
                </div>
              )}

              {navItems.slice(2).map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleLink(item.path)}
                  className={`rounded-xl px-3 py-3 text-left text-base font-medium transition-colors ${
                    item.active
                      ? 'bg-[#7C3AED]/12 text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[#7C3AED]/6'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <div className="pt-3 mt-2 border-t border-[var(--border-default)]">
                <button
                  type="button"
                  onClick={() => handleLink('/quote')}
                  className="w-full rounded-xl bg-[#7C3AED] px-4 py-3 text-center text-sm font-medium text-[#FAFAFA] hover:bg-[#6D28D9] transition-colors"
                >
                  Get a Free Quote
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
