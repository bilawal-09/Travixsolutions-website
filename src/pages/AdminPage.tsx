import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CheckCircle2,
  FolderKanban,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { BrandLogo, ForwardTSymbol } from '../components/BrandLogo';
import {
  ADMIN_EMAIL,
  auth,
  fetchAllProjectsAdmin,
  fetchConversationMessages,
  fetchConversations,
  fetchLeads,
  fetchSubscribers,
  isAuthorizedAdminUser,
  removeConversation,
  removeLead,
  removeSubscriber,
  saveSiteConfig,
  signInAdminWithGoogle,
  signOutAdmin,
  updateLeadStatus,
} from '../lib/firebase';
import type {
  ChatMessageRecord,
  ConversationRecord,
  LeadRecord,
  LeadStatus,
  ProjectRecord,
  SiteConfig,
  SubscriberRecord,
} from '../types/site';
import { AdminProjectsManager } from '../components/AdminProjectsManager';
import { generateSafeId } from '../utils/validation';

interface AdminPageProps {
  config: SiteConfig;
  onConfigUpdated: (next: SiteConfig) => void;
  onNavigate: (path: string) => void;
}

type AdminTab = 'projects' | 'settings' | 'knowledge' | 'leads' | 'conversations' | 'subscribers';

export function AdminPage({ config, onConfigUpdated, onNavigate }: AdminPageProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('projects');
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [quickRepliesText, setQuickRepliesText] = useState(config.quickReplies.join('\n'));
  const [savingConfig, setSavingConfig] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');

  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [convMessages, setConvMessages] = useState<ChatMessageRecord[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const authorized = isAuthorizedAdminUser(user);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    setDraft(config);
    setQuickRepliesText(config.quickReplies.join('\n'));
  }, [config]);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const [projectRows, leadRows, convRows, subRows] = await Promise.all([
        fetchAllProjectsAdmin(),
        fetchLeads(),
        fetchConversations(),
        fetchSubscribers(),
      ]);
      setProjects(projectRows);
      setLeads(leadRows);
      setConversations(convRows);
      setSubscribers(subRows);
    } catch (err) {
      setDataError(
        err instanceof Error
          ? 'Could not load admin records from Firestore. Verify security rules and admin email access.'
          : 'Failed to load data.',
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && authorized) {
      void loadAdminData();
    }
  }, [authReady, authorized, loadAdminData]);

  const handleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSaveConfig = async () => {
    setSavingConfig(true);
    setSaveFeedback('');
    try {
      const cleanedQuickReplies = quickRepliesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 8);
      const next: SiteConfig = {
        ...draft,
        quickReplies: cleanedQuickReplies.length > 0 ? cleanedQuickReplies : config.quickReplies,
      };
      await saveSiteConfig(next);
      onConfigUpdated(next);
      setSaveFeedback('Changes saved to Firestore and applied live.');
    } catch {
      setSaveFeedback('Failed to save configuration. Ensure you are signed in as an authorized admin.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleInspectConversation = async (convId: string) => {
    setSelectedConvId(convId);
    setLoadingMessages(true);
    try {
      const rows = await fetchConversationMessages(convId);
      setConvMessages(rows);
    } catch {
      setConvMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen pt-36 pb-20 flex flex-col items-center justify-center gap-4 px-5">
        <ForwardTSymbol className="h-9 w-auto animate-pulse motion-reduce:animate-none" />
        <Loader2 className="h-5 w-5 animate-spin text-[var(--text-accent)]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-36 pb-24 px-5 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-8 text-center space-y-5">
          <div className="flex justify-center pb-1">
            <BrandLogo size="admin" />
          </div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Admin Console</h1>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Sign in with the authorized administrator Google account ({ADMIN_EMAIL}) to manage portfolio projects, the AI chatbot, knowledge base, collected leads, and chat transcripts.
          </p>
          {authError && (
            <p className="text-xs text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-500/30 rounded-xl p-3">
              {authError}
            </p>
          )}
          <button
            type="button"
            disabled={signingIn}
            onClick={handleSignIn}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-medium text-[#FAFAFA] hover:bg-[#6D28D9] disabled:opacity-60 transition-colors"
          >
            {signingIn && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen pt-36 pb-24 px-5 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-8 text-center space-y-4">
          <div className="flex justify-center pb-1">
            <BrandLogo size="compact" />
          </div>
          <ShieldAlert className="h-8 w-8 text-rose-500 dark:text-rose-400 mx-auto" />
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Access Restricted</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Signed in as {user.email}. Only the authorized administrator account ({ADMIN_EMAIL}) can view private leads and update chatbot settings.
          </p>
          <button
            type="button"
            onClick={() => signOutAdmin()}
            className="rounded-xl border border-[var(--border-default)] px-4 py-2.5 text-sm text-[var(--text-primary)] hover:border-[#7C3AED]/50 dark:hover:border-[#A78BFA]/50"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none';

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[var(--border-subtle)]">
          <div>
            <div className="mb-2 flex items-center gap-2.5">
              <ForwardTSymbol className="h-5 w-auto" />
              <p className="text-xs font-medium text-[var(--text-accent)]">
                TRAVIX SOLUTIONS · Admin Console
              </p>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              Projects, Chatbot, Leads & Knowledge Base
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">Signed in as {user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadAdminData()}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-primary)] shadow-[var(--card-shadow)] hover:border-[#7C3AED]/50 dark:hover:border-[#A78BFA]/50 transition-colors"
            >
              Refresh Data
            </button>
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-muted)] shadow-[var(--card-shadow)] hover:text-[var(--text-primary)] transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 py-6 border-b border-[var(--border-subtle)]" role="tablist">
          {(
            [
              { id: 'projects', label: `Projects (${projects.length})`, icon: FolderKanban },
              { id: 'settings', label: 'Chatbot & Brand', icon: Save },
              { id: 'knowledge', label: 'FAQs & Knowledge', icon: MessageSquare },
              { id: 'leads', label: `Leads (${leads.length})`, icon: Users },
              { id: 'conversations', label: `Conversations (${conversations.length})`, icon: MessageSquare },
              { id: 'subscribers', label: `Subscribers (${subscribers.length})`, icon: Mail },
            ] as Array<{ id: AdminTab; label: string; icon: typeof Save }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#7C3AED] text-[#FAFAFA]'
                  : 'border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-[var(--card-shadow)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {dataError && (
          <div className="mt-6 rounded-xl border border-rose-500/35 bg-rose-50 dark:bg-rose-950/30 p-4 text-sm text-rose-700 dark:text-rose-200">
            {dataError}
          </div>
        )}

        <div className="pt-8">
          {tab === 'projects' && (
            <AdminProjectsManager
              projects={projects}
              loading={loadingData}
              onRefresh={loadAdminData}
              onNavigate={onNavigate}
            />
          )}

          {tab === 'settings' && (
            <div className="max-w-3xl space-y-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
                <div>
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">AI Chatbot Status</h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Enable or hide the floating support widget across the website.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={draft.enabled}
                    onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })}
                    className="h-5 w-5 accent-[#7C3AED]"
                  />
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {draft.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Company Name</label>
                  <input
                    value={draft.companyName}
                    onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Contact Email</label>
                  <input
                    value={draft.contactEmail}
                    onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5">WhatsApp Number</label>
                  <input
                    value={draft.whatsappNumber}
                    onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Location Label</label>
                  <input
                    value={draft.location}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Office Hours</label>
                <input
                  value={draft.officeHours}
                  onChange={(e) => setDraft({ ...draft, officeHours: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  Chatbot Welcome Message
                </label>
                <textarea
                  rows={5}
                  value={draft.welcomeMessage}
                  onChange={(e) => setDraft({ ...draft, welcomeMessage: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  Company About Summary (used by chatbot)
                </label>
                <textarea
                  rows={3}
                  value={draft.aboutSummary}
                  onChange={(e) => setDraft({ ...draft, aboutSummary: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  Quick-Reply Buttons (one per line, up to 8)
                </label>
                <textarea
                  rows={4}
                  value={quickRepliesText}
                  onChange={(e) => setQuickRepliesText(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={() => void handleSaveConfig()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-medium text-[#FAFAFA] hover:bg-[#6D28D9] disabled:opacity-60"
                >
                  {savingConfig ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Configuration
                </button>
                {saveFeedback && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-accent)]">
                    <CheckCircle2 className="h-4 w-4" />
                    {saveFeedback}
                  </span>
                )}
              </div>
            </div>
          )}

          {tab === 'knowledge' && (
            <div className="space-y-8">
              <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">Chatbot FAQs</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        faqs: [
                          ...draft.faqs,
                          { id: generateSafeId('faq'), question: '', answer: '' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#7C3AED]/30 dark:border-[#A78BFA]/35 bg-[#7C3AED]/10 dark:bg-[#7C3AED]/15 px-3 py-2 text-xs font-medium text-[var(--text-accent)] hover:bg-[#7C3AED]/20"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add FAQ
                  </button>
                </div>
                <div className="space-y-4">
                  {draft.faqs.map((faq, idx) => (
                    <div key={faq.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <input
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...draft.faqs];
                            next[idx] = { ...faq, question: e.target.value };
                            setDraft({ ...draft, faqs: next });
                          }}
                          placeholder="Question"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          aria-label="Remove FAQ"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              faqs: draft.faqs.filter((item) => item.id !== faq.id),
                            })
                          }
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-default)] text-[var(--text-muted)] hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const next = [...draft.faqs];
                          next[idx] = { ...faq, answer: e.target.value };
                          setDraft({ ...draft, faqs: next });
                        }}
                        placeholder="Approved answer"
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">Custom Knowledge Notes</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        customKnowledge: [
                          ...draft.customKnowledge,
                          { id: generateSafeId('kb'), title: '', content: '' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#7C3AED]/30 dark:border-[#A78BFA]/35 bg-[#7C3AED]/10 dark:bg-[#7C3AED]/15 px-3 py-2 text-xs font-medium text-[var(--text-accent)] hover:bg-[#7C3AED]/20"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Knowledge Note
                  </button>
                </div>
                <div className="space-y-4">
                  {draft.customKnowledge.map((entry, idx) => (
                    <div key={entry.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <input
                          value={entry.title}
                          onChange={(e) => {
                            const next = [...draft.customKnowledge];
                            next[idx] = { ...entry, title: e.target.value };
                            setDraft({ ...draft, customKnowledge: next });
                          }}
                          placeholder="Topic title"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          aria-label="Remove note"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              customKnowledge: draft.customKnowledge.filter((k) => k.id !== entry.id),
                            })
                          }
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-default)] text-[var(--text-muted)] hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={entry.content}
                        onChange={(e) => {
                          const next = [...draft.customKnowledge];
                          next[idx] = { ...entry, content: e.target.value };
                          setDraft({ ...draft, customKnowledge: next });
                        }}
                        placeholder="Approved facts for the AI assistant"
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-6 space-y-4">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">Service Descriptions (Chatbot Context)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draft.serviceSummaries.map((svc, idx) => (
                    <div key={svc.slug} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 space-y-2">
                      <p className="text-sm font-medium text-[var(--text-primary)]">{svc.title}</p>
                      <textarea
                        rows={2}
                        value={svc.description}
                        onChange={(e) => {
                          const next = [...draft.serviceSummaries];
                          next[idx] = { ...svc, description: e.target.value };
                          setDraft({ ...draft, serviceSummaries: next });
                        }}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={() => void handleSaveConfig()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-medium text-[#FAFAFA] hover:bg-[#6D28D9]"
                >
                  <Save className="h-4 w-4" />
                  Save Knowledge Base
                </button>
                {saveFeedback && <span className="text-xs text-[var(--text-accent)]">{saveFeedback}</span>}
              </div>
            </div>
          )}

          {tab === 'leads' && (
            <div className="space-y-4">
              {loadingData ? (
                <div className="py-12 text-center text-[var(--text-muted)]">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                </div>
              ) : leads.length === 0 ? (
                <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-8 text-center text-sm text-[var(--text-muted)]">
                  No inquiries collected yet. Submissions from Contact, Quote, and the AI chatbot will appear here.
                </p>
              ) : (
                leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <p className="text-base font-semibold text-[var(--text-primary)]">{lead.fullName}</p>
                        <p className="text-xs text-[var(--text-accent)]">
                          {lead.email}
                          {lead.phone ? ` · ${lead.phone}` : ''}
                          {' · '}
                          {lead.service}
                          {' · '}
                          Source: {lead.source}
                        </p>
                        {lead.budget && (
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">Budget: {lead.budget}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Update status for ${lead.fullName}`}
                          value={lead.status}
                          onChange={async (e) => {
                            if (!lead.id) return;
                            const nextStatus = e.target.value as LeadStatus;
                            await updateLeadStatus(lead.id, nextStatus, lead.notes);
                            setLeads((prev) =>
                              prev.map((row) =>
                                row.id === lead.id ? { ...row, status: nextStatus } : row,
                              ),
                            );
                          }}
                          className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-input)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="qualified">Qualified</option>
                          <option value="closed">Closed</option>
                        </select>
                        <button
                          type="button"
                          aria-label={`Delete lead ${lead.fullName}`}
                          onClick={async () => {
                            if (!lead.id) return;
                            await removeLead(lead.id);
                            setLeads((prev) => prev.filter((row) => row.id !== lead.id));
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-default)] text-[var(--text-muted)] hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">{lead.description}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'conversations' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-3">
                {conversations.length === 0 ? (
                  <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-8 text-center text-sm text-[var(--text-muted)]">
                    No chatbot conversations recorded yet.
                  </p>
                ) : (
                  conversations.map((conv) => (
                    <div
                      key={conv.id}
                      className={`rounded-xl border p-4 transition-colors cursor-pointer ${
                        selectedConvId === conv.id
                          ? 'border-[#7C3AED]/55 dark:border-[#A78BFA]/55 bg-[#7C3AED]/10 dark:bg-[#7C3AED]/12'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] hover:border-[#7C3AED]/30'
                      }`}
                      onClick={() => conv.id && void handleInspectConversation(conv.id)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {conv.visitorLabel} · {conv.language.toUpperCase()}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] line-clamp-2 mt-1">{conv.preview}</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Delete conversation"
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (!conv.id) return;
                            await removeConversation(conv.id);
                            setConversations((prev) => prev.filter((c) => c.id !== conv.id));
                            if (selectedConvId === conv.id) {
                              setSelectedConvId(null);
                              setConvMessages([]);
                            }
                          }}
                          className="text-[var(--text-muted)] hover:text-rose-500 p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-5 min-h-[300px]">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Transcript</h2>
                  {!selectedConvId ? (
                    <p className="text-sm text-[var(--text-muted)]">Select a conversation on the left to read its messages.</p>
                  ) : loadingMessages ? (
                    <Loader2 className="h-5 w-5 animate-spin text-[var(--text-accent)]" />
                  ) : convMessages.length === 0 ? (
                    <p className="text-sm text-[var(--text-muted)]">No messages found in this session.</p>
                  ) : (
                    <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                      {convMessages.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-xl p-3 text-sm leading-relaxed ${
                            m.role === 'user'
                              ? 'bg-[#7C3AED]/12 dark:bg-[#7C3AED]/20 border border-[#7C3AED]/30 dark:border-[#7C3AED]/35 text-[var(--text-primary)] ml-6'
                              : 'bg-[var(--bg-secondary)] border border-[var(--border-default)] text-[var(--text-secondary)] mr-6'
                          }`}
                        >
                          <p className="text-[11px] font-medium text-[var(--text-accent)] mb-1">
                            {m.role === 'user' ? 'Visitor' : 'Assistant'}
                          </p>
                          <p className="whitespace-pre-line">{m.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'subscribers' && (
            <div className="max-w-2xl space-y-2.5">
              {subscribers.length === 0 ? (
                <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] p-8 text-center text-sm text-[var(--text-muted)]">
                  No newsletter subscribers yet.
                </p>
              ) : (
                subscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] px-4 py-3 text-sm"
                  >
                    <span className="text-[var(--text-primary)] break-all">{sub.email}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${sub.email}`}
                      onClick={async () => {
                        if (!sub.id) return;
                        await removeSubscriber(sub.id);
                        setSubscribers((prev) => prev.filter((s) => s.id !== sub.id));
                      }}
                      className="text-[var(--text-muted)] hover:text-rose-500 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
