import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  createProject,
  deleteUploadedProjectImage,
  importStarterProjects,
  removeProject,
  updateProject,
  uploadProjectImage,
} from '../lib/firebase';
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  type ProjectCategory,
  type ProjectRecord,
  type ProjectStatus,
} from '../types/site';
import {
  MAX_PROJECT_FEATURES,
  MAX_PROJECT_IMAGES,
  MAX_PROJECT_TECHNOLOGIES,
  filterAndSortProjects,
  formatCompletionDate,
  isSafeImageUrl,
  parseLineList,
  parseTagList,
  validateImageFileClient,
  validateProjectDraft,
} from '../utils/projectValidation';

interface AdminProjectsManagerProps {
  projects: ProjectRecord[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNavigate: (path: string) => void;
}

interface FormState {
  title: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailUrl: string;
  images: string[];
  technologiesText: string;
  category: ProjectCategory;
  liveDemoUrl: string;
  githubUrl: string;
  status: ProjectStatus;
  completionDate: string;
  featuresText: string;
  featured: boolean;
  published: boolean;
}

const EMPTY_FORM: FormState = {
  title: '',
  shortDescription: '',
  fullDescription: '',
  thumbnailUrl: '',
  images: [],
  technologiesText: '',
  category: 'Web Development',
  liveDemoUrl: '',
  githubUrl: '',
  status: 'Completed',
  completionDate: '',
  featuresText: '',
  featured: false,
  published: true,
};

const STATUS_BADGE: Record<ProjectStatus, string> = {
  Completed:
    'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  'In Progress':
    'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/25',
  Upcoming:
    'bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/25',
};

export function AdminProjectsManager({
  projects,
  loading,
  onRefresh,
  onNavigate,
}: AdminProjectsManagerProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [externalImageUrl, setExternalImageUrl] = useState('');
  const [importingSamples, setImportingSamples] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const thumbInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(
    () => filterAndSortProjects(projects, { category: categoryFilter, search }),
    [projects, categoryFilter, search],
  );

  const stats = useMemo(() => {
    const published = projects.filter((p) => p.published).length;
    const featured = projects.filter((p) => p.featured).length;
    const inProgress = projects.filter((p) => p.status === 'In Progress').length;
    return { total: projects.length, published, featured, inProgress };
  }, [projects]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setExternalImageUrl('');
    setEditorOpen(true);
  };

  const openEdit = (project: ProjectRecord) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      shortDescription: project.shortDescription,
      fullDescription: project.fullDescription,
      thumbnailUrl: project.thumbnailUrl || '',
      images: Array.isArray(project.images) ? [...project.images] : [],
      technologiesText: (project.technologies || []).join(', '),
      category: project.category,
      liveDemoUrl: project.liveDemoUrl || '',
      githubUrl: project.githubUrl || '',
      status: project.status,
      completionDate: project.completionDate || '',
      featuresText: (project.features || []).join('\n'),
      featured: Boolean(project.featured),
      published: Boolean(project.published),
    });
    setFormErrors({});
    setExternalImageUrl('');
    setEditorOpen(true);
  };

  const closeEditor = () => {
    if (saving || uploadingThumb || uploadingGallery) return;
    setEditorOpen(false);
    setEditingId(null);
    setFormErrors({});
  };

  const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateImageFileClient(file);
    if (!check.valid) {
      setFormErrors((prev) => ({ ...prev, thumbnailUrl: check.error || 'Invalid file.' }));
      return;
    }

    setUploadingThumb(true);
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.thumbnailUrl;
      return next;
    });
    try {
      const uploadedUrl = await uploadProjectImage(file);
      setForm((prev) => ({
        ...prev,
        thumbnailUrl: uploadedUrl,
      }));
      showNotice('success', 'Thumbnail uploaded securely.');
    } catch (err) {
      setFormErrors((prev) => ({
        ...prev,
        thumbnailUrl: err instanceof Error ? err.message : 'Thumbnail upload failed.',
      }));
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleUploadGallery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = MAX_PROJECT_IMAGES - form.images.length;
    if (remainingSlots <= 0) {
      setFormErrors((prev) => ({
        ...prev,
        images: `Maximum ${MAX_PROJECT_IMAGES} gallery images reached.`,
      }));
      return;
    }

    const batch = files.slice(0, remainingSlots);
    for (const file of batch) {
      const check = validateImageFileClient(file);
      if (!check.valid) {
        setFormErrors((prev) => ({ ...prev, images: check.error || 'Invalid image.' }));
        return;
      }
    }

    setUploadingGallery(true);
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.images;
      return next;
    });
    try {
      const uploaded: string[] = [];
      for (const file of batch) {
        const url = await uploadProjectImage(file);
        uploaded.push(url);
      }
      setForm((prev) => ({
        ...prev,
        thumbnailUrl: prev.thumbnailUrl || uploaded[0] || '',
        images: [...prev.images, ...uploaded].slice(0, MAX_PROJECT_IMAGES),
      }));
      showNotice('success', `Uploaded ${uploaded.length} screenshot${uploaded.length === 1 ? '' : 's'}.`);
    } catch (err) {
      setFormErrors((prev) => ({
        ...prev,
        images: err instanceof Error ? err.message : 'Image upload failed.',
      }));
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleAddExternalImage = () => {
    const url = externalImageUrl.trim();
    if (!url) return;
    if (!isSafeImageUrl(url)) {
      setFormErrors((prev) => ({
        ...prev,
        images: 'Enter a valid http(s) image URL.',
      }));
      return;
    }
    if (form.images.length >= MAX_PROJECT_IMAGES) {
      setFormErrors((prev) => ({
        ...prev,
        images: `Maximum ${MAX_PROJECT_IMAGES} gallery images allowed.`,
      }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      thumbnailUrl: prev.thumbnailUrl || url,
      images: [...prev.images, url],
    }));
    setExternalImageUrl('');
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.images;
      return next;
    });
  };

  const handleRemoveGalleryImage = (url: string, idx: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
    if (url.startsWith('/uploads/projects/')) {
      void deleteUploadedProjectImage(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent, publishOverride?: boolean) => {
    e.preventDefault();
    const technologies = parseTagList(form.technologiesText, MAX_PROJECT_TECHNOLOGIES, 40);
    const features = parseLineList(form.featuresText, MAX_PROJECT_FEATURES, 180);
    const published = publishOverride ?? form.published;

    const candidate = {
      title: form.title.trim(),
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      thumbnailUrl: form.thumbnailUrl.trim(),
      images: form.images,
      technologies,
      category: form.category,
      liveDemoUrl: form.liveDemoUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      status: form.status,
      completionDate: form.completionDate.trim(),
      features,
      featured: form.featured,
      published,
    };

    const validation = validateProjectDraft(candidate);
    if (!validation.valid) {
      setFormErrors(validation.errors as Record<string, string>);
      showNotice('error', 'Please fix the highlighted fields before saving.');
      return;
    }

    setSaving(true);
    setFormErrors({});
    try {
      if (editingId) {
        await updateProject(editingId, candidate);
        showNotice('success', `Updated "${candidate.title}" successfully.`);
      } else {
        await createProject(candidate);
        showNotice(
          'success',
          published
            ? `"${candidate.title}" is now published on the live portfolio.`
            : `"${candidate.title}" saved as a draft.`,
        );
      }
      setEditorOpen(false);
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error
          ? 'Could not save project to Firestore. Confirm admin access and try again.'
          : 'Failed to save project.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleField = async (
    project: ProjectRecord,
    field: 'featured' | 'published',
  ) => {
    setTogglingId(project.id);
    try {
      await updateProject(project.id, {
        title: project.title,
        shortDescription: project.shortDescription,
        fullDescription: project.fullDescription,
        thumbnailUrl: project.thumbnailUrl,
        images: project.images || [],
        technologies: project.technologies || [],
        category: project.category,
        liveDemoUrl: project.liveDemoUrl || '',
        githubUrl: project.githubUrl || '',
        status: project.status,
        completionDate: project.completionDate || '',
        features: project.features || [],
        featured: field === 'featured' ? !project.featured : project.featured,
        published: field === 'published' ? !project.published : project.published,
        visualVariant: project.visualVariant,
        isSample: project.isSample,
      });
      await onRefresh();
      showNotice(
        'success',
        field === 'featured'
          ? project.featured
            ? `"${project.title}" removed from Featured.`
            : `"${project.title}" marked as Featured.`
          : project.published
            ? `"${project.title}" moved to Draft.`
            : `"${project.title}" published live.`,
      );
    } catch {
      showNotice('error', 'Failed to update project status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const target = pendingDelete;
      await removeProject(target.id);
      const urlsToClean = new Set<string>([
        ...(target.images || []),
        ...(target.thumbnailUrl ? [target.thumbnailUrl] : []),
      ]);
      for (const u of urlsToClean) {
        if (u.startsWith('/uploads/projects/')) {
          await deleteUploadedProjectImage(u);
        }
      }
      setPendingDelete(null);
      await onRefresh();
      showNotice('success', `Deleted "${target.title}" from your portfolio.`);
    } catch {
      showNotice('error', 'Could not delete project right now.');
    } finally {
      setDeleting(false);
    }
  };

  const handleImportSamples = async () => {
    setImportingSamples(true);
    try {
      const count = await importStarterProjects();
      await onRefresh();
      showNotice('success', `Imported ${count} starter projects into Firestore. You can edit or delete them anytime.`);
    } catch {
      showNotice('error', 'Could not import starter projects. Verify Firestore admin rules.');
    } finally {
      setImportingSamples(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[#7C3AED] focus:outline-none dark:focus:border-[#A78BFA]';

  const parsedTechPreview = useMemo(
    () => parseTagList(form.technologiesText, MAX_PROJECT_TECHNOLOGIES, 40),
    [form.technologiesText],
  );
  const parsedFeatureCount = useMemo(
    () => parseLineList(form.featuresText, MAX_PROJECT_FEATURES, 180).length,
    [form.featuresText],
  );

  return (
    <div className="space-y-6">
      {/* Notification banner */}
      {notice && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : 'border-rose-500/35 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {notice.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            {notice.text}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Projects', value: stats.total },
          { label: 'Published Live', value: stats.published },
          { label: 'Featured Work', value: stats.featured },
          { label: 'In Progress', value: stats.inProgress },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--card-shadow)]"
          >
            <p className="text-xs font-medium text-[var(--text-muted)]">{stat.label}</p>
            <p className="mt-1.5 font-[var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Controls bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--card-shadow)]">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none h-4 w-4 text-[var(--text-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects by title, tech, or category..."
              aria-label="Search admin projects"
              className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-input)] pl-10 pr-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter projects by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
          >
            <option value="All">All Categories</option>
            {PROJECT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {projects.length === 0 && (
            <button
              type="button"
              disabled={importingSamples}
              onClick={() => void handleImportSamples()}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[#7C3AED]/50 disabled:opacity-60 transition-colors"
            >
              {importingSamples ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4 text-[var(--text-accent)]" />
              )}
              Import Starter Projects
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] px-4 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_rgba(124,58,237,0.28)] hover:brightness-105 transition-all"
          >
            <Plus className="h-4 w-4" />
            Add New Project
          </button>
        </div>
      </div>

      {/* Projects list / table */}
      {loading ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--text-accent)] mx-auto" />
          <p className="mt-2 text-sm text-[var(--text-muted)]">Loading projects...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface)] p-12 text-center space-y-3">
          <ImageIcon className="h-8 w-8 text-[var(--text-subtle)] mx-auto" />
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            {projects.length === 0 ? 'No projects saved in Firestore yet' : 'No matching projects'}
          </h3>
          <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
            {projects.length === 0
              ? 'Publish your first real project using "Add New Project", or import the 6 starter showcase projects to edit them directly.'
              : 'Try adjusting your search query or selecting a different category.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Visibility</th>
                  <th className="px-4 py-3.5">Featured</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-[var(--bg-secondary)]/55 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center justify-center">
                          {project.thumbnailUrl || project.images?.[0] ? (
                            <img
                              src={project.thumbnailUrl || project.images[0]}
                              alt={project.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-4 w-4 text-[var(--text-subtle)]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[var(--text-primary)] truncate max-w-[260px]">
                            {project.title}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] truncate max-w-[260px] mt-0.5">
                            {project.completionDate
                              ? `Completed ${formatCompletionDate(project.completionDate)}`
                              : `${project.technologies?.slice(0, 3).join(', ') || 'No tech listed'}`}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[var(--text-secondary)] whitespace-nowrap">
                      {project.category}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[project.status]}`}
                      >
                        {project.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={togglingId === project.id}
                        onClick={() => void handleToggleField(project, 'published')}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                          project.published
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                            : 'border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {project.published ? (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            Draft
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={togglingId === project.id}
                        onClick={() => void handleToggleField(project, 'featured')}
                        aria-label={
                          project.featured
                            ? `Unmark ${project.title} as featured`
                            : `Mark ${project.title} as featured`
                        }
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                          project.featured
                            ? 'border-amber-400/50 bg-amber-400/15 text-amber-500'
                            : 'border-[var(--border-default)] text-[var(--text-subtle)] hover:text-amber-500'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${project.featured ? 'fill-current' : ''}`} />
                      </button>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {project.published && (
                          <button
                            type="button"
                            onClick={() => onNavigate(`/projects/${project.id}`)}
                            aria-label={`View ${project.title}`}
                            title="Open live page"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--text-accent)] hover:border-[#7C3AED]/45 transition-colors"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(project)}
                          aria-label={`Edit ${project.title}`}
                          title="Edit project"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[#7C3AED]/45 transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(project)}
                          aria-label={`Delete ${project.title}`}
                          title="Delete project"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-default)] text-[var(--text-muted)] hover:text-rose-500 hover:border-rose-500/40 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Project Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-[var(--bg-modal-backdrop)] backdrop-blur-md p-4 sm:py-8"
          onClick={closeEditor}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit Project' : 'Add New Project'}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[0_32px_90px_rgba(15,23,42,0.28)] dark:shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {editingId ? 'Edit Project' : 'Add New Project'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Published projects appear immediately on the public portfolio.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                aria-label="Close project editor"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleSubmit(e)}
              noValidate
              className="p-6 space-y-6"
            >
              {/* Core info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="proj-title" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Project Title *
                  </label>
                  <input
                    id="proj-title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. NovaPay Mobile Banking App"
                    className={inputClass}
                  />
                  {formErrors.title && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{formErrors.title}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="proj-category" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Project Category *
                  </label>
                  <select
                    id="proj-category"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })}
                    className={inputClass}
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  {formErrors.category && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{formErrors.category}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="proj-status" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Project Status *
                  </label>
                  <select
                    id="proj-status"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                    className={inputClass}
                  >
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="proj-date" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Completion Date
                  </label>
                  <input
                    id="proj-date"
                    type="date"
                    value={form.completionDate}
                    onChange={(e) => setForm({ ...form, completionDate: e.target.value })}
                    className={inputClass}
                  />
                  {formErrors.completionDate && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{formErrors.completionDate}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-5">
                  <label className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="h-4 w-4 accent-[#7C3AED]"
                    />
                    Mark as Featured
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) => setForm({ ...form, published: e.target.checked })}
                      className="h-4 w-4 accent-[#7C3AED]"
                    />
                    Published Live
                  </label>
                </div>
              </div>

              {/* Descriptions */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="proj-short" className="text-xs font-medium text-[var(--text-secondary)]">
                      Short Description * (shown on cards)
                    </label>
                    <span className="text-[11px] text-[var(--text-subtle)]">
                      {form.shortDescription.length}/260
                    </span>
                  </div>
                  <textarea
                    id="proj-short"
                    rows={2}
                    maxLength={260}
                    value={form.shortDescription}
                    onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                    placeholder="Concise one-sentence summary for portfolio cards..."
                    className={inputClass}
                  />
                  {formErrors.shortDescription && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{formErrors.shortDescription}</p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="proj-full" className="text-xs font-medium text-[var(--text-secondary)]">
                      Full Description * (shown on project details page)
                    </label>
                    <span className="text-[11px] text-[var(--text-subtle)]">
                      {form.fullDescription.length}/5000
                    </span>
                  </div>
                  <textarea
                    id="proj-full"
                    rows={5}
                    maxLength={5000}
                    value={form.fullDescription}
                    onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
                    placeholder="Explain the challenge, architecture, solution, and outcomes..."
                    className={inputClass}
                  />
                  {formErrors.fullDescription && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{formErrors.fullDescription}</p>
                  )}
                </div>
              </div>

              {/* Thumbnail / Cover upload */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Project Thumbnail / Cover Image
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      JPG, PNG, WebP, or GIF up to 5 MB. Stored securely.
                    </p>
                  </div>
                  <input
                    ref={thumbInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => void handleUploadThumbnail(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingThumb}
                    onClick={() => thumbInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#7C3AED]/35 bg-[#7C3AED]/10 px-3 py-1.5 text-xs font-medium text-[var(--text-accent)] hover:bg-[#7C3AED]/20 disabled:opacity-60"
                  >
                    {uploadingThumb ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload Cover
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-start">
                  <div className="h-24 w-36 shrink-0 overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] flex items-center justify-center">
                    {form.thumbnailUrl && isSafeImageUrl(form.thumbnailUrl) ? (
                      <img
                        src={form.thumbnailUrl}
                        alt="Cover preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-[var(--text-subtle)]" />
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <input
                      value={form.thumbnailUrl}
                      onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                      placeholder="Or paste an image URL (https://...)"
                      aria-label="Project thumbnail URL"
                      className={inputClass}
                    />
                    {form.thumbnailUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          const prevUrl = form.thumbnailUrl;
                          setForm({ ...form, thumbnailUrl: '' });
                          if (
                            prevUrl.startsWith('/uploads/projects/') &&
                            !form.images.includes(prevUrl)
                          ) {
                            void deleteUploadedProjectImage(prevUrl);
                          }
                        }}
                        className="text-xs text-rose-600 dark:text-rose-400 hover:underline"
                      >
                        Remove thumbnail
                      </button>
                    )}
                  </div>
                </div>
                {formErrors.thumbnailUrl && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{formErrors.thumbnailUrl}</p>
                )}
              </div>

              {/* Multiple Project Images / Screenshots */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Project Screenshots & Gallery ({form.images.length}/{MAX_PROJECT_IMAGES})
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Upload multiple screenshots or add external image URLs.
                    </p>
                  </div>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => void handleUploadGallery(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingGallery || form.images.length >= MAX_PROJECT_IMAGES}
                    onClick={() => galleryInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B82F6]/35 bg-[#3B82F6]/10 px-3 py-1.5 text-xs font-medium text-[var(--text-accent-blue)] hover:bg-[#3B82F6]/20 disabled:opacity-60"
                  >
                    {uploadingGallery ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload Screenshots
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    value={externalImageUrl}
                    onChange={(e) => setExternalImageUrl(e.target.value)}
                    placeholder="Add screenshot URL (https://...)"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={handleAddExternalImage}
                    className="shrink-0 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] hover:border-[#7C3AED]/50"
                  >
                    Add URL
                  </button>
                </div>

                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {form.images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="group relative overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] aspect-[4/3]"
                      >
                        <img
                          src={url}
                          alt={`Screenshot ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-[#09090B]/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-2">
                          <button
                            type="button"
                            onClick={() => setForm((prev) => ({ ...prev, thumbnailUrl: url }))}
                            className="rounded-md bg-white/90 px-2 py-1 text-[10px] font-semibold text-[#09090B] hover:bg-white"
                          >
                            {form.thumbnailUrl === url ? 'Cover' : 'Set Cover'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(url, idx)}
                            className="rounded-md bg-rose-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-rose-700"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {formErrors.images && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{formErrors.images}</p>
                )}
              </div>

              {/* Tech stack & Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="proj-tech" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Technologies Used (comma-separated)
                  </label>
                  <textarea
                    id="proj-tech"
                    rows={3}
                    value={form.technologiesText}
                    onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                    placeholder="React, Node.js, TypeScript, Firebase, Tailwind CSS"
                    className={inputClass}
                  />
                  {parsedTechPreview.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {parsedTechPreview.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="proj-features" className="text-xs font-medium text-[var(--text-secondary)]">
                      Key Features (one per line)
                    </label>
                    <span className="text-[11px] text-[var(--text-subtle)]">
                      {parsedFeatureCount}/{MAX_PROJECT_FEATURES}
                    </span>
                  </div>
                  <textarea
                    id="proj-features"
                    rows={3}
                    value={form.featuresText}
                    onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                    placeholder={'Responsive mobile-first design\nReal-time analytics dashboard\nRole-based admin security'}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="proj-demo" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Live Demo URL (optional)
                  </label>
                  <input
                    id="proj-demo"
                    type="url"
                    value={form.liveDemoUrl}
                    onChange={(e) => setForm({ ...form, liveDemoUrl: e.target.value })}
                    placeholder="https://your-project-demo.com"
                    className={inputClass}
                  />
                  {formErrors.liveDemoUrl && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{formErrors.liveDemoUrl}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="proj-github" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    GitHub Repository URL (optional)
                  </label>
                  <input
                    id="proj-github"
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    placeholder="https://github.com/username/repo"
                    className={inputClass}
                  />
                  {formErrors.githubUrl && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{formErrors.githubUrl}</p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--border-subtle)] pt-5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={closeEditor}
                  className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving || uploadingThumb || uploadingGallery}
                  onClick={(e) => void handleSubmit(e, false)}
                  className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[#7C3AED]/50 disabled:opacity-60"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  disabled={saving || uploadingThumb || uploadingGallery}
                  onClick={(e) => void handleSubmit(e, true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(124,58,237,0.28)] hover:brightness-105 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? 'Save & Publish' : 'Publish Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[var(--bg-modal-backdrop)] backdrop-blur-md p-4"
          onClick={() => !deleting && setPendingDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm project deletion"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-rose-500/35 bg-[var(--bg-surface)] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.5)] space-y-4"
          >
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Delete Project?
            </h3>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              This will permanently remove <strong className="text-[var(--text-primary)]">{pendingDelete.title}</strong> from your database and public portfolio, along with any uploaded images.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="rounded-xl border border-[var(--border-default)] px-4 py-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
