export type PageRoute =
  | { page: 'home' }
  | { page: 'about' }
  | { page: 'services' }
  | { page: 'service-detail'; slug: string }
  | { page: 'portfolio' }
  | { page: 'project-detail'; id: string }
  | { page: 'process' }
  | { page: 'blog'; slug?: string }
  | { page: 'contact' }
  | { page: 'quote' }
  | { page: 'admin' };

export const PROJECT_CATEGORIES = [
  'Web Development',
  'Mobile Apps',
  'UI/UX Design',
  'Software Development',
  'AI & Automation',
  'E-commerce',
  'Digital Marketing',
  'SEO Services',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
export type PortfolioCategory = 'All' | ProjectCategory;

export const PROJECT_STATUSES = ['Completed', 'In Progress', 'Upcoming'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface ProjectRecord {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailUrl: string;
  images: string[];
  technologies: string[];
  category: ProjectCategory;
  liveDemoUrl?: string;
  githubUrl?: string;
  status: ProjectStatus;
  completionDate?: string;
  features: string[];
  featured: boolean;
  published: boolean;
  visualVariant?: 'marketing' | 'chatbot';
  isSample?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceItem {
  slug: string;
  index: string;
  title: string;
  shortDescription: string;
  iconName:
    | 'Code2'
    | 'Smartphone'
    | 'PenTool'
    | 'Workflow'
    | 'Bot'
    | 'Megaphone'
    | 'Search'
    | 'Layers';
  subServices: string[];
  overview: string;
  problemsSolved: string[];
  features: string[];
  benefits: string[];
  approach: Array<{ step: string; title: string; detail: string }>;
  faqs: ServiceFaq[];
  featured?: boolean;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category:
    | 'Websites'
    | 'Mobile Apps'
    | 'UI/UX Design'
    | 'AI Solutions'
    | 'Digital Marketing';
  shortDescription: string;
  fullSummary: string;
  deliverables: string[];
  stack: string[];
  imageUrl?: string;
  visualVariant?: 'marketing' | 'chatbot';
  isSample: true;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string[];
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export interface KnowledgeEntry {
  id: string;
  title: string;
  content: string;
}

export interface ServiceSummary {
  slug: string;
  title: string;
  description: string;
}

export interface SiteConfig {
  enabled: boolean;
  companyName: string;
  welcomeMessage: string;
  contactEmail: string;
  whatsappNumber: string;
  location: string;
  officeHours: string;
  aboutSummary: string;
  quickReplies: string[];
  faqs: FaqEntry[];
  customKnowledge: KnowledgeEntry[];
  serviceSummaries: ServiceSummary[];
}

export type LeadSource = 'contact' | 'quote' | 'chatbot';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'closed';

export interface LeadRecord {
  id?: string;
  fullName: string;
  email: string;
  phone?: string;
  companyName?: string;
  service: string;
  budget?: string;
  description: string;
  source: LeadSource;
  status: LeadStatus;
  notes?: string;
  sessionId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubscriberRecord {
  id?: string;
  email: string;
  createdAt?: unknown;
}

export interface ConversationRecord {
  id?: string;
  sessionId: string;
  language: 'en' | 'ur';
  visitorLabel: string;
  preview: string;
  hasLead: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessageRecord {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: unknown;
}

export interface ChatbotApiResponse {
  reply: string;
  suggestedQuickReplies: string[];
  language: 'en' | 'ur';
  leadCaptureDetected: boolean;
  capturedLead?: {
    fullName: string;
    email: string;
    phone?: string;
    service: string;
    budget?: string;
    description: string;
  } | null;
}
