import { BLOG_POSTS, PORTFOLIO_PROJECTS, SERVICES } from '../data/siteContent.ts';
import type { PageRoute, ProjectRecord, SiteConfig } from '../types/site.ts';
import { sampleProjectToRecord } from './projectValidation.ts';

export const DEFAULT_CANONICAL_ORIGIN = 'https://travixsolutions.com';

export const OFFICIAL_OG_IMAGE_PATH = '/brand/travix-og-image.png';

export const SOCIAL_PROFILE_URLS = [
  'https://www.instagram.com/travixsolutions/',
  'https://www.facebook.com/people/Travix-solutions/61597682529051/',
  'https://www.linkedin.com/in/travix-solutions-6b160a457/',
  'https://www.tiktok.com/@travix.solutions?is_from_webapp=1&sender_device=pc',
] as const;

export const AGENCY_KEYWORDS: Record<string, string[]> = {
  home: [
    'IT services agency Pakistan',
    'software company Lahore',
    'web development company Pakistan',
    'mobile app development Pakistan',
    'AI automation agency',
    'AI chatbot development Pakistan',
    'SEO services Lahore',
    'UI UX design agency Pakistan',
    'digital marketing agency Pakistan',
    'TRAVIX SOLUTIONS',
  ],
  about: [
    'about TRAVIX SOLUTIONS',
    'IT company in Lahore Pakistan',
    'remote software agency Pakistan',
    'Bilawal Razzaq CEO TRAVIX SOLUTIONS',
    'digital engineering team Pakistan',
  ],
  services: [
    'IT services Pakistan',
    'custom software development Lahore',
    'web design and development Pakistan',
    'Flutter app development Pakistan',
    'technical SEO agency Pakistan',
    'content writing services Pakistan',
  ],
  'web-development': [
    'web development services Pakistan',
    'custom web application Lahore',
    'React Next.js development agency',
    'e-commerce website development Pakistan',
    'business website design Lahore',
  ],
  'app-development': [
    'mobile app development Pakistan',
    'Android iOS app agency Lahore',
    'Flutter app development Pakistan',
    'cross-platform mobile app company',
  ],
  'ai-automation': [
    'AI automation services Pakistan',
    'business workflow automation Lahore',
    'custom AI integration agency',
    'process automation software Pakistan',
  ],
  'ai-chatbots': [
    'AI chatbot development Pakistan',
    'WhatsApp chatbot for business Pakistan',
    'customer support chatbot Lahore',
    'English Urdu website chatbot',
  ],
  'ui-ux-design': [
    'UI UX design agency Pakistan',
    'Figma design services Lahore',
    'website mobile app interface design',
    'product prototyping Pakistan',
  ],
  'digital-marketing': [
    'digital marketing agency Pakistan',
    'social media marketing Lahore',
    'paid advertising agency Pakistan',
    'brand growth strategy Lahore',
  ],
  'seo-services': [
    'SEO services Pakistan',
    'SEO company in Lahore',
    'technical SEO audit Pakistan',
    'on-page off-page SEO services',
    'keyword research Pakistan',
  ],
  'content-writing': [
    'content writing services Pakistan',
    'SEO copywriting agency Lahore',
    'website copywriting Pakistan',
    'technical blog writing services',
  ],
  portfolio: [
    'web development portfolio Pakistan',
    'software agency case studies Lahore',
    'mobile app UI UX showcase',
    'AI automation project examples',
  ],
  process: [
    'software development process',
    'agile web development workflow Pakistan',
    'discovery design development launch',
  ],
  blog: [
    'web development blog Pakistan',
    'AI automation guides',
    'technical SEO tips Pakistan',
    'UI UX best practices',
  ],
  contact: [
    'contact TRAVIX SOLUTIONS',
    'IT agency phone number Lahore',
    '24/7 software support Pakistan',
    'hire web developer Lahore WhatsApp',
  ],
  quote: [
    'get a website quote Pakistan',
    'free software project estimate Lahore',
    'mobile app development cost Pakistan',
    'SEO package quote Lahore',
  ],
};

export interface SeoMetadata {
  title: string;
  description: string;
  keywords: string;
  canonicalPath: string;
  canonicalUrl: string;
  robots: 'index, follow' | 'noindex, nofollow';
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  siteName: string;
  structuredData: Record<string, unknown>;
}

export function normalizeOrigin(rawOrigin?: string | null): string {
  const candidate = (rawOrigin || '').trim().replace(/\/+$/, '');
  if (!candidate) return DEFAULT_CANONICAL_ORIGIN;
  if (/^https?:\/\/[^/\s]+$/i.test(candidate)) return candidate;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
  } catch {
    // Fall back to default canonical origin
  }
  return DEFAULT_CANONICAL_ORIGIN;
}

export function resolveClientOrigin(): string {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_SITE_URL as string | undefined)
      : undefined;
  if (envUrl && envUrl.trim()) {
    return normalizeOrigin(envUrl);
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return normalizeOrigin(window.location.origin);
  }
  return DEFAULT_CANONICAL_ORIGIN;
}

export function toAbsoluteUrl(pathOrUrl: string, origin: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanOrigin = normalizeOrigin(origin);
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanOrigin}${cleanPath}`;
}

export function clampMetaLength(text: string, maxLen: number): string {
  const collapsed = text.replace(/\s+/g, ' ').trim();
  if (collapsed.length <= maxLen) return collapsed;
  const sliced = collapsed.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${trimmed.replace(/[,.;:\-—]+$/, '')}…`;
}

export function parseAppRoute(pathname: string): PageRoute {
  const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/services') return { page: 'services' };
  if (clean.startsWith('/services/')) {
    const slug = decodeURIComponent(clean.slice('/services/'.length)).trim();
    if (SERVICES.some((s) => s.slug === slug)) {
      return { page: 'service-detail', slug };
    }
    return { page: 'services' };
  }
  if (clean === '/portfolio') return { page: 'portfolio' };
  if (clean.startsWith('/projects/')) {
    const id = decodeURIComponent(clean.slice('/projects/'.length)).trim();
    if (id) return { page: 'project-detail', id };
  }
  if (clean === '/process') return { page: 'process' };
  if (clean === '/blog') return { page: 'blog' };
  if (clean.startsWith('/blog/')) {
    const slug = decodeURIComponent(clean.slice('/blog/'.length)).trim();
    if (slug) return { page: 'blog', slug };
  }
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/quote') return { page: 'quote' };
  if (clean === '/admin') return { page: 'admin' };
  return { page: 'home' };
}

function buildOrganizationSchema(origin: string, companyName: string) {
  return {
    '@type': 'ProfessionalService',
    '@id': `${origin}/#organization`,
    name: companyName,
    url: `${origin}/`,
    logo: toAbsoluteUrl(OFFICIAL_OG_IMAGE_PATH, origin),
    image: toAbsoluteUrl(OFFICIAL_OG_IMAGE_PATH, origin),
    description:
      'Remote-first international IT services agency based in Lahore, Pakistan offering web development, mobile app development, AI automation, AI chatbots, UI/UX design, SEO services, digital marketing, and content writing.',
    email: 'travixsolutions@gmail.com',
    telephone: '+923426434356',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Lahore',
      addressRegion: 'Punjab',
      addressCountry: 'PK',
    },
    areaServed: [
      { '@type': 'Country', name: 'Pakistan' },
      { '@type': 'AdministrativeArea', name: 'Worldwide (Remote)' },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '00:00',
        closes: '23:59',
      },
    ],
    founder: {
      '@type': 'Person',
      name: 'Bilawal Razzaq',
      jobTitle: 'CEO & Co-Founder',
      sameAs: 'https://www.linkedin.com/in/bilawal-razzaq-275906415/',
    },
    employee: [
      {
        '@type': 'Person',
        name: 'Muhammad Sami',
        jobTitle: 'HR Manager',
        sameAs: 'https://www.linkedin.com/in/muhammad-sami-091431458',
      },
    ],
    sameAs: [...SOCIAL_PROFILE_URLS],
    serviceType: SERVICES.map((s) => s.title),
  };
}

function buildBreadcrumb(origin: string, items: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path, origin),
    })),
  };
}

export function getSeoMetadata(
  route: PageRoute,
  siteConfig: Pick<SiteConfig, 'companyName'>,
  projects: ProjectRecord[],
  originInput?: string,
): SeoMetadata {
  const origin = normalizeOrigin(originInput || DEFAULT_CANONICAL_ORIGIN);
  const companyName = siteConfig.companyName || 'TRAVIX SOLUTIONS';
  const defaultImage = toAbsoluteUrl(OFFICIAL_OG_IMAGE_PATH, origin);
  const orgSchema = buildOrganizationSchema(origin, companyName);
  const websiteSchema = {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: companyName,
    inLanguage: 'en',
    publisher: { '@id': `${origin}/#organization` },
  };

  let title = `${companyName} — Web, App, AI & SEO Agency in Pakistan`;
  let description =
    'Leading IT services agency in Lahore, Pakistan offering web & mobile apps, AI automation, chatbots, UI/UX design, SEO, and digital marketing worldwide.';
  let keywords = AGENCY_KEYWORDS.home;
  let canonicalPath = '/';
  let robots: SeoMetadata['robots'] = 'index, follow';
  let ogType: SeoMetadata['ogType'] = 'website';
  let ogImage = defaultImage;
  let ogImageAlt = `${companyName} — Web, Mobile App, AI Automation & SEO Agency in Pakistan`;
  const graph: Array<Record<string, unknown>> = [orgSchema, websiteSchema];

  switch (route.page) {
    case 'home': {
      canonicalPath = '/';
      title = `${companyName} — Web, App, AI & SEO Agency in Pakistan`;
      description =
        'Leading IT services agency in Lahore, Pakistan offering web & mobile apps, AI automation, chatbots, UI/UX design, SEO, and digital marketing worldwide.';
      keywords = AGENCY_KEYWORDS.home;
      break;
    }
    case 'about': {
      canonicalPath = '/about';
      title = `About Us | IT Agency in Lahore — ${companyName}`;
      description =
        'Meet TRAVIX SOLUTIONS, a remote-first IT agency in Lahore, Pakistan led by Bilawal Razzaq & Muhammad Sami, building web, mobile, AI, and SEO solutions.';
      keywords = AGENCY_KEYWORDS.about;
      graph.push(
        {
          '@type': 'AboutPage',
          '@id': `${origin}/about#webpage`,
          url: `${origin}/about`,
          name: title,
          description,
          isPartOf: { '@id': `${origin}/#website` },
          about: { '@id': `${origin}/#organization` },
        },
        buildBreadcrumb(origin, [
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ]),
      );
      break;
    }
    case 'services': {
      canonicalPath = '/services';
      title = `IT & Digital Services in Pakistan — ${companyName}`;
      description =
        'Explore 8 core IT services: web development, mobile apps, AI automation, chatbots, UI/UX design, SEO, digital marketing, and content writing.';
      keywords = AGENCY_KEYWORDS.services;
      graph.push(
        {
          '@type': 'CollectionPage',
          '@id': `${origin}/services#webpage`,
          url: `${origin}/services`,
          name: title,
          description,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: SERVICES.map((svc, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: svc.title,
              url: `${origin}/services/${svc.slug}`,
            })),
          },
        },
        buildBreadcrumb(origin, [
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
        ]),
      );
      break;
    }
    case 'service-detail': {
      const svc = SERVICES.find((s) => s.slug === route.slug) || SERVICES[0];
      canonicalPath = `/services/${svc.slug}`;
      const titleLabel = /services$/i.test(svc.title) ? svc.title : `${svc.title} Services`;
      title = clampMetaLength(`${titleLabel} in Pakistan — ${companyName}`, 60);
      description = clampMetaLength(
        `${svc.shortDescription} Trusted ${svc.title.toLowerCase()} agency in Lahore, Pakistan serving clients globally.`,
        158,
      );
      keywords = AGENCY_KEYWORDS[svc.slug] || AGENCY_KEYWORDS.services;
      graph.push(
        {
          '@type': 'Service',
          '@id': `${origin}${canonicalPath}#service`,
          name: svc.title,
          serviceType: svc.title,
          description: svc.overview,
          provider: { '@id': `${origin}/#organization` },
          areaServed: [
            { '@type': 'Country', name: 'Pakistan' },
            { '@type': 'AdministrativeArea', name: 'Worldwide' },
          ],
          url: `${origin}${canonicalPath}`,
        },
        buildBreadcrumb(origin, [
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
          { name: svc.title, path: canonicalPath },
        ]),
      );
      if (svc.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: svc.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        });
      }
      break;
    }
    case 'portfolio': {
      canonicalPath = '/portfolio';
      title = `Portfolio & Case Studies — ${companyName}`;
      description =
        'View web development, mobile app, UI/UX design, AI automation, and digital marketing projects crafted by TRAVIX SOLUTIONS for clients globally.';
      keywords = AGENCY_KEYWORDS.portfolio;
      graph.push(
        {
          '@type': 'CollectionPage',
          '@id': `${origin}/portfolio#webpage`,
          url: `${origin}/portfolio`,
          name: title,
          description,
          isPartOf: { '@id': `${origin}/#website` },
        },
        buildBreadcrumb(origin, [
          { name: 'Home', path: '/' },
          { name: 'Portfolio', path: '/portfolio' },
        ]),
      );
      break;
    }
    case 'project-detail': {
      const proj = projects.find((p) => p.id === route.id);
      canonicalPath = `/projects/${encodeURIComponent(route.id)}`;
      if (proj) {
        title = clampMetaLength(`${proj.title} — ${companyName} Portfolio`, 60);
        description = clampMetaLength(
          `${proj.shortDescription} Built by TRAVIX SOLUTIONS (${proj.category}).`,
          158,
        );
        keywords = [
          proj.title,
          proj.category,
          ...(proj.technologies || []).slice(0, 6),
          'TRAVIX SOLUTIONS portfolio',
          'software agency Pakistan',
        ];
        if (proj.thumbnailUrl || proj.images?.[0]) {
          ogImage = toAbsoluteUrl(proj.thumbnailUrl || proj.images[0], origin);
          ogImageAlt = `${proj.title} — ${proj.category} project by ${companyName}`;
        }
        graph.push({
          '@type': 'CreativeWork',
          '@id': `${origin}${canonicalPath}#project`,
          name: proj.title,
          description: proj.shortDescription,
          url: `${origin}${canonicalPath}`,
          image: ogImage,
          creator: { '@id': `${origin}/#organization` },
          genre: proj.category,
          keywords: (proj.technologies || []).join(', '),
        });
      } else {
        title = `Project Details — ${companyName}`;
        description =
          'Explore detailed architecture, technologies used, and outcomes for projects delivered by TRAVIX SOLUTIONS across web, mobile, UI/UX, and AI.';
        keywords = AGENCY_KEYWORDS.portfolio;
      }
      graph.push(
        buildBreadcrumb(origin, [
          { name: 'Home', path: '/' },
          { name: 'Portfolio', path: '/portfolio' },
          { name: proj ? proj.title : 'Project Details', path: canonicalPath },
        ]),
      );
      break;
    }
    case 'process': {
      canonicalPath = '/process';
      title = `Our 6-Step Delivery Process — ${companyName}`;
      description =
        'See how TRAVIX SOLUTIONS takes web, mobile, AI, and SEO projects from discovery and UI/UX design to development, QA testing, and launch support.';
      keywords = AGENCY_KEYWORDS.process;
      graph.push(
        buildBreadcrumb(origin, [
          { name: 'Home', path: '/' },
          { name: 'Our Process', path: '/process' },
        ]),
      );
      break;
    }
    case 'blog': {
      const post = route.slug ? BLOG_POSTS.find((p) => p.id === route.slug) : undefined;
      if (post) {
        canonicalPath = `/blog/${post.id}`;
        ogType = 'article';
        title = clampMetaLength(`${post.title} — ${companyName}`, 60);
        description = clampMetaLength(
          `${post.excerpt} Practical guide by TRAVIX SOLUTIONS in Pakistan.`,
          158,
        );
        keywords = [post.category, 'IT blog Pakistan', 'TRAVIX SOLUTIONS', ...post.title.split(' ').slice(0, 4)];
        graph.push(
          {
            '@type': 'BlogPosting',
            '@id': `${origin}${canonicalPath}#article`,
            headline: post.title,
            description: post.excerpt,
            articleSection: post.category,
            url: `${origin}${canonicalPath}`,
            image: ogImage,
            author: { '@id': `${origin}/#organization` },
            publisher: { '@id': `${origin}/#organization` },
            mainEntityOfPage: `${origin}${canonicalPath}`,
          },
          buildBreadcrumb(origin, [
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path: canonicalPath },
          ]),
        );
      } else {
        canonicalPath = '/blog';
        title = `Tech Blog: Web, AI & SEO Guides — ${companyName}`;
        description =
          'Read practical guides on custom web development, AI workflow automation, technical SEO, and UI/UX best practices from our engineering team.';
        keywords = AGENCY_KEYWORDS.blog;
        graph.push(
          {
            '@type': 'Blog',
            '@id': `${origin}/blog#blog`,
            url: `${origin}/blog`,
            name: `${companyName} Blog`,
            description,
            publisher: { '@id': `${origin}/#organization` },
            blogPost: BLOG_POSTS.map((p) => ({
              '@type': 'BlogPosting',
              headline: p.title,
              url: `${origin}/blog/${p.id}`,
            })),
          },
          buildBreadcrumb(origin, [
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
          ]),
        );
      }
      break;
    }
    case 'contact': {
      canonicalPath = '/contact';
      title = `Contact Us | 24/7 Support in Pakistan — ${companyName}`;
      description =
        'Contact TRAVIX SOLUTIONS in Lahore, Pakistan via WhatsApp (+923426434356) or email for 24/7 support on web, mobile app, AI, and SEO projects.';
      keywords = AGENCY_KEYWORDS.contact;
      graph.push(
        {
          '@type': 'ContactPage',
          '@id': `${origin}/contact#webpage`,
          url: `${origin}/contact`,
          name: title,
          description,
          isPartOf: { '@id': `${origin}/#website` },
          about: { '@id': `${origin}/#organization` },
        },
        buildBreadcrumb(origin, [
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ]),
      );
      break;
    }
    case 'quote': {
      canonicalPath = '/quote';
      title = `Get a Free Project Quote — ${companyName}`;
      description =
        'Request a free, tailored quote for website development, mobile apps, AI automation, chatbots, UI/UX design, or SEO services from TRAVIX SOLUTIONS.';
      keywords = AGENCY_KEYWORDS.quote;
      graph.push(
        buildBreadcrumb(origin, [
          { name: 'Home', path: '/' },
          { name: 'Get a Quote', path: '/quote' },
        ]),
      );
      break;
    }
    case 'admin': {
      canonicalPath = '/admin';
      title = `Admin Console — ${companyName}`;
      description = `Restricted administration dashboard for ${companyName}.`;
      keywords = [];
      robots = 'noindex, nofollow';
      break;
    }
  }

  return {
    title,
    description,
    keywords: keywords.join(', '),
    canonicalPath,
    canonicalUrl: toAbsoluteUrl(canonicalPath, origin),
    robots,
    ogType,
    ogImage,
    ogImageAlt,
    siteName: companyName,
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': graph,
    },
  };
}

function upsertMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string,
): void {
  if (typeof document === 'undefined') return;
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!content) {
    if (tag) tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applySeoToDocument(meta: SeoMetadata): void {
  if (typeof document === 'undefined') return;
  document.title = meta.title;

  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'keywords', meta.keywords);
  upsertMetaTag('name', 'robots', meta.robots);
  upsertMetaTag('name', 'author', meta.siteName);
  upsertMetaTag('name', 'geo.region', 'PK-PB');
  upsertMetaTag('name', 'geo.placename', 'Lahore, Pakistan');

  upsertLinkTag('canonical', meta.canonicalUrl);

  upsertMetaTag('property', 'og:type', meta.ogType);
  upsertMetaTag('property', 'og:site_name', meta.siteName);
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', meta.canonicalUrl);
  upsertMetaTag('property', 'og:image', meta.ogImage);
  upsertMetaTag('property', 'og:image:alt', meta.ogImageAlt);
  upsertMetaTag('property', 'og:locale', 'en_US');

  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', meta.ogImage);
  upsertMetaTag('name', 'twitter:image:alt', meta.ogImageAlt);

  const scriptId = 'travix-jsonld';
  let ld = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!ld) {
    ld = document.createElement('script');
    ld.id = scriptId;
    ld.type = 'application/ld+json';
    document.head.appendChild(ld);
  }
  ld.textContent = JSON.stringify(meta.structuredData);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export interface SitemapEntry {
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  lastmod?: string;
}

export function getPublicSitemapEntries(projects?: ProjectRecord[]): SitemapEntry[] {
  const projectList =
    projects && projects.length > 0
      ? projects
      : PORTFOLIO_PROJECTS.map(sampleProjectToRecord);

  const entries: SitemapEntry[] = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/services', changefreq: 'weekly', priority: '0.9' },
    ...SERVICES.map((svc) => ({
      path: `/services/${svc.slug}`,
      changefreq: 'monthly' as const,
      priority: '0.9',
    })),
    { path: '/portfolio', changefreq: 'weekly', priority: '0.85' },
    ...projectList.map((proj) => ({
      path: `/projects/${encodeURIComponent(proj.id)}`,
      changefreq: 'monthly' as const,
      priority: '0.75',
    })),
    { path: '/about', changefreq: 'monthly', priority: '0.8' },
    { path: '/process', changefreq: 'monthly', priority: '0.75' },
    { path: '/blog', changefreq: 'weekly', priority: '0.8' },
    ...BLOG_POSTS.map((post) => ({
      path: `/blog/${post.id}`,
      changefreq: 'monthly' as const,
      priority: '0.75',
    })),
    { path: '/contact', changefreq: 'monthly', priority: '0.8' },
    { path: '/quote', changefreq: 'monthly', priority: '0.85' },
  ];
  return entries;
}

export function buildSitemapXml(
  originInput?: string,
  projects?: ProjectRecord[],
  lastmodDate?: string,
): string {
  const origin = normalizeOrigin(originInput || DEFAULT_CANONICAL_ORIGIN);
  const lastmod = lastmodDate || new Date().toISOString().slice(0, 10);
  const urls = getPublicSitemapEntries(projects)
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(toAbsoluteUrl(entry.path, origin))}</loc>
    <lastmod>${escapeXml(entry.lastmod || lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function buildRobotsTxt(originInput?: string): string {
  const origin = normalizeOrigin(originInput || DEFAULT_CANONICAL_ORIGIN);
  return `User-agent: Googlebot
Allow: /
Allow: /travix-favicon.ico
Allow: /travix-favicon.png
Allow: /favicon.ico
Disallow: /admin
Disallow: /api/

User-agent: Googlebot-Image
Allow: /
Allow: /travix-favicon.ico
Allow: /travix-favicon.png
Allow: /favicon.ico
Allow: /brand/
Disallow: /admin
Disallow: /api/

User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`;
}

/**
 * Injects route-specific SEO tags into built index.html on Express SSR fallback
 * so crawlers and social link unfurlers receive accurate metadata without JS.
 */
export function injectSeoIntoHtml(html: string, meta: SeoMetadata): string {
  const safeJsonLd = JSON.stringify(meta.structuredData).replace(/</g, '\\u003c');
  const injectedTags = [
    `<title>${escapeHtmlAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
    meta.keywords
      ? `<meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />`
      : '',
    `<meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />`,
    `<meta name="author" content="${escapeHtmlAttr(meta.siteName)}" />`,
    `<meta name="geo.region" content="PK-PB" />`,
    `<meta name="geo.placename" content="Lahore, Pakistan" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `<meta property="og:type" content="${escapeHtmlAttr(meta.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(meta.siteName)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
    `<script id="travix-jsonld" type="application/ld+json">${safeJsonLd}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');

  const stripped = html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+(?:name="(?:description|keywords|robots|author|geo\.region|geo\.placename|twitter:[^"]+)"|property="og:[^"]+")[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<script[^>]*id="travix-jsonld"[^>]*>[\s\S]*?<\/script>\s*/gi, '');

  return stripped.replace('</head>', `    ${injectedTags}\n  </head>`);
}
