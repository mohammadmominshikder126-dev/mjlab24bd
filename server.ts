import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'studio-store.json');
const DIST_DIR = path.resolve(__dirname, 'dist');

const DEFAULT_SETTINGS = {
  whatsappUrl: 'https://wa.me/MD_NAYEM_HASANSL?s=t',
  whatsappNumber: '+8801923948150',
};

const VALID_CATEGORIES = new Set(['SaaS & Tech', 'E-Commerce', 'Local & B2B']);
const VALID_EVENTS = new Set(['visit', 'whatsapp_click', 'project_view']);
const VALID_DEVICES = new Set(['mobile', 'tablet', 'desktop']);

interface StoredProject {
  id: string;
  title: string;
  client: string;
  location: string;
  category: 'SaaS & Tech' | 'E-Commerce' | 'Local & B2B';
  year: string;
  headlineMetric: string;
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  timeline: string;
  liveUrl: string;
  imageUrl: string;
  imageFile: string;
  deliverables: string[];
  stack: string[];
  createdAtMs: number;
}

interface StoredEvent {
  id: string;
  eventType: 'visit' | 'whatsapp_click' | 'project_view';
  targetId: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  referrerHost: string;
  createdAtMs: number;
}

interface StudioStore {
  adminCredentialHash: string | null;
  settings: {
    whatsappUrl: string;
    whatsappNumber: string;
  };
  projects: StoredProject[];
  analyticsCounts: {
    totalVisits: number;
    whatsappClicks: number;
    projectViews: number;
  };
  recentEvents: StoredEvent[];
}

interface SessionRecord {
  createdAt: number;
  expiresAt: number;
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const sessions = new Map<string, SessionRecord>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function readStore(): StudioStore {
  if (!fs.existsSync(STORE_PATH)) {
    return {
      adminCredentialHash: null,
      settings: { ...DEFAULT_SETTINGS },
      projects: [],
      analyticsCounts: {
        totalVisits: 0,
        whatsappClicks: 0,
        projectViews: 0,
      },
      recentEvents: [],
    };
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StudioStore>;
    return {
      adminCredentialHash:
        typeof parsed.adminCredentialHash === 'string' && parsed.adminCredentialHash.length > 0
          ? parsed.adminCredentialHash
          : null,
      settings: {
        whatsappUrl: isSafeHttpUrl(parsed.settings?.whatsappUrl)
          ? parsed.settings!.whatsappUrl
          : DEFAULT_SETTINGS.whatsappUrl,
        whatsappNumber:
          typeof parsed.settings?.whatsappNumber === 'string' && parsed.settings.whatsappNumber.trim()
            ? parsed.settings.whatsappNumber.trim().slice(0, 40)
            : DEFAULT_SETTINGS.whatsappNumber,
      },
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      analyticsCounts: {
        totalVisits: Number(parsed.analyticsCounts?.totalVisits) || 0,
        whatsappClicks: Number(parsed.analyticsCounts?.whatsappClicks) || 0,
        projectViews: Number(parsed.analyticsCounts?.projectViews) || 0,
      },
      recentEvents: Array.isArray(parsed.recentEvents) ? parsed.recentEvents : [],
    };
  } catch {
    return {
      adminCredentialHash: null,
      settings: { ...DEFAULT_SETTINGS },
      projects: [],
      analyticsCounts: {
        totalVisits: 0,
        whatsappClicks: 0,
        projectViews: 0,
      },
      recentEvents: [],
    };
  }
}

function writeStore(store: StudioStore): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

function isSafeHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 300) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, expected.length);
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPassword(password: string, envPassword: string): boolean {
  const hashA = crypto.createHash('sha256').update(password).digest();
  const hashB = crypto.createHash('sha256').update(envPassword).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function createSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  sessions.set(token, { createdAt: now, expiresAt: now + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return '';
  const match = header.match(/^Bearer\s+([a-fA-F0-9]{64})$/);
  return match ? match[1] : '';
}

function isValidSessionToken(token: string): boolean {
  if (!token) return false;
  const record = sessions.get(token);
  if (!record) return false;
  if (Date.now() > record.expiresAt) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isValidSessionToken(token)) {
    res.status(401).json({ error: 'Admin login required.' });
    return;
  }
  next();
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 5 * 60 * 1000;
  const maxAttempts = 12;
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxAttempts) {
    return false;
  }
  entry.count += 1;
  return true;
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringList(value: unknown, maxItems = 8): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => sanitizeString(item, 80))
    .filter(Boolean)
    .slice(0, maxItems);
}

function saveBase64Image(dataUrl: string): { imageUrl: string; imageFile: string } {
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error('Only PNG, JPEG, or WebP images are supported.');
  }
  const rawExt = match[1] === 'jpeg' ? 'jpg' : match[1];
  const base64Body = match[2];
  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
    throw new Error('Uploaded image must be smaller than 4 MB.');
  }
  const fileName = `${crypto.randomUUID()}.${rawExt}`;
  const resolved = path.resolve(UPLOADS_DIR, fileName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid image path.');
  }
  fs.writeFileSync(resolved, buffer);
  return {
    imageUrl: `/api/uploads/${fileName}`,
    imageFile: fileName,
  };
}

function deleteImageFileSafely(fileName: string): void {
  if (!fileName || !/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(fileName)) return;
  const resolved = path.resolve(UPLOADS_DIR, fileName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore cleanup errors
    }
  }
}

function toPublicProject(proj: StoredProject) {
  return {
    id: proj.id,
    title: proj.title,
    client: proj.client,
    location: proj.location,
    category: proj.category,
    year: proj.year,
    headlineMetric: proj.headlineMetric,
    summary: proj.summary,
    challenge: proj.challenge,
    solution: proj.solution,
    outcome: proj.outcome,
    timeline: proj.timeline,
    liveUrl: proj.liveUrl || undefined,
    imageUrl: proj.imageUrl || undefined,
    deliverables: proj.deliverables,
    stack: proj.stack,
    createdAtMs: proj.createdAtMs,
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded project images with strict path confinement
  app.get('/api/uploads/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(filename)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.sendFile(resolved);
  });

  // Public site data: uploaded projects + live WhatsApp settings
  app.get('/api/public/data', (_req: Request, res: Response) => {
    const store = readStore();
    const orderedProjects = [...store.projects]
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .map(toPublicProject);
    res.json({
      projects: orderedProjects,
      settings: store.settings,
    });
  });

  // Public anonymous analytics event recording
  app.post('/api/public/event', (req: Request, res: Response) => {
    const eventType = sanitizeString(req.body?.eventType, 32);
    const targetId = sanitizeString(req.body?.targetId, 100).replace(/[^a-zA-Z0-9_\-:.]/g, '') || 'home';
    const deviceRaw = sanitizeString(req.body?.deviceType, 16);
    const referrerHost = sanitizeString(req.body?.referrerHost, 120) || 'direct';

    if (!VALID_EVENTS.has(eventType)) {
      res.status(400).json({ error: 'Invalid event type.' });
      return;
    }
    const deviceType = (VALID_DEVICES.has(deviceRaw) ? deviceRaw : 'desktop') as
      | 'mobile'
      | 'tablet'
      | 'desktop';

    const store = readStore();
    if (eventType === 'visit') {
      store.analyticsCounts.totalVisits += 1;
    } else if (eventType === 'whatsapp_click') {
      store.analyticsCounts.whatsappClicks += 1;
    } else if (eventType === 'project_view') {
      store.analyticsCounts.projectViews += 1;
    }

    store.recentEvents.unshift({
      id: crypto.randomUUID(),
      eventType: eventType as 'visit' | 'whatsapp_click' | 'project_view',
      targetId,
      deviceType,
      referrerHost,
      createdAtMs: Date.now(),
    });
    if (store.recentEvents.length > 100) {
      store.recentEvents = store.recentEvents.slice(0, 100);
    }

    writeStore(store);
    res.status(201).json({ ok: true });
  });

  // Admin auth status
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const store = readStore();
    const envPassword = getEnvAdminPassword();
    const configured = Boolean(envPassword || store.adminCredentialHash);
    const token = extractBearerToken(req);
    res.json({
      configured,
      envManaged: Boolean(envPassword),
      authenticated: isValidSessionToken(token),
    });
  });

  // One-time first-run admin password setup (locks permanently once claimed or env is set)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const envPassword = getEnvAdminPassword();
    const store = readStore();
    if (envPassword || store.adminCredentialHash) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }

    const password = sanitizeString(req.body?.password, 128);
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    store.adminCredentialHash = hashPassword(password);
    writeStore(store);

    const token = createSession();
    res.status(201).json({ token });
  });

  // Admin password login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = String(req.ip || req.socket.remoteAddress || 'unknown');
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter the admin password.' });
      return;
    }

    const envPassword = getEnvAdminPassword();
    const store = readStore();

    if (!envPassword && !store.adminCredentialHash) {
      res.status(409).json({ error: 'Admin password is not set yet. Complete setup first.' });
      return;
    }

    const ok = envPassword
      ? verifyEnvPassword(password, envPassword)
      : verifyPasswordHash(password, store.adminCredentialHash || '');

    if (!ok) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    loginAttempts.delete(ip);
    const token = createSession();
    res.json({ token });
  });

  // Admin logout
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      sessions.delete(token);
    }
    res.json({ ok: true });
  });

  // Change admin password (protected; disabled if controlled by ADMIN_PASSWORD env var)
  app.post('/api/admin/change-password', requireAdmin, (req: Request, res: Response) => {
    if (getEnvAdminPassword()) {
      res.status(400).json({
        error: 'Password is managed by the ADMIN_PASSWORD environment variable.',
      });
      return;
    }

    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = sanitizeString(req.body?.newPassword, 128);
    if (newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }

    const store = readStore();
    if (!store.adminCredentialHash || !verifyPasswordHash(currentPassword, store.adminCredentialHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    store.adminCredentialHash = hashPassword(newPassword);
    writeStore(store);
    res.json({ ok: true });
  });

  // Admin analytics overview
  app.get('/api/admin/analytics', requireAdmin, (_req: Request, res: Response) => {
    const store = readStore();
    res.json({
      totalVisits: store.analyticsCounts.totalVisits,
      whatsappClicks: store.analyticsCounts.whatsappClicks,
      projectViews: store.analyticsCounts.projectViews,
      recentEvents: store.recentEvents.slice(0, 30),
    });
  });

  // Admin update WhatsApp link & number
  app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
    const whatsappUrl = sanitizeString(req.body?.whatsappUrl, 300);
    const whatsappNumber = sanitizeString(req.body?.whatsappNumber, 40);

    if (!isSafeHttpUrl(whatsappUrl)) {
      res.status(400).json({
        error: 'Please enter a valid WhatsApp link starting with https:// or http://.',
      });
      return;
    }
    if (!whatsappNumber) {
      res.status(400).json({ error: 'Please enter a display phone number.' });
      return;
    }

    const store = readStore();
    store.settings = { whatsappUrl, whatsappNumber };
    writeStore(store);
    res.json({ settings: store.settings });
  });

  // Admin upload new project with image
  app.post('/api/admin/projects', requireAdmin, (req: Request, res: Response) => {
    const title = sanitizeString(req.body?.title, 100);
    const client = sanitizeString(req.body?.client, 80);
    const location = sanitizeString(req.body?.location, 80) || 'Remote';
    const categoryRaw = sanitizeString(req.body?.category, 40);
    const yearRaw = sanitizeString(req.body?.year, 4);
    const headlineMetric = sanitizeString(req.body?.headlineMetric, 80);
    const summary = sanitizeString(req.body?.summary, 400);
    const challenge = sanitizeString(req.body?.challenge, 600);
    const solution = sanitizeString(req.body?.solution, 600);
    const outcome = sanitizeString(req.body?.outcome, 600);
    const timeline = sanitizeString(req.body?.timeline, 40) || '2 weeks';
    const liveUrlRaw = sanitizeString(req.body?.liveUrl, 300);
    const imageInput = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    const deliverables = sanitizeStringList(req.body?.deliverables, 8);
    const stack = sanitizeStringList(req.body?.stack, 8);

    if (title.length < 2) {
      res.status(400).json({ error: 'Project title must be at least 2 characters.' });
      return;
    }
    if (client.length < 2) {
      res.status(400).json({ error: 'Client name must be at least 2 characters.' });
      return;
    }
    if (!VALID_CATEGORIES.has(categoryRaw)) {
      res.status(400).json({ error: 'Please choose a valid category.' });
      return;
    }
    if (headlineMetric.length < 2) {
      res.status(400).json({ error: 'Please enter a short result highlight.' });
      return;
    }
    if (summary.length < 10) {
      res.status(400).json({ error: 'Project summary must be at least 10 characters.' });
      return;
    }
    if (liveUrlRaw && !isSafeHttpUrl(liveUrlRaw)) {
      res.status(400).json({ error: 'Live link must start with https:// or http://.' });
      return;
    }

    let imageUrl = '';
    let imageFile = '';
    if (imageInput) {
      if (imageInput.startsWith('data:image/')) {
        try {
          const saved = saveBase64Image(imageInput);
          imageUrl = saved.imageUrl;
          imageFile = saved.imageFile;
        } catch (error) {
          res.status(400).json({
            error: error instanceof Error ? error.message : 'Invalid image upload.',
          });
          return;
        }
      } else if (isSafeHttpUrl(imageInput)) {
        imageUrl = imageInput;
      } else {
        res.status(400).json({ error: 'Image must be an uploaded photo or a valid https:// URL.' });
        return;
      }
    }

    const newProject: StoredProject = {
      id: `proj-${crypto.randomUUID().slice(0, 12)}`,
      title,
      client,
      location,
      category: categoryRaw as 'SaaS & Tech' | 'E-Commerce' | 'Local & B2B',
      year: /^\d{4}$/.test(yearRaw) ? yearRaw : String(new Date().getFullYear()),
      headlineMetric,
      summary,
      challenge: challenge || 'Built to upgrade brand presence and generate direct client inquiries.',
      solution: solution || 'Designed and engineered a custom responsive web experience tuned for clarity and speed.',
      outcome: outcome || headlineMetric,
      timeline,
      liveUrl: liveUrlRaw,
      imageUrl,
      imageFile,
      deliverables,
      stack,
      createdAtMs: Date.now(),
    };

    const store = readStore();
    store.projects.unshift(newProject);
    writeStore(store);

    res.status(201).json({ project: toPublicProject(newProject) });
  });

  // Admin delete project
  app.delete('/api/admin/projects/:id', requireAdmin, (req: Request, res: Response) => {
    const projectId = sanitizeString(req.params.id, 64);
    const store = readStore();
    const index = store.projects.findIndex((item) => item.id === projectId);
    if (index === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const [removed] = store.projects.splice(index, 1);
    writeStore(store);
    if (removed?.imageFile) {
      deleteImageFileSafely(removed.imageFile);
    }
    res.json({ ok: true });
  });

  // Unknown API route fallback
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MJLAB server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Server startup failed:', error);
  process.exit(1);
});
