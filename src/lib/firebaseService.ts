import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import type { ProjectItem } from '../data/portfolioData';

export type AnalyticsEventType = 'visit' | 'whatsapp_click' | 'project_view';
export type DeviceType = 'mobile' | 'tablet' | 'desktop';

export interface FirestoreProjectDoc {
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
  deliverables: string[];
  stack: string[];
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AnalyticsSummary {
  totalVisits: number;
  whatsappClicks: number;
  projectViews: number;
  recentEvents: Array<{
    id: string;
    eventType: AnalyticsEventType;
    targetId: string;
    deviceType: DeviceType;
    referrerHost: string;
    createdAtMs: number;
  }>;
}

export interface NewProjectInput {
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

function makeSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}-${stamp}-${random}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
}

function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function getReferrerHost(): string {
  if (typeof document === 'undefined' || !document.referrer) return 'direct';
  try {
    return new URL(document.referrer).hostname.slice(0, 120) || 'direct';
  } catch {
    return 'direct';
  }
}

export async function checkIsAdminUser(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.active === true;
  } catch {
    return false;
  }
}

export async function recordAnalyticsEvent(
  eventType: AnalyticsEventType,
  targetId: string,
): Promise<void> {
  const safeTarget = (targetId || 'home').replace(/[^a-zA-Z0-9_\-:.]/g, '').slice(0, 128) || 'home';
  const eventId = makeSafeId(eventType.replace('_', '-'));
  const path = `analyticsEvents/${eventId}`;

  try {
    await setDoc(doc(db, 'analyticsEvents', eventId), {
      eventType,
      targetId: safeTarget,
      deviceType: detectDeviceType(),
      referrerHost: getReferrerHost(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Non-blocking analytics failure log without crashing visitor UI
    console.error('Analytics write skipped:', error instanceof Error ? error.message : String(error), path);
  }
}

export async function fetchUploadedProjects(): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('category', 'in', ['SaaS & Tech', 'E-Commerce', 'Local & B2B']),
      limit(50),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((docSnap) => {
      const data = docSnap.data() as FirestoreProjectDoc;
      const createdAtMs = data.createdAt ? data.createdAt.toMillis() : 0;
      return {
        createdAtMs,
        project: {
          id: docSnap.id,
          title: data.title,
          client: data.client,
          location: data.location,
          category: data.category,
          year: data.year,
          headlineMetric: data.headlineMetric,
          summary: data.summary,
          challenge: data.challenge || 'Built to upgrade brand presence and generate direct client inquiries.',
          solution: data.solution || 'Designed and engineered a custom responsive web experience tuned for clarity and speed.',
          outcome: data.outcome || data.headlineMetric,
          timeline: data.timeline,
          liveUrl: data.liveUrl || undefined,
          deliverables: Array.isArray(data.deliverables) ? data.deliverables : [],
          stack: Array.isArray(data.stack) ? data.stack : [],
          image: data.imageUrl || undefined,
          imageAlt: `${data.title} website showcase by MJLAB`,
          layoutSpan: 'standard' as const,
          isUploaded: true,
        } satisfies ProjectItem,
      };
    });
    items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return items.map((entry) => entry.project);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProjectInFirestore(input: NewProjectInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in as admin before uploading a project.');
  }

  const projectId = makeSafeId('proj');
  const path = `projects/${projectId}`;

  const cleanDeliverables = input.deliverables
    .map((item) => item.trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 8);

  const cleanStack = input.stack
    .map((item) => item.trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 8);

  const safeLiveUrl = (input.liveUrl || '').trim().slice(0, 300);
  const safeImageUrl = (input.imageUrl || '').trim().slice(0, 200000);

  const payload = {
    title: input.title.trim().slice(0, 100),
    client: input.client.trim().slice(0, 80),
    location: input.location.trim().slice(0, 80),
    category: input.category,
    year: /^\d{4}$/.test(input.year.trim())
      ? input.year.trim()
      : String(new Date().getFullYear()),
    headlineMetric: input.headlineMetric.trim().slice(0, 80),
    summary: input.summary.trim().slice(0, 400),
    challenge: (input.challenge || '').trim().slice(0, 600),
    solution: (input.solution || '').trim().slice(0, 600),
    outcome: (input.outcome || '').trim().slice(0, 600),
    timeline: input.timeline.trim().slice(0, 40),
    liveUrl: safeLiveUrl && /^https?:\/\//i.test(safeLiveUrl) ? safeLiveUrl : '',
    imageUrl: safeImageUrl,
    deliverables: cleanDeliverables,
    stack: cleanStack,
    createdBy: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'projects', projectId), payload);
    return projectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteProjectFromFirestore(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  const path = 'analyticsEvents';
  try {
    const colRef = collection(db, path);
    const [visitsCountSnap, whatsappCountSnap, viewsCountSnap, recentSnap] = await Promise.all([
      getCountFromServer(query(colRef, where('eventType', '==', 'visit'))),
      getCountFromServer(query(colRef, where('eventType', '==', 'whatsapp_click'))),
      getCountFromServer(query(colRef, where('eventType', '==', 'project_view'))),
      getDocs(
        query(
          colRef,
          where('eventType', 'in', ['visit', 'whatsapp_click', 'project_view']),
          limit(50),
        ),
      ),
    ]);

    const recentEvents = recentSnap.docs
      .map((docSnap) => {
        const data = docSnap.data();
        const createdAt = data.createdAt as Timestamp | undefined;
        return {
          id: docSnap.id,
          eventType: data.eventType as AnalyticsEventType,
          targetId: String(data.targetId || 'home'),
          deviceType: (data.deviceType as DeviceType) || 'desktop',
          referrerHost: String(data.referrerHost || 'direct'),
          createdAtMs: createdAt ? createdAt.toMillis() : Date.now(),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .slice(0, 25);

    return {
      totalVisits: visitsCountSnap.data().count,
      whatsappClicks: whatsappCountSnap.data().count,
      projectViews: viewsCountSnap.data().count,
      recentEvents,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function compressImageToDataUrl(file: File, maxWidth = 760, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser canvas is unavailable for image resizing.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > 190000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.55);
        }
        if (dataUrl.length > 195000) {
          reject(new Error('Image is still too large. Please pick a smaller image or paste an image URL.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
