import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import { subscribeNewsletter } from '../lib/firebase';
import type { SiteConfig } from '../types/site';
import { isValidEmail } from '../utils/validation';
import { BrandMark } from './Navbar';

interface FooterProps {
  config: SiteConfig;
  onNavigate: (path: string) => void;
}

const AGENCY_NAME = 'TRAVIX SOLUTIONS';
const INSTAGRAM_URL = 'https://www.instagram.com/travixsolutions/';
const INSTAGRAM_HANDLE = '@travixsolutions';
const FACEBOOK_URL = 'https://www.facebook.com/people/Travix-solutions/61597682529051/';
const FACEBOOK_HANDLE = 'Travix solutions';
const LINKEDIN_COMPANY_URL = 'https://www.linkedin.com/in/travix-solutions-6b160a457/';
const LINKEDIN_COMPANY_HANDLE = 'Travix Solutions';
const TIKTOK_URL = 'https://www.tiktok.com/@travix.solutions?is_from_webapp=1&sender_device=pc';
const TIKTOK_HANDLE = '@travix.solutions';
const CONTACT_EMAIL = 'travixsolutions@gmail.com';
const PHONE_NUMBERS = ['+923426434356', '+92258249712'] as const;

const LEADERSHIP = [
  {
    name: 'Bilawal Razzaq',
    role: 'CEO & Co-Founder',
    initials: 'BR',
    linkedinUrl: 'https://www.linkedin.com/in/bilawal-razzaq-275906415/',
    badgeClass:
      'from-[#7C3AED]/18 to-[#6D28D9]/10 text-[#6D28D9] dark:from-[#A78BFA]/20 dark:to-[#7C3AED]/15 dark:text-[#C4B5FD] ring-[#7C3AED]/20 dark:ring-[#A78BFA]/25',
  },
  {
    name: 'Muhammad Sami',
    role: 'HR Manager',
    initials: 'MS',
    linkedinUrl: 'https://www.linkedin.com/in/muhammad-sami-091431458',
    badgeClass:
      'from-[#3B82F6]/18 to-[#2563EB]/10 text-[#2563EB] dark:from-[#60A5FA]/20 dark:to-[#3B82F6]/15 dark:text-[#93C5FD] ring-[#3B82F6]/20 dark:ring-[#60A5FA]/25',
  },
] as const;

const QUICK_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Our Process', path: '/process' },
  { label: 'Blog', path: '/blog' },
  { label: 'Contact Us', path: '/contact' },
  { label: 'Get a Quote', path: '/quote' },
] as const;

function LinkedInIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" />
      <rect x="2" y="9" width="4" height="12" rx="0.5" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function FacebookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function TikTokIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

const SOCIAL_CARDS = [
  {
    platform: 'Instagram',
    handle: INSTAGRAM_HANDLE,
    href: INSTAGRAM_URL,
    ariaLabel: 'Follow TRAVIX SOLUTIONS on Instagram',
    Icon: InstagramIcon,
  },
  {
    platform: 'Facebook',
    handle: FACEBOOK_HANDLE,
    href: FACEBOOK_URL,
    ariaLabel: 'Follow TRAVIX SOLUTIONS on Facebook',
    Icon: FacebookIcon,
  },
  {
    platform: 'LinkedIn',
    handle: LINKEDIN_COMPANY_HANDLE,
    href: LINKEDIN_COMPANY_URL,
    ariaLabel: 'Connect with TRAVIX SOLUTIONS on LinkedIn',
    Icon: LinkedInIcon,
  },
  {
    platform: 'TikTok',
    handle: TIKTOK_HANDLE,
    href: TIKTOK_URL,
    ariaLabel: 'Follow TRAVIX SOLUTIONS on TikTok',
    Icon: TikTokIcon,
  },
] as const;

export const Footer = React.memo(function Footer({ config: _config, onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    setStatus('submitting');
    setMessage('');
    try {
      await subscribeNewsletter(email);
      setStatus('success');
      setEmail('');
      setMessage('Subscribed. We will share occasional product and technology insights.');
    } catch {
      setStatus('error');
      setMessage('Could not subscribe right now. Please try again in a moment.');
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 dark:bg-[var(--bg-primary)]/90 md:bg-[var(--bg-secondary)]/70 md:dark:bg-[var(--bg-primary)]/72 md:backdrop-blur-[2px]">
      {/* Subtle top accent hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#7C3AED]/45 to-transparent dark:via-[#A78BFA]/45"
      />
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute -top-32 left-1/4 h-72 w-72 rounded-full bg-[#7C3AED]/[0.06] blur-3xl dark:bg-[#7C3AED]/[0.09]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#3B82F6]/[0.06] blur-3xl dark:bg-[#3B82F6]/[0.08]"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 pt-16 pb-10 sm:px-8 lg:pt-20">
        {/* Four-column main footer grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_1.15fr_1.2fr_0.95fr] lg:gap-8 xl:gap-10">
          {/* Column 1: Company / About Us */}
          <div className="space-y-5">
            <div>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-subtle)]">
                Company / About Us
              </h3>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                aria-label={`${AGENCY_NAME} Home`}
                className="group inline-block rounded-lg text-left focus-visible:outline-[var(--text-accent)]"
              >
                <BrandMark name={AGENCY_NAME} size="footer" />
              </a>
            </div>

            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-muted)]">
              A remote international digital solutions agency crafting modern web platforms, mobile apps, UI/UX design, intelligent automation, and growth-focused digital strategies for clients worldwide.
            </p>

            <nav aria-label="Footer navigation" className="pt-1">
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[var(--text-muted)]">
                {QUICK_LINKS.map((link) => (
                  <li key={link.path}>
                    <a
                      href={link.path}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(link.path);
                      }}
                      className="group inline-flex items-center gap-1.5 text-left transition-all duration-200 hover:translate-x-0.5 hover:text-[var(--text-accent)]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-[#7C3AED]/40 transition-all duration-200 group-hover:w-2 group-hover:bg-gradient-to-r group-hover:from-[#7C3AED] group-hover:to-[#3B82F6] dark:bg-[#A78BFA]/45"
                      />
                      <span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Column 2: Our Leadership & Team */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-subtle)]">
              Our Leadership &amp; Team
            </h3>

            <ul className="space-y-3">
              {LEADERSHIP.map((leader) => (
                <li
                  key={leader.name}
                  className="group flex items-center gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--card-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7C3AED]/35 hover:shadow-[var(--card-shadow-hover)] dark:hover:border-[#A78BFA]/35"
                >
                  <div
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-bold tracking-wide ring-1 transition-transform duration-200 group-hover:scale-105 ${leader.badgeClass}`}
                  >
                    {leader.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-[var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
                      {leader.name}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {leader.role}
                    </p>
                  </div>
                  <a
                    href={leader.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${leader.name} on LinkedIn`}
                    title={`View ${leader.name} on LinkedIn`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#3B82F6]/25 bg-[var(--bg-surface)] text-[var(--text-accent-blue)] shadow-[0_0_12px_rgba(59,130,246,0.12)] transition-all duration-200 hover:scale-105 hover:border-[#3B82F6]/50 hover:text-[#2563EB] hover:shadow-[0_0_16px_rgba(59,130,246,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] dark:border-[#60A5FA]/25 dark:bg-[var(--bg-surface)]/80 dark:shadow-[0_0_14px_rgba(96,165,250,0.14)] dark:hover:border-[#60A5FA]/55 dark:hover:text-[#60A5FA] dark:hover:shadow-[0_0_18px_rgba(96,165,250,0.3)]"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-start gap-3 rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface)]/70 p-3.5">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED]/12 to-[#3B82F6]/12 text-[var(--text-accent)] dark:from-[#A78BFA]/15 dark:to-[#60A5FA]/15">
                <Users className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  8–9 additional team members
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  Working collaboratively across our remote international agency.
                </p>
              </div>
            </div>
          </div>

          {/* Column 3: Contact Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-subtle)]">
              Contact Information
            </h3>

            <ul className="space-y-3 text-sm">
              {PHONE_NUMBERS.map((phone) => (
                <li key={phone}>
                  <a
                    href={`tel:${phone}`}
                    className="group flex items-center gap-3 rounded-xl border border-transparent px-2 py-1.5 -mx-2 text-[var(--text-secondary)] transition-all duration-200 hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] hover:shadow-[var(--card-shadow)]"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-accent)] transition-all duration-200 group-hover:scale-105 group-hover:border-[#7C3AED]/45 group-hover:text-[#7C3AED] dark:group-hover:border-[#A78BFA]/45 dark:group-hover:text-[#A78BFA]">
                      <Phone className="h-4 w-4" />
                    </span>
                    <span className="font-[var(--font-mono)] text-[13px] tracking-wide transition-transform duration-200 group-hover:translate-x-0.5">
                      {phone}
                    </span>
                  </a>
                </li>
              ))}

              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="group flex items-center gap-3 rounded-xl border border-transparent px-2 py-1.5 -mx-2 text-[var(--text-secondary)] transition-all duration-200 hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] hover:shadow-[var(--card-shadow)]"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-accent-blue)] transition-all duration-200 group-hover:scale-105 group-hover:border-[#3B82F6]/45 group-hover:text-[#2563EB] dark:group-hover:border-[#60A5FA]/45 dark:group-hover:text-[#60A5FA]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="break-all text-[13px] transition-transform duration-200 group-hover:translate-x-0.5">
                    {CONTACT_EMAIL}
                  </span>
                </a>
              </li>

              <li className="pt-1">
                <div className="flex items-start gap-3 px-2 py-1.5 -mx-2">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-accent)]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Lahore, Pakistan
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Remote International Agency
                    </p>
                  </div>
                </div>
              </li>
            </ul>
          </div>

          {/* Column 4: Social Media */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-subtle)]">
              Social Media
            </h3>

            <div className="space-y-3">
              {SOCIAL_CARDS.map(({ platform, handle, href, ariaLabel, Icon }) => (
                <a
                  key={platform}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={ariaLabel}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--card-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7C3AED]/45 hover:shadow-[var(--card-shadow-hover)] dark:hover:border-[#A78BFA]/45"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED]/15 via-[#6D28D9]/10 to-[#3B82F6]/15 text-[#7C3AED] ring-1 ring-[#7C3AED]/20 transition-all duration-200 group-hover:from-[#7C3AED] group-hover:to-[#3B82F6] group-hover:text-white group-hover:ring-transparent dark:text-[#A78BFA] dark:ring-[#A78BFA]/25">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--text-muted)]">{platform}</p>
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {handle}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-subtle)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--text-accent)]" />
                </a>
              ))}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-[var(--card-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7C3AED]/50 hover:text-[#7C3AED] dark:hover:border-[#A78BFA]/50 dark:hover:text-[#A78BFA]"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                aria-label="Email TRAVIX SOLUTIONS"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-[var(--card-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3B82F6]/50 hover:text-[#2563EB] dark:hover:border-[#60A5FA]/50 dark:hover:text-[#60A5FA]"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={`tel:${PHONE_NUMBERS[0]}`}
                aria-label="Call TRAVIX SOLUTIONS"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-[var(--card-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7C3AED]/50 hover:text-[#7C3AED] dark:hover:border-[#A78BFA]/50 dark:hover:text-[#A78BFA]"
              >
                <Phone className="h-4 w-4" />
              </a>
            </div>

            <a
              href="/quote"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/quote');
              }}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:brightness-105"
            >
              <span>Start a Project</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>

        {/* Slim newsletter bar (preserves existing subscription functionality) */}
        <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            <h3 className="font-[var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
              Stay in the loop
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Occasional insights on web engineering, AI workflows, and digital product design.
            </p>
          </div>

          <div className="w-full sm:max-w-sm">
            <form onSubmit={handleSubscribe} noValidate className="flex gap-2">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] transition-colors focus:border-[#7C3AED] focus:outline-none dark:focus:border-[#A78BFA]"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                aria-label="Subscribe to newsletter"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] px-4 text-sm font-medium text-white transition-all duration-200 hover:brightness-105 disabled:opacity-60"
              >
                <span className="hidden sm:inline">Subscribe</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            {status === 'success' && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[var(--text-accent)]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                {message}
              </p>
            )}
            {status === 'error' && (
              <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{message}</p>
            )}
          </div>
        </div>

        {/* Bottom divider & copyright credit */}
        <div className="mt-10 flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--text-muted)] sm:text-[13px]">
              © 2026 TRAVIX SOLUTIONS. All Rights Reserved.
            </p>
            <p className="text-xs text-[var(--text-subtle)]">
              Designed by{' '}
              <span className="bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] bg-clip-text font-semibold text-transparent dark:from-[#A78BFA] dark:to-[#60A5FA]">
                Travix Solutions
              </span>
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="text-xs text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--text-accent)]"
            >
              Admin Console
            </button>
            <span aria-hidden="true" className="h-3.5 w-px bg-[var(--border-default)]" />
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--text-primary)]"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
});
