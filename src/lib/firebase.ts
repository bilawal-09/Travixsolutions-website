import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DEFAULT_SITE_CONFIG, PORTFOLIO_PROJECTS } from '../data/siteContent';
import type {
  ChatMessageRecord,
  ConversationRecord,
  LeadRecord,
  LeadStatus,
  ProjectRecord,
  SiteConfig,
  SubscriberRecord,
} from '../types/site';
import {
  MAX_PROJECT_FEATURES,
  MAX_PROJECT_IMAGES,
  MAX_PROJECT_TECHNOLOGIES,
  isSafeHttpUrl,
  isSafeImageUrl,
  sampleProjectToRecord,
  slugifyProjectId,
} from '../utils/projectValidation';
import { generateSafeId, sanitizeDocumentId, truncatePreview } from '../utils/validation';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'bilawal09e@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function isAuthorizedAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return user.email === ADMIN_EMAIL;
}

const SITE_CONFIG_PATH = 'siteConfig';
const SITE_CONFIG_DOC_ID = 'chatbot';

export async function fetchSiteConfig(): Promise<SiteConfig> {
  const docRef = doc(db, SITE_CONFIG_PATH, SITE_CONFIG_DOC_ID);
  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      return DEFAULT_SITE_CONFIG;
    }
    const data = snap.data() as Partial<SiteConfig>;
    const normalizeBrand = (value: string | undefined, fallback: string) =>
      typeof value === 'string' && value.trim()
        ? value
            .replace(/Aetheris Digital/gi, 'TRAVIX SOLUTIONS')
            .replace(/\bTRAVIXSOLUTIONS\b/gi, 'TRAVIX SOLUTIONS')
        : fallback;
    const normalizeEmail = (value: string | undefined) => {
      if (typeof value !== 'string' || !value.trim()) return DEFAULT_SITE_CONFIG.contactEmail;
      return value.trim().toLowerCase() === 'hello@aetherisdigital.example'
        ? DEFAULT_SITE_CONFIG.contactEmail
        : value.trim();
    };
    const normalizeWhatsApp = (value: string | undefined) => {
      if (typeof value !== 'string' || !value.trim()) return DEFAULT_SITE_CONFIG.whatsappNumber;
      return value.replace(/\D/g, '') === '15550199000'
        ? DEFAULT_SITE_CONFIG.whatsappNumber
        : value.trim();
    };
    const normalizeOfficeHours = (value: string | undefined) => {
      if (typeof value !== 'string' || !value.trim()) return DEFAULT_SITE_CONFIG.officeHours;
      return value.trim() === 'Mon – Sat · 9:00 AM – 6:00 PM (UTC)'
        ? DEFAULT_SITE_CONFIG.officeHours
        : value.trim();
    };
    return {
      ...DEFAULT_SITE_CONFIG,
      ...data,
      companyName: normalizeBrand(data.companyName, DEFAULT_SITE_CONFIG.companyName),
      welcomeMessage: normalizeBrand(data.welcomeMessage, DEFAULT_SITE_CONFIG.welcomeMessage),
      aboutSummary: normalizeBrand(data.aboutSummary, DEFAULT_SITE_CONFIG.aboutSummary),
      contactEmail: normalizeEmail(data.contactEmail),
      whatsappNumber: normalizeWhatsApp(data.whatsappNumber),
      officeHours: normalizeOfficeHours(data.officeHours),
      quickReplies: Array.isArray(data.quickReplies)
        ? data.quickReplies
        : DEFAULT_SITE_CONFIG.quickReplies,
      faqs: Array.isArray(data.faqs) ? data.faqs : DEFAULT_SITE_CONFIG.faqs,
      customKnowledge: Array.isArray(data.customKnowledge)
        ? data.customKnowledge
        : DEFAULT_SITE_CONFIG.customKnowledge,
      serviceSummaries: Array.isArray(data.serviceSummaries)
        ? data.serviceSummaries
        : DEFAULT_SITE_CONFIG.serviceSummaries,
    };
  } catch (error) {
    console.warn('Using default site configuration (Firestore read unavailable):', error);
    return DEFAULT_SITE_CONFIG;
  }
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const path = `${SITE_CONFIG_PATH}/${SITE_CONFIG_DOC_ID}`;
  const docRef = doc(db, SITE_CONFIG_PATH, SITE_CONFIG_DOC_ID);
  try {
    await setDoc(docRef, {
      enabled: Boolean(config.enabled),
      companyName: config.companyName.trim().slice(0, 80),
      welcomeMessage: config.welcomeMessage.trim().slice(0, 1000),
      contactEmail: config.contactEmail.trim().slice(0, 120),
      whatsappNumber: config.whatsappNumber.trim().slice(0, 32),
      location: config.location.trim().slice(0, 120),
      officeHours: config.officeHours.trim().slice(0, 120),
      aboutSummary: config.aboutSummary.trim().slice(0, 1500),
      quickReplies: config.quickReplies.slice(0, 8).map((q) => q.trim().slice(0, 80)).filter(Boolean),
      faqs: config.faqs.slice(0, 30).map((f) => ({
        id: sanitizeDocumentId(f.id || generateSafeId('faq')),
        question: f.question.trim().slice(0, 400),
        answer: f.answer.trim().slice(0, 1500),
      })),
      customKnowledge: config.customKnowledge.slice(0, 30).map((k) => ({
        id: sanitizeDocumentId(k.id || generateSafeId('kb')),
        title: k.title.trim().slice(0, 160),
        content: k.content.trim().slice(0, 2000),
      })),
      serviceSummaries: config.serviceSummaries.slice(0, 12).map((s) => ({
        slug: sanitizeDocumentId(s.slug),
        title: s.title.trim().slice(0, 120),
        description: s.description.trim().slice(0, 600),
      })),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitLead(input: {
  fullName: string;
  email: string;
  phone?: string;
  companyName?: string;
  service: string;
  budget?: string;
  description: string;
  source: 'contact' | 'quote' | 'chatbot';
  sessionId?: string;
}): Promise<string> {
  const leadId = generateSafeId('lead');
  const path = `leads/${leadId}`;
  try {
    const payload: Record<string, unknown> = {
      fullName: input.fullName.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      service: input.service.trim().slice(0, 80),
      description: input.description.trim().slice(0, 2500),
      source: input.source,
      status: 'new',
      createdAt: serverTimestamp(),
    };
    if (input.phone?.trim()) payload.phone = input.phone.trim().slice(0, 40);
    if (input.companyName?.trim()) payload.companyName = input.companyName.trim().slice(0, 120);
    if (input.budget?.trim()) payload.budget = input.budget.trim().slice(0, 80);
    if (input.sessionId?.trim()) payload.sessionId = sanitizeDocumentId(input.sessionId);

    await setDoc(doc(db, 'leads', leadId), payload);
    return leadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const subId = generateSafeId('sub');
  const path = `subscribers/${subId}`;
  try {
    await setDoc(doc(db, 'subscribers', subId), {
      email: email.trim().toLowerCase().slice(0, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createConversationHeader(input: {
  sessionId: string;
  language: 'en' | 'ur';
  firstMessage: string;
}): Promise<void> {
  const convId = sanitizeDocumentId(input.sessionId);
  const path = `conversations/${convId}`;
  try {
    await setDoc(doc(db, 'conversations', convId), {
      sessionId: convId,
      language: input.language,
      visitorLabel: 'Website Visitor',
      preview: truncatePreview(input.firstMessage, 180) || 'New conversation',
      hasLead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function appendChatMessage(input: {
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
}): Promise<void> {
  const convId = sanitizeDocumentId(input.sessionId);
  const msgId = generateSafeId('msg');
  const path = `conversations/${convId}/messages/${msgId}`;
  try {
    await setDoc(doc(db, 'conversations', convId, 'messages', msgId), {
      role: input.role,
      content: input.content.trim().slice(0, 4000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchLeads(): Promise<LeadRecord[]> {
  const path = 'leads';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<LeadRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateLeadStatus(
  leadId: string,
  status: LeadStatus,
  notes?: string,
): Promise<void> {
  const safeId = sanitizeDocumentId(leadId);
  const path = `leads/${safeId}`;
  try {
    const patch: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (typeof notes === 'string') {
      patch.notes = notes.trim().slice(0, 1500);
    }
    await updateDoc(doc(db, 'leads', safeId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeLead(leadId: string): Promise<void> {
  const safeId = sanitizeDocumentId(leadId);
  const path = `leads/${safeId}`;
  try {
    await deleteDoc(doc(db, 'leads', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSubscribers(): Promise<SubscriberRecord[]> {
  const path = 'subscribers';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SubscriberRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function removeSubscriber(subscriberId: string): Promise<void> {
  const safeId = sanitizeDocumentId(subscriberId);
  const path = `subscribers/${safeId}`;
  try {
    await deleteDoc(doc(db, 'subscribers', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchConversations(): Promise<ConversationRecord[]> {
  const path = 'conversations';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ConversationRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchConversationMessages(convId: string): Promise<ChatMessageRecord[]> {
  const safeId = sanitizeDocumentId(convId);
  const path = `conversations/${safeId}/messages`;
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ChatMessageRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function removeConversation(convId: string): Promise<void> {
  const safeId = sanitizeDocumentId(convId);
  const path = `conversations/${safeId}`;
  try {
    await deleteDoc(doc(db, 'conversations', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// Dynamic Project Management (Firestore + Admin-authenticated Image Uploads)
// =========================================================================

const PROJECTS_COLLECTION = 'projects';

function sanitizeProjectPayload(input: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>) {
  const thumbnailUrl = isSafeImageUrl(input.thumbnailUrl) ? input.thumbnailUrl.trim().slice(0, 500) : '';
  const images = (input.images || [])
    .map((u) => u.trim().slice(0, 500))
    .filter((u) => isSafeImageUrl(u))
    .slice(0, MAX_PROJECT_IMAGES);
  const technologies = (input.technologies || [])
    .map((t) => t.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, MAX_PROJECT_TECHNOLOGIES);
  const features = (input.features || [])
    .map((f) => f.trim().slice(0, 180))
    .filter(Boolean)
    .slice(0, MAX_PROJECT_FEATURES);

  const payload: Record<string, unknown> = {
    title: input.title.trim().slice(0, 120),
    shortDescription: input.shortDescription.trim().slice(0, 260),
    fullDescription: input.fullDescription.trim().slice(0, 5000),
    thumbnailUrl,
    images,
    technologies,
    category: input.category,
    status: input.status,
    features,
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    liveDemoUrl: input.liveDemoUrl && isSafeHttpUrl(input.liveDemoUrl) ? input.liveDemoUrl.trim().slice(0, 500) : '',
    githubUrl: input.githubUrl && isSafeHttpUrl(input.githubUrl) ? input.githubUrl.trim().slice(0, 500) : '',
    completionDate:
      input.completionDate && /^\d{4}-\d{2}-\d{2}$/.test(input.completionDate.trim())
        ? input.completionDate.trim()
        : '',
  };

  if (input.visualVariant === 'marketing' || input.visualVariant === 'chatbot') {
    payload.visualVariant = input.visualVariant;
  }
  if (typeof input.isSample === 'boolean') {
    payload.isSample = input.isSample;
  }
  return payload;
}

export function subscribePublishedProjects(
  onData: (projects: ProjectRecord[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const q = query(
    collection(db, PROJECTS_COLLECTION),
    where('published', '==', true),
    limit(100),
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows: ProjectRecord[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<ProjectRecord, 'id'>),
        id: d.id,
      }));
      onData(rows);
    },
    (error) => {
      console.warn('Firestore published projects listener error:', error);
      onError?.(error);
    },
  );
}

export async function fetchAllProjectsAdmin(): Promise<ProjectRecord[]> {
  const path = PROJECTS_COLLECTION;
  try {
    const q = query(collection(db, PROJECTS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<ProjectRecord, 'id'>),
      id: d.id,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchProjectById(projectId: string): Promise<ProjectRecord | null> {
  const safeId = sanitizeDocumentId(projectId);
  const path = `${PROJECTS_COLLECTION}/${safeId}`;
  try {
    const snap = await getDoc(doc(db, PROJECTS_COLLECTION, safeId));
    if (!snap.exists()) return null;
    return {
      ...(snap.data() as Omit<ProjectRecord, 'id'>),
      id: snap.id,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createProject(
  input: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>,
  explicitId?: string,
): Promise<string> {
  const projectId = sanitizeDocumentId(explicitId || slugifyProjectId(input.title));
  const path = `${PROJECTS_COLLECTION}/${projectId}`;
  try {
    await setDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      ...sanitizeProjectPayload(input),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return projectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProject(
  projectId: string,
  input: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const safeId = sanitizeDocumentId(projectId);
  const path = `${PROJECTS_COLLECTION}/${safeId}`;
  try {
    const existingSnap = await getDoc(doc(db, PROJECTS_COLLECTION, safeId));
    if (!existingSnap.exists()) {
      throw new Error('Project does not exist.');
    }
    await updateDoc(doc(db, PROJECTS_COLLECTION, safeId), {
      ...sanitizeProjectPayload(input),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeProject(projectId: string): Promise<void> {
  const safeId = sanitizeDocumentId(projectId);
  const path = `${PROJECTS_COLLECTION}/${safeId}`;
  try {
    await deleteDoc(doc(db, PROJECTS_COLLECTION, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function importStarterProjects(): Promise<number> {
  let count = 0;
  for (const sample of PORTFOLIO_PROJECTS) {
    const rec = sampleProjectToRecord(sample);
    await createProject(
      {
        title: rec.title,
        shortDescription: rec.shortDescription,
        fullDescription: rec.fullDescription,
        thumbnailUrl: rec.thumbnailUrl,
        images: rec.images,
        technologies: rec.technologies,
        category: rec.category,
        status: rec.status,
        features: rec.features,
        featured: rec.featured,
        published: true,
        visualVariant: rec.visualVariant,
        isSample: true,
      },
      rec.id,
    );
    count += 1;
  }
  return count;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Could not read file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export async function uploadProjectImage(file: File): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('You must be signed in as an administrator to upload images.');
  }
  const idToken = await currentUser.getIdToken();
  const dataBase64 = await fileToBase64(file);

  const response = await fetch('/api/uploads/projects', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      filename: file.name,
      mimeType: file.type,
      dataBase64,
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };
  if (!response.ok || !payload.url) {
    throw new Error(payload.error || 'Image upload failed. Please try again.');
  }
  return payload.url;
}

export async function deleteUploadedProjectImage(imageUrl: string): Promise<void> {
  if (!imageUrl.startsWith('/uploads/projects/')) return;
  const filename = imageUrl.slice('/uploads/projects/'.length);
  const currentUser = auth.currentUser;
  if (!currentUser) return;
  try {
    const idToken = await currentUser.getIdToken();
    await fetch(`/api/uploads/projects/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` },
    });
  } catch {
    // Non-blocking cleanup
  }
}
