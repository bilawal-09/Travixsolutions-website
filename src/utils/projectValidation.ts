import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  type PortfolioProject,
  type ProjectCategory,
  type ProjectRecord,
  type ProjectStatus,
} from '../types/site';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PROJECT_IMAGES = 12;
export const MAX_PROJECT_TECHNOLOGIES = 20;
export const MAX_PROJECT_FEATURES = 20;

export function isSafeHttpUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value) return false;
  if (value.length > 500) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeImageUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || value.length > 500) return false;
  if (value.startsWith('/uploads/projects/') || value.startsWith('/src/assets/') || value.startsWith('/assets/')) {
    return !value.includes('..') && /^\/[a-zA-Z0-9._\-\/]+$/.test(value);
  }
  return isSafeHttpUrl(value);
}

export function parseTagList(raw: string, maxItems: number, maxLength: number): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[\n,]+/)) {
    const cleaned = part.trim().slice(0, maxLength);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
    if (result.length >= maxItems) break;
  }
  return result;
}

export function parseLineList(raw: string, maxItems: number, maxLength: number): string[] {
  const result: string[] = [];
  for (const line of raw.split('\n')) {
    const cleaned = line.trim().replace(/^[-*•]\s*/, '').slice(0, maxLength);
    if (!cleaned) continue;
    result.push(cleaned);
    if (result.length >= maxItems) break;
  }
  return result;
}

export function slugifyProjectId(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'project'}-${suffix}`;
}

export function validateImageFileClient(file: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  const allowed = ALLOWED_IMAGE_MIME_TYPES as readonly string[];
  if (!allowed.includes(file.type)) {
    return {
      valid: false,
      error: `"${file.name}" is not a supported image format. Use JPG, PNG, WebP, or GIF.`,
    };
  }
  if (file.size <= 0) {
    return { valid: false, error: `"${file.name}" is empty.` };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 5 MB limit.`,
    };
  }
  return { valid: true };
}

export interface ProjectDraftInput {
  title: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailUrl: string;
  images: string[];
  technologies: string[];
  category: string;
  liveDemoUrl?: string;
  githubUrl?: string;
  status: string;
  completionDate?: string;
  features: string[];
  featured: boolean;
  published: boolean;
}

export function validateProjectDraft(input: ProjectDraftInput): {
  valid: boolean;
  errors: Partial<Record<keyof ProjectDraftInput, string>>;
} {
  const errors: Partial<Record<keyof ProjectDraftInput, string>> = {};

  const title = input.title.trim();
  if (title.length < 2 || title.length > 120) {
    errors.title = 'Title must be between 2 and 120 characters.';
  }

  const shortDesc = input.shortDescription.trim();
  if (shortDesc.length < 5 || shortDesc.length > 260) {
    errors.shortDescription = 'Short description must be between 5 and 260 characters.';
  }

  const fullDesc = input.fullDescription.trim();
  if (fullDesc.length < 10 || fullDesc.length > 5000) {
    errors.fullDescription = 'Full description must be between 10 and 5,000 characters.';
  }

  if (input.thumbnailUrl.trim() && !isSafeImageUrl(input.thumbnailUrl)) {
    errors.thumbnailUrl = 'Thumbnail must be a valid http(s) URL or uploaded image path.';
  }

  if (input.images.length > MAX_PROJECT_IMAGES) {
    errors.images = `Maximum ${MAX_PROJECT_IMAGES} gallery images allowed.`;
  } else if (input.images.some((url) => !isSafeImageUrl(url))) {
    errors.images = 'All gallery images must be valid http(s) URLs or uploaded image paths.';
  }

  if (input.technologies.length > MAX_PROJECT_TECHNOLOGIES) {
    errors.technologies = `Maximum ${MAX_PROJECT_TECHNOLOGIES} technologies allowed.`;
  }

  if (input.features.length > MAX_PROJECT_FEATURES) {
    errors.features = `Maximum ${MAX_PROJECT_FEATURES} key features allowed.`;
  }

  if (!(PROJECT_CATEGORIES as readonly string[]).includes(input.category)) {
    errors.category = 'Please select a valid project category.';
  }

  if (!(PROJECT_STATUSES as readonly string[]).includes(input.status)) {
    errors.status = 'Please select a valid project status.';
  }

  if (input.liveDemoUrl?.trim() && !isSafeHttpUrl(input.liveDemoUrl)) {
    errors.liveDemoUrl = 'Live demo URL must start with http:// or https://.';
  }

  if (input.githubUrl?.trim() && !isSafeHttpUrl(input.githubUrl)) {
    errors.githubUrl = 'GitHub URL must start with http:// or https://.';
  }

  if (
    input.completionDate?.trim() &&
    !/^\d{4}-\d{2}-\d{2}$/.test(input.completionDate.trim())
  ) {
    errors.completionDate = 'Completion date must use YYYY-MM-DD format.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function mapSampleCategoryToProjectCategory(
  category: PortfolioProject['category'],
): ProjectCategory {
  switch (category) {
    case 'Websites':
      return 'Web Development';
    case 'Mobile Apps':
      return 'Mobile Apps';
    case 'UI/UX Design':
      return 'UI/UX Design';
    case 'AI Solutions':
      return 'AI & Automation';
    case 'Digital Marketing':
      return 'Digital Marketing';
  }
}

export function sampleProjectToRecord(sample: PortfolioProject): ProjectRecord {
  return {
    id: sample.id,
    title: sample.title,
    shortDescription: sample.shortDescription,
    fullDescription: sample.fullSummary,
    thumbnailUrl: sample.imageUrl || '',
    images: sample.imageUrl ? [sample.imageUrl] : [],
    technologies: sample.stack,
    category: mapSampleCategoryToProjectCategory(sample.category),
    status: 'Completed' as ProjectStatus,
    features: sample.deliverables,
    featured:
      sample.id === 'sample-commerce-hub' || sample.id === 'sample-ai-orchestrator',
    published: true,
    visualVariant: sample.visualVariant,
    isSample: true,
  };
}

export function filterAndSortProjects(
  projects: ProjectRecord[],
  options: { category?: string; search?: string; onlyFeatured?: boolean },
): ProjectRecord[] {
  const category = options.category && options.category !== 'All' ? options.category : null;
  const query = (options.search || '').trim().toLowerCase();

  const filtered = projects.filter((project) => {
    if (options.onlyFeatured && !project.featured) return false;
    if (category && project.category !== category) return false;
    if (!query) return true;
    const haystack = [
      project.title,
      project.shortDescription,
      project.fullDescription,
      project.category,
      project.status,
      ...project.technologies,
      ...project.features,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  return filtered.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const dateA = a.completionDate || '';
    const dateB = b.completionDate || '';
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    return a.title.localeCompare(b.title);
  });
}

export function formatCompletionDate(dateStr?: string): string {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(dt.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}
