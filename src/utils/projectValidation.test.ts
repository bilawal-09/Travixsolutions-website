import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortProjects,
  isSafeHttpUrl,
  isSafeImageUrl,
  parseLineList,
  parseTagList,
  validateImageFileClient,
  validateProjectDraft,
} from './projectValidation.ts';
import type { ProjectRecord } from '../types/site.ts';

test('isSafeHttpUrl rejects javascript and data schemes', () => {
  assert.equal(isSafeHttpUrl('https://travixsolutions.com'), true);
  assert.equal(isSafeHttpUrl('http://example.com/demo'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('not-a-url'), false);
});

test('isSafeImageUrl allows safe uploads and https URLs and blocks traversal', () => {
  assert.equal(isSafeImageUrl('/uploads/projects/proj-abc123.png'), true);
  assert.equal(isSafeImageUrl('/src/assets/images/demo.jpg'), true);
  assert.equal(isSafeImageUrl('https://cdn.example.com/screen.webp'), true);
  assert.equal(isSafeImageUrl('/uploads/projects/../../etc/passwd'), false);
  assert.equal(isSafeImageUrl('javascript:void(0)'), false);
});

test('parseTagList deduplicates and enforces caps', () => {
  const tags = parseTagList('React, Node.js, react, Python\nFlutter', 3, 20);
  assert.deepEqual(tags, ['React', 'Node.js', 'Python']);
});

test('parseLineList strips bullet prefixes and empties', () => {
  const lines = parseLineList('- Fast checkout\n• Role based auth\n\n* Dark mode', 5, 100);
  assert.deepEqual(lines, ['Fast checkout', 'Role based auth', 'Dark mode']);
});

test('validateImageFileClient enforces type and 5MB cap', () => {
  assert.equal(
    validateImageFileClient({ name: 'shot.png', type: 'image/png', size: 1024 }).valid,
    true,
  );
  assert.equal(
    validateImageFileClient({ name: 'evil.svg', type: 'image/svg+xml', size: 512 }).valid,
    false,
  );
  assert.equal(
    validateImageFileClient({ name: 'huge.jpg', type: 'image/jpeg', size: 6 * 1024 * 1024 }).valid,
    false,
  );
});

test('validateProjectDraft flags invalid URLs and short copy', () => {
  const bad = validateProjectDraft({
    title: 'A',
    shortDescription: 'Hi',
    fullDescription: 'Short',
    thumbnailUrl: 'javascript:alert(1)',
    images: [],
    technologies: ['React'],
    category: 'Unknown',
    liveDemoUrl: 'ftp://example.com',
    githubUrl: 'javascript:void(0)',
    status: 'Invalid',
    completionDate: '12/20/2026',
    features: [],
    featured: false,
    published: true,
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.shortDescription);
  assert.ok(bad.errors.fullDescription);
  assert.ok(bad.errors.thumbnailUrl);
  assert.ok(bad.errors.category);
  assert.ok(bad.errors.status);
  assert.ok(bad.errors.liveDemoUrl);
  assert.ok(bad.errors.githubUrl);
  assert.ok(bad.errors.completionDate);

  const ok = validateProjectDraft({
    title: 'Nova Commerce Platform',
    shortDescription: 'Headless e-commerce storefront with fast checkout.',
    fullDescription: 'A complete headless e-commerce web application built for global retailers.',
    thumbnailUrl: '/uploads/projects/proj-1.png',
    images: ['/uploads/projects/proj-1.png'],
    technologies: ['React', 'Node.js'],
    category: 'E-commerce',
    liveDemoUrl: 'https://demo.example.com',
    githubUrl: 'https://github.com/example/nova',
    status: 'Completed',
    completionDate: '2026-12-01',
    features: ['Multi-currency checkout'],
    featured: true,
    published: true,
  });
  assert.equal(ok.valid, true);
});

test('filterAndSortProjects filters by category/search and prioritizes featured', () => {
  const rows: ProjectRecord[] = [
    {
      id: 'p1',
      title: 'Alpha Store',
      shortDescription: 'Online retail platform',
      fullDescription: 'Full storefront with Stripe',
      thumbnailUrl: '',
      images: [],
      technologies: ['React', 'Node.js'],
      category: 'E-commerce',
      status: 'Completed',
      completionDate: '2026-11-01',
      features: ['Fast cart'],
      featured: false,
      published: true,
    },
    {
      id: 'p2',
      title: 'Beta AI Copilot',
      shortDescription: 'Workflow automation suite',
      fullDescription: 'Automated support assistant',
      thumbnailUrl: '',
      images: [],
      technologies: ['Python', 'OpenAI'],
      category: 'AI & Automation',
      status: 'In Progress',
      completionDate: '2026-10-01',
      features: ['Smart triage'],
      featured: true,
      published: true,
    },
  ];

  const all = filterAndSortProjects(rows, {});
  assert.equal(all[0].id, 'p2');
  const bySearch = filterAndSortProjects(rows, { search: 'stripe' });
  assert.deepEqual(
    bySearch.map((p) => p.id),
    ['p1'],
  );
  const byCat = filterAndSortProjects(rows, { category: 'AI & Automation' });
  assert.deepEqual(
    byCat.map((p) => p.id),
    ['p2'],
  );
});
