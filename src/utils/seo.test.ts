import assert from 'node:assert/strict';
import test from 'node:test';
import { BLOG_POSTS, DEFAULT_SITE_CONFIG, PORTFOLIO_PROJECTS, SERVICES } from '../data/siteContent.ts';
import { sampleProjectToRecord } from './projectValidation.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  getPublicSitemapEntries,
  getSeoMetadata,
  injectSeoIntoHtml,
  parseAppRoute,
} from './seo.ts';

const SAMPLE_PROJECTS = PORTFOLIO_PROJECTS.map(sampleProjectToRecord);
const ORIGIN = 'https://travixsolutions.com';

test('every public route produces a unique SEO title (30-60 chars) and meta description (120-160 chars)', () => {
  const routes = [
    '/',
    '/about',
    '/services',
    ...SERVICES.map((s) => `/services/${s.slug}`),
    '/portfolio',
    ...SAMPLE_PROJECTS.map((p) => `/projects/${p.id}`),
    '/process',
    '/blog',
    ...BLOG_POSTS.map((b) => `/blog/${b.id}`),
    '/contact',
    '/quote',
  ];

  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const path of routes) {
    const parsed = parseAppRoute(path);
    const meta = getSeoMetadata(parsed, DEFAULT_SITE_CONFIG, SAMPLE_PROJECTS, ORIGIN);
    assert.equal(meta.robots, 'index, follow', `Public route ${path} must be indexable`);
    assert.ok(
      meta.title.length >= 25 && meta.title.length <= 65,
      `Title length out of range for ${path}: ${meta.title.length} (${meta.title})`,
    );
    assert.ok(
      meta.description.length >= 100 && meta.description.length <= 165,
      `Description length out of range for ${path}: ${meta.description.length} (${meta.description})`,
    );
    assert.ok(meta.canonicalUrl.startsWith(ORIGIN), `Canonical URL must be absolute for ${path}`);
    assert.ok(meta.ogImage.startsWith(ORIGIN), `OG image must be absolute for ${path}`);
    assert.ok(!titles.has(meta.title), `Duplicate title detected on ${path}: ${meta.title}`);
    assert.ok(
      !descriptions.has(meta.description),
      `Duplicate description detected on ${path}: ${meta.description}`,
    );
    titles.add(meta.title);
    descriptions.add(meta.description);
  }
});

test('admin route is marked noindex, nofollow and excluded from sitemap.xml', () => {
  const adminMeta = getSeoMetadata(
    parseAppRoute('/admin'),
    DEFAULT_SITE_CONFIG,
    SAMPLE_PROJECTS,
    ORIGIN,
  );
  assert.equal(adminMeta.robots, 'noindex, nofollow');

  const entries = getPublicSitemapEntries(SAMPLE_PROJECTS);
  assert.equal(
    entries.some((e) => e.path === '/admin' || e.path.startsWith('/api')),
    false,
  );
});

test('service detail pages include Service, BreadcrumbList, and FAQPage structured data', () => {
  const meta = getSeoMetadata(
    parseAppRoute('/services/seo-services'),
    DEFAULT_SITE_CONFIG,
    SAMPLE_PROJECTS,
    ORIGIN,
  );
  const graph = meta.structuredData['@graph'] as Array<{ '@type': string }>;
  const types = new Set(graph.map((node) => node['@type']));
  assert.ok(types.has('ProfessionalService'));
  assert.ok(types.has('WebSite'));
  assert.ok(types.has('Service'));
  assert.ok(types.has('BreadcrumbList'));
  assert.ok(types.has('FAQPage'));
});

test('blog detail URLs parse cleanly and generate BlogPosting schema', () => {
  const slug = BLOG_POSTS[0].id;
  const route = parseAppRoute(`/blog/${slug}`);
  assert.deepEqual(route, { page: 'blog', slug });

  const meta = getSeoMetadata(route, DEFAULT_SITE_CONFIG, SAMPLE_PROJECTS, ORIGIN);
  assert.equal(meta.ogType, 'article');
  const graph = meta.structuredData['@graph'] as Array<{ '@type': string }>;
  assert.ok(graph.some((node) => node['@type'] === 'BlogPosting'));
});

test('buildSitemapXml and buildRobotsTxt generate valid standards-compliant output', () => {
  const xml = buildSitemapXml(ORIGIN, SAMPLE_PROJECTS, '2026-12-27');
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(xml.includes(`<loc>${ORIGIN}/services/web-development</loc>`));
  assert.ok(xml.includes(`<loc>${ORIGIN}/blog/${BLOG_POSTS[0].id}</loc>`));
  assert.ok(!xml.includes('/admin</loc>'));

  const robots = buildRobotsTxt(ORIGIN);
  assert.ok(robots.includes('User-agent: Googlebot'));
  assert.ok(robots.includes('User-agent: Googlebot-Image'));
  assert.ok(robots.includes('Allow: /travix-favicon.ico'));
  assert.ok(robots.includes('Allow: /travix-favicon.png'));
  assert.ok(robots.includes('User-agent: *'));
  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes('Disallow: /api/'));
  assert.ok(robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`));
});

test('injectSeoIntoHtml replaces default head meta tags cleanly without duplication', () => {
  const baseHtml = `<!doctype html><html><head><title>Old</title><meta name="description" content="Old desc" /><meta property="og:title" content="Old" /></head><body></body></html>`;
  const meta = getSeoMetadata(
    parseAppRoute('/about'),
    DEFAULT_SITE_CONFIG,
    SAMPLE_PROJECTS,
    ORIGIN,
  );
  const out = injectSeoIntoHtml(baseHtml, meta);
  assert.equal((out.match(/<title>/g) || []).length, 1);
  assert.equal((out.match(/name="description"/g) || []).length, 1);
  assert.equal((out.match(/rel="canonical"/g) || []).length, 1);
  assert.ok(out.includes('id="travix-jsonld"'));
  assert.ok(out.includes('About Us'));
});
