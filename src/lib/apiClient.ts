import {
  WHATSAPP_NUMBER,
  WHATSAPP_URL,
  type ProjectItem,
} from '../data/portfolioData';

export interface SiteSettings {
  whatsappUrl: string;
  whatsappNumber: string;
}

export interface AnalyticsSummary {
  totalVisits: number;
  whatsappClicks: number;
  projectViews: number;
  recentEvents: Array<{
    id: string;
    eventType: 'visit' | 'whatsapp_click' | 'project_view';
    targetId: string;
    deviceType: 'mobile' | 'tablet' | 'desktop';
    referrerHost: string;
    createdAtMs: number;
  }>;
}

export interface AdminStatus {
  configured: boolean;
  envManaged: boolean;
  authenticated: boolean;
}

export interface NewProjectPayload {
  title: string;
  client: string;
  location: string;
  category: 'SaaS & Tech' | 'E-Commerce' | 'Local & B2B';
  year: string;
  headlineMetric: string;
  summary: string;
  challenge?: string;
  solution?: string;
  outcome?: string;
  timeline: string;
  liveUrl?: string;
  imageUrl?: string;
  deliverables: string[];
  stack: string[];
}

interface RawServerProject {
  id: string;
  title: string;
  client: string;
  location: string;
  category: 'SaaS & Tech' | 'E-Commerce' | 'Local & B2B';
  year: string;
  headlineMetric: string;
  summary: string;
  challenge?: string;
  solution?: string;
  outcome?: string;
  timeline: string;
  liveUrl?: string;
  imageUrl?: string;
  deliverables: string[];
  stack: string[];
}

function mapServerProject(proj: RawServerProject): ProjectItem {
  return {
    id: proj.id,
    title: proj.title,
    client: proj.client,
    location: proj.location,
    category: proj.category,
    year: proj.year,
    headlineMetric: proj.headlineMetric,
    summary: proj.summary,
    challenge:
      proj.challenge || 'Built to upgrade brand presence and generate direct client inquiries.',
    solution:
      proj.solution || 'Designed and engineered a custom responsive web experience tuned for clarity and speed.',
    outcome: proj.outcome || proj.headlineMetric,
    timeline: proj.timeline,
    liveUrl: proj.liveUrl,
    image: proj.imageUrl,
    imageAlt: `${proj.title} website showcase by MJLAB`,
    deliverables: Array.isArray(proj.deliverables) ? proj.deliverables : [],
    stack: Array.isArray(proj.stack) ? proj.stack : [],
    layoutSpan: 'standard',
    isUploaded: true,
  };
}

function authHeaders(token: string | null): Record<string, string> {
  if (!token) return { 'Content-Type': 'application/json' };
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

function isJsonResponse(response: Response): boolean {
  const contentType = response.headers.get('content-type') || '';
  return contentType.includes('application/json');
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!isJsonResponse(response)) {
    throw new Error(
      'Admin server API is not running on this static hosting deployment. Run the full-stack server to use live uploads and analytics.',
    );
  }
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status}).`);
  }
  return data;
}

export async function fetchPublicData(): Promise<{
  projects: ProjectItem[];
  settings: SiteSettings;
}> {
  try {
    const response = await fetch('/api/public/data');
    if (!response.ok || !isJsonResponse(response)) {
      return {
        projects: [],
        settings: {
          whatsappUrl: WHATSAPP_URL,
          whatsappNumber: WHATSAPP_NUMBER,
        },
      };
    }
    const data = (await response.json()) as {
      projects?: RawServerProject[];
      settings?: SiteSettings;
    };
    return {
      projects: Array.isArray(data.projects) ? data.projects.map(mapServerProject) : [],
      settings: data.settings?.whatsappUrl
        ? data.settings
        : {
            whatsappUrl: WHATSAPP_URL,
            whatsappNumber: WHATSAPP_NUMBER,
          },
    };
  } catch {
    return {
      projects: [],
      settings: {
        whatsappUrl: WHATSAPP_URL,
        whatsappNumber: WHATSAPP_NUMBER,
      },
    };
  }
}

export function trackPublicEvent(
  eventType: 'visit' | 'whatsapp_click' | 'project_view',
  targetId: string,
): void {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const deviceType = width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop';
  let referrerHost = 'direct';
  if (typeof document !== 'undefined' && document.referrer) {
    try {
      referrerHost = new URL(document.referrer).hostname.slice(0, 120) || 'direct';
    } catch {
      referrerHost = 'direct';
    }
  }

  fetch('/api/public/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ eventType, targetId, deviceType, referrerHost }),
    keepalive: true,
  }).catch(() => {
    // Non-blocking visitor analytics
  });
}

export async function getAdminStatus(token: string | null): Promise<AdminStatus> {
  const response = await fetch('/api/admin/status', {
    headers: authHeaders(token),
  });
  return parseResponse<AdminStatus>(response);
}

export async function setupAdminPassword(password: string): Promise<string> {
  const response = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseResponse<{ token: string }>(response);
  return data.token;
}

export async function loginAdmin(password: string): Promise<string> {
  const response = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseResponse<{ token: string }>(response);
  return data.token;
}

export async function logoutAdmin(token: string | null): Promise<void> {
  await fetch('/api/admin/logout', {
    method: 'POST',
    headers: authHeaders(token),
  }).catch(() => {
    // Ignore logout transport errors
  });
}

export async function changeAdminPassword(
  token: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const response = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  await parseResponse<{ ok: boolean }>(response);
}

export async function fetchAdminAnalytics(token: string): Promise<AnalyticsSummary> {
  const response = await fetch('/api/admin/analytics', {
    headers: authHeaders(token),
  });
  return parseResponse<AnalyticsSummary>(response);
}

export async function updateSiteSettings(
  token: string,
  settings: SiteSettings,
): Promise<SiteSettings> {
  const response = await fetch('/api/admin/settings', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(settings),
  });
  const data = await parseResponse<{ settings: SiteSettings }>(response);
  return data.settings;
}

export async function uploadProject(
  token: string,
  payload: NewProjectPayload,
): Promise<ProjectItem> {
  const response = await fetch('/api/admin/projects', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseResponse<{ project: RawServerProject }>(response);
  return mapServerProject(data.project);
}

export async function deleteProject(token: string, projectId: string): Promise<void> {
  const response = await fetch(`/api/admin/projects/${encodeURIComponent(projectId)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseResponse<{ ok: boolean }>(response);
}

export function compressProjectImage(file: File, maxWidth = 1200, quality = 0.84): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Please choose a valid PNG, JPEG, or WebP image.'));
      img.onload = () => {
        const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser image processing is unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mime, quality);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
