import express from 'express';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';
import { buildChatbotSystemInstruction } from './src/utils/chatbotPrompt.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  getSeoMetadata,
  injectSeoIntoHtml,
  parseAppRoute,
} from './src/utils/seo.ts';
import { DEFAULT_SITE_CONFIG, PORTFOLIO_PROJECTS } from './src/data/siteContent.ts';
import { sampleProjectToRecord } from './src/utils/projectValidation.ts';
import type { SiteConfig } from './src/types/site.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
const jsonDefaultParser = express.json({ limit: '256kb' });
app.use((req, res, next) => {
  if (req.method === 'POST' && req.path === '/api/uploads/projects') {
    next();
    return;
  }
  jsonDefaultParser(req, res, next);
});
app.set('trust proxy', 1);

// Firebase public configuration for verifying admin ID tokens (no private secret or IAM required)
const ADMIN_EMAIL = 'bilawal09e@gmail.com';
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsedCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (!firebaseProjectId && typeof parsedCfg.projectId === 'string') {
      firebaseProjectId = parsedCfg.projectId;
    }
  }
} catch {
  // Keep empty if config cannot be read
}

let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAt > now) {
    return cachedCerts.certs;
  }
  const resp = await fetch(FIREBASE_CERTS_URL);
  if (!resp.ok) {
    throw new Error(`Failed to fetch Firebase auth certificates (${resp.status})`);
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.min(Number(maxAgeMatch[1]), 21600) : 3600;
  cachedCerts = { certs, expiresAt: now + maxAgeSec * 1000 };
  return certs;
}

async function verifyAdminBearerToken(
  authHeader: string | undefined,
): Promise<{ ok: true; email: string; uid: string } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing admin authentication token.' };
  }
  if (!firebaseProjectId) {
    return { ok: false, status: 500, error: 'Server authentication project is not configured.' };
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, status: 401, error: 'Malformed authentication token.' };
  }
  const [headerB64, payloadB64, sigB64] = parts;
  let header: { alg?: string; kid?: string };
  let payload: {
    iss?: string;
    aud?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    auth_time?: number;
    email?: string;
    email_verified?: boolean;
  };
  try {
    header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return { ok: false, status: 401, error: 'Invalid authentication token encoding.' };
  }

  if (header.alg !== 'RS256' || !header.kid) {
    return { ok: false, status: 401, error: 'Unsupported token signature algorithm.' };
  }

  let cert: string | undefined;
  try {
    const certs = await getFirebasePublicCerts();
    cert = certs[header.kid];
  } catch {
    return { ok: false, status: 503, error: 'Unable to verify authentication token right now.' };
  }
  if (!cert) {
    return { ok: false, status: 401, error: 'Unknown signing key in authentication token.' };
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const sigValid = verifier.verify(cert, Buffer.from(sigB64, 'base64url'));
  if (!sigValid) {
    return { ok: false, status: 401, error: 'Invalid authentication token signature.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${firebaseProjectId}`;
  if (
    payload.aud !== firebaseProjectId ||
    payload.iss !== expectedIssuer ||
    typeof payload.sub !== 'string' ||
    !payload.sub ||
    payload.sub.length > 128 ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300 ||
    (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300)
  ) {
    return { ok: false, status: 401, error: 'Authentication token is expired or invalid.' };
  }

  if (payload.email_verified !== true || payload.email !== ADMIN_EMAIL) {
    return { ok: false, status: 403, error: 'Administrator privileges are required.' };
  }

  return { ok: true, email: payload.email, uid: payload.sub };
}

// Secure project image upload directory
const UPLOADS_BASE_DIR = path.resolve(__dirname, 'uploads', 'projects');
fs.mkdirSync(UPLOADS_BASE_DIR, { recursive: true });

const ALLOWED_IMAGE_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const SAFE_FILENAME_RE = /^proj-[a-zA-Z0-9_-]{8,64}\.(jpg|png|webp|gif)$/;

function matchesImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mimeType === 'image/gif') {
    const hdr = buf.subarray(0, 6).toString('ascii');
    return hdr === 'GIF87a' || hdr === 'GIF89a';
  }
  if (mimeType === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

const uploadImageSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  dataBase64: z.string().min(16).max(Math.ceil((MAX_UPLOAD_BYTES * 4) / 3) + 64),
});

app.use(
  '/uploads/projects',
  (req, res, next) => {
    const base = path.basename(req.path);
    if (!SAFE_FILENAME_RE.test(base)) {
      res.status(404).end();
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    next();
  },
  express.static(UPLOADS_BASE_DIR, { dotfiles: 'deny', index: false }),
);

// Basic in-memory per-IP rate limiter for /api/chat (30 requests / minute)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 30;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  if (ipHits.size > 2000) {
    for (const [key, list] of ipHits.entries()) {
      if (list.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) {
        ipHits.delete(key);
      }
    }
  }
  return false;
}

const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(3000),
      }),
    )
    .min(1)
    .max(24),
  knowledgeBase: z.object({
    enabled: z.boolean(),
    companyName: z.string().min(1).max(80),
    welcomeMessage: z.string().min(1).max(1000),
    contactEmail: z.string().min(3).max(160),
    whatsappNumber: z.string().min(5).max(32),
    location: z.string().min(1).max(120),
    officeHours: z.string().min(1).max(120),
    aboutSummary: z.string().min(1).max(1500),
    quickReplies: z.array(z.string().max(80)).max(8),
    faqs: z
      .array(
        z.object({
          id: z.string().max(64),
          question: z.string().max(400),
          answer: z.string().max(1500),
        }),
      )
      .max(30),
    customKnowledge: z
      .array(
        z.object({
          id: z.string().max(64),
          title: z.string().max(160),
          content: z.string().max(2000),
        }),
      )
      .max(30),
    serviceSummaries: z
      .array(
        z.object({
          slug: z.string().max(80),
          title: z.string().max(120),
          description: z.string().max(600),
        }),
      )
      .max(12),
  }),
});

const chatResponseSchema = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'Concise, grounded assistant reply in English or Urdu matching the user.',
    },
    suggestedQuickReplies: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 4 short suggested follow-up buttons.',
    },
    language: {
      type: 'string',
      enum: ['en', 'ur'],
      description: 'Language used in the reply (en or ur).',
    },
    leadCaptureDetected: {
      type: 'boolean',
      description:
        'True ONLY when the visitor explicitly provided fullName, valid email, service/need, and project description.',
    },
    capturedLead: {
      type: 'object',
      properties: {
        fullName: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        service: { type: 'string' },
        budget: { type: 'string' },
        description: { type: 'string' },
      },
      required: ['fullName', 'email', 'service', 'description'],
    },
  },
  required: ['reply', 'suggestedQuickReplies', 'language', 'leadCaptureDetected'],
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post(
  '/api/uploads/projects',
  async (req, res, next) => {
    const authResult = await verifyAdminBearerToken(req.headers.authorization);
    if (!authResult.ok) {
      res.status(authResult.status).json({ error: authResult.error });
      return;
    }
    next();
  },
  express.json({ limit: '8mb' }),
  async (req, res) => {
    const parsed = uploadImageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid image upload payload. Use JPG, PNG, WebP, or GIF up to 5 MB.' });
      return;
    }

    const { mimeType, dataBase64 } = parsed.data;
    const cleanedB64 = dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
    const buffer = Buffer.from(cleanedB64, 'base64');

    if (buffer.length <= 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image file must be non-empty and under 5 MB.' });
      return;
    }

    if (!matchesImageMagicBytes(buffer, mimeType)) {
      res.status(400).json({ error: 'Uploaded file content does not match its declared image format.' });
      return;
    }

    const ext = ALLOWED_IMAGE_EXT[mimeType];
    const safeName = `proj-${crypto.randomUUID()}.${ext}`;
    const resolvedTarget = path.resolve(UPLOADS_BASE_DIR, safeName);
    if (!resolvedTarget.startsWith(UPLOADS_BASE_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid target file path.' });
      return;
    }

    try {
      await fs.promises.writeFile(resolvedTarget, buffer);
      res.status(201).json({
        url: `/uploads/projects/${safeName}`,
        filename: safeName,
        size: buffer.length,
        mimeType,
      });
    } catch (err) {
      console.error('[POST /api/uploads/projects] Failed to save file:', err);
      res.status(500).json({ error: 'Could not save uploaded image.' });
    }
  },
);

app.delete('/api/uploads/projects/:filename', async (req, res) => {
  const authResult = await verifyAdminBearerToken(req.headers.authorization);
  if (!authResult.ok) {
    res.status(authResult.status).json({ error: authResult.error });
    return;
  }

  const filename = String(req.params.filename || '');
  if (!SAFE_FILENAME_RE.test(filename)) {
    res.status(400).json({ error: 'Invalid image filename.' });
    return;
  }

  const resolvedTarget = path.resolve(UPLOADS_BASE_DIR, filename);
  if (!resolvedTarget.startsWith(UPLOADS_BASE_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid file path.' });
    return;
  }

  try {
    if (fs.existsSync(resolvedTarget)) {
      await fs.promises.unlink(resolvedTarget);
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error('[DELETE /api/uploads/projects] Failed to remove file:', err);
    res.status(500).json({ error: 'Could not remove uploaded image.' });
  }
});

app.post('/api/chat', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      error: 'Too many chat messages sent in a short time. Please wait a moment and try again.',
    });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'The AI assistant is currently unavailable because GEMINI_API_KEY is not configured on the server.',
    });
    return;
  }

  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid chat request payload.',
      details: parsed.error.issues.map((i) => i.message),
    });
    return;
  }

  const { messages, knowledgeBase } = parsed.data;
  if (!knowledgeBase.enabled) {
    res.status(403).json({
      error: 'The assistant is currently paused by the site administrator.',
    });
    return;
  }

  const systemInstruction = buildChatbotSystemInstruction(knowledgeBase as SiteConfig);

  const formattedTranscript = messages
    .map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.content}`)
    .join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Conversation so far:\n\n${formattedTranscript}\n\nRespond to the latest Visitor message following all system rules.`,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: chatResponseSchema,
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'The AI assistant returned an empty response. Please try again.',
      });
      return;
    }

    const result = JSON.parse(rawText);
    const reply =
      typeof result.reply === 'string' && result.reply.trim().length > 0
        ? result.reply.trim()
        : 'I could not compose a reply just now. Please try again or reach out through our Contact page.';
    const suggestedQuickReplies = Array.isArray(result.suggestedQuickReplies)
      ? result.suggestedQuickReplies
          .filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
          .slice(0, 4)
      : [];
    const language: 'en' | 'ur' = result.language === 'ur' ? 'ur' : 'en';

    let leadCaptureDetected = Boolean(result.leadCaptureDetected);
    let capturedLead: {
      fullName: string;
      email: string;
      phone?: string;
      service: string;
      budget?: string;
      description: string;
    } | null = null;

    if (leadCaptureDetected && result.capturedLead) {
      const candidate = result.capturedLead;
      const emailOk =
        typeof candidate.email === 'string' &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate.email.trim());
      if (
        emailOk &&
        typeof candidate.fullName === 'string' &&
        candidate.fullName.trim().length >= 2 &&
        typeof candidate.service === 'string' &&
        candidate.service.trim().length >= 2 &&
        typeof candidate.description === 'string' &&
        candidate.description.trim().length >= 5
      ) {
        capturedLead = {
          fullName: candidate.fullName.trim().slice(0, 120),
          email: candidate.email.trim().slice(0, 160),
          phone: typeof candidate.phone === 'string' ? candidate.phone.trim().slice(0, 40) : '',
          service: candidate.service.trim().slice(0, 80),
          budget: typeof candidate.budget === 'string' ? candidate.budget.trim().slice(0, 80) : '',
          description: candidate.description.trim().slice(0, 2500),
        };
      } else {
        leadCaptureDetected = false;
      }
    }

    res.json({
      reply,
      suggestedQuickReplies,
      language,
      leadCaptureDetected,
      capturedLead,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[POST /api/chat] Gemini API error:', message);
    const status =
      message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
        ? 429
        : message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
          ? 502
          : 500;
    res.status(status).json({
      error:
        status === 429
          ? 'Assistant is momentarily busy. Please wait a few seconds and try again.'
          : 'Unable to reach the AI assistant right now. Please try again or use our Contact form.',
    });
  }
});

const sampleProjectRecords = PORTFOLIO_PROJECTS.map(sampleProjectToRecord);

function resolveRequestOrigin(req: express.Request): string {
  const configured = process.env.VITE_SITE_URL || process.env.APP_URL;
  if (configured && /^https?:\/\//i.test(configured.trim()) && !configured.includes('MY_APP_URL')) {
    return configured.trim().replace(/\/+$/, '');
  }
  const host = req.get('host');
  if (host) {
    return `${req.protocol}://${host}`;
  }
  return 'https://travixsolutions.com';
}

app.get('/robots.txt', (req, res) => {
  const origin = resolveRequestOrigin(req);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buildRobotsTxt(origin));
});

app.get('/sitemap.xml', (req, res) => {
  const origin = resolveRequestOrigin(req);
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buildSitemapXml(origin, sampleProjectRecords));
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.endsWith('.ico')) {
            res.setHeader('Content-Type', 'image/x-icon');
            res.setHeader('Cache-Control', 'public, max-age=86400');
          } else if (filePath.endsWith('travix-favicon.png')) {
            res.setHeader('Content-Type', 'image/png');
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      }),
    );
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        try {
          const baseHtml = fs.readFileSync(indexFile, 'utf8');
          const route = parseAppRoute(req.path);
          const origin = resolveRequestOrigin(req);
          const meta = getSeoMetadata(route, DEFAULT_SITE_CONFIG, sampleProjectRecords, origin);
          if (route.page === 'admin') {
            res.setHeader('X-Robots-Tag', 'noindex, nofollow');
          }
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.send(injectSeoIntoHtml(baseHtml, meta));
        } catch {
          res.sendFile(indexFile);
        }
      } else {
        res.status(500).send('Build output missing. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TRAVIX SOLUTIONS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
