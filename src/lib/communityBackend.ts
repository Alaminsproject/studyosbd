import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  getFirebaseConfigValues,
  getFirebaseServices,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '@/lib/firebase';
import {
  CommunityExtracurricularOpportunity,
  CommunityHistoricalRecord,
  CommunityLocalStore,
  CommunityOpportunity,
  CommunityPublicListing,
  CommunityStatus,
  CommunitySubmission,
  CommunitySubmissionType,
  CommunityVolunteerActivity,
  ExtracurricularCategory,
  ExtracurricularFormat,
  ExtracurricularOpportunityType,
  ExtracurricularShareStatus,
  HistoricalRecordCategory,
  OpportunityCategory,
  PreferredContactMethod,
  PrivateContactDetails,
  StudentExtracurricularRecord,
} from '@/types/community';
import { StudentProfileDoc } from '@/types';

export const COMMUNITY_STORAGE_KEY = 'studyos_community_v1';
const COOLDOWN_MS = 15_000;
const HOURLY_MAX_SUBMISSIONS = 10;
const MIN_HUMAN_FORM_MS = 800;

export const MAX_EVIDENCE_FILE_BYTES = 250 * 1024;
export const MAX_EVIDENCE_DATA_URL_LENGTH = 400_000;
const ALLOWED_EVIDENCE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
]);

const EMPTY_LOCAL_STORE: CommunityLocalStore = {
  mySubmissions: [],
  previewSubmissions: [],
  previewPublicListings: [],
  previewOpportunities: [],
  previewVolunteerActivities: [],
  previewHistoricalRecords: [],
  previewExtracurricularOpportunities: [],
  myExtracurricularRecords: [],
  previewSharedExtracurricularRecords: [],
  submissionTimestamps: [],
};

export function createSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'item';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleanPrefix}_${Date.now()}_${rand}`;
}

export function sanitizeHttpUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function validateEvidenceFilePayload(input: {
  fileName: string;
  mimeType: string;
  dataUrl: string;
}): {
  valid: boolean;
  errorCode?: 'invalid_type' | 'file_too_large' | 'invalid_data';
  fileName?: string;
  mimeType?: string;
  dataUrl?: string;
} {
  const mime = input.mimeType.trim().toLowerCase();
  if (!ALLOWED_EVIDENCE_MIME_TYPES.has(mime)) {
    return { valid: false, errorCode: 'invalid_type' };
  }
  const dataUrl = input.dataUrl.trim();
  const prefixMatch = dataUrl.match(
    /^data:(image\/(?:png|jpeg|webp)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/
  );
  if (!prefixMatch || prefixMatch[1].toLowerCase() !== mime) {
    return { valid: false, errorCode: 'invalid_data' };
  }
  if (dataUrl.length > MAX_EVIDENCE_DATA_URL_LENGTH) {
    return { valid: false, errorCode: 'file_too_large' };
  }
  const b64 = prefixMatch[2];
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  const decodedBytes = Math.floor((b64.length * 3) / 4) - padding;
  if (decodedBytes <= 0 || decodedBytes > MAX_EVIDENCE_FILE_BYTES) {
    return { valid: false, errorCode: 'file_too_large' };
  }
  const cleanName = input.fileName.trim().slice(0, 120) || 'certificate';
  return {
    valid: true,
    fileName: cleanName,
    mimeType: mime,
    dataUrl,
  };
}

export function loadLocalCommunityStore(): CommunityLocalStore {
  try {
    const raw = window.localStorage.getItem(COMMUNITY_STORAGE_KEY);
    if (!raw) return { ...EMPTY_LOCAL_STORE };
    const parsed = JSON.parse(raw) as Partial<CommunityLocalStore>;
    return {
      mySubmissions: Array.isArray(parsed.mySubmissions) ? parsed.mySubmissions : [],
      previewSubmissions: Array.isArray(parsed.previewSubmissions) ? parsed.previewSubmissions : [],
      previewPublicListings: Array.isArray(parsed.previewPublicListings) ? parsed.previewPublicListings : [],
      previewOpportunities: Array.isArray(parsed.previewOpportunities) ? parsed.previewOpportunities : [],
      previewVolunteerActivities: Array.isArray(parsed.previewVolunteerActivities)
        ? parsed.previewVolunteerActivities
        : [],
      previewHistoricalRecords: Array.isArray(parsed.previewHistoricalRecords)
        ? parsed.previewHistoricalRecords
        : [],
      previewExtracurricularOpportunities: Array.isArray(parsed.previewExtracurricularOpportunities)
        ? parsed.previewExtracurricularOpportunities
        : [],
      myExtracurricularRecords: Array.isArray(parsed.myExtracurricularRecords)
        ? parsed.myExtracurricularRecords
        : [],
      previewSharedExtracurricularRecords: Array.isArray(parsed.previewSharedExtracurricularRecords)
        ? parsed.previewSharedExtracurricularRecords
        : [],
      submissionTimestamps: Array.isArray(parsed.submissionTimestamps)
        ? parsed.submissionTimestamps.filter((t): t is number => typeof t === 'number')
        : [],
    };
  } catch {
    return { ...EMPTY_LOCAL_STORE };
  }
}

export function saveLocalCommunityStore(store: CommunityLocalStore): void {
  try {
    window.localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota or restricted context errors
  }
}

export interface SubmissionGuardInput {
  honeypot: string;
  formOpenedAtMs: number;
  nowMs?: number;
  timestamps?: number[];
}

export function checkSubmissionSpamGuard(input: SubmissionGuardInput): {
  allowed: boolean;
  reason?: 'honeypot' | 'too_fast' | 'cooldown' | 'hourly_limit';
  waitSeconds?: number;
} {
  if (input.honeypot.trim().length > 0) {
    return { allowed: false, reason: 'honeypot' };
  }
  const nowMs = input.nowMs ?? Date.now();
  if (nowMs - input.formOpenedAtMs < MIN_HUMAN_FORM_MS) {
    return { allowed: false, reason: 'too_fast', waitSeconds: 2 };
  }
  const recent = (input.timestamps ?? []).filter(ts => nowMs - ts < 3_600_000);
  if (recent.length >= HOURLY_MAX_SUBMISSIONS) {
    return { allowed: false, reason: 'hourly_limit' };
  }
  const latest = recent[0];
  if (latest && nowMs - latest < COOLDOWN_MS) {
    return {
      allowed: false,
      reason: 'cooldown',
      waitSeconds: Math.ceil((COOLDOWN_MS - (nowMs - latest)) / 1000),
    };
  }
  return { allowed: true };
}

export interface NewSubmissionPayload {
  type: CommunitySubmissionType;
  title: string;
  description: string;
  classLevelOrCategory?: string;
  subjectOrItem?: string;
  quantityLabel?: string;
  districtOrArea?: string;
  contactName: string;
  phone?: string;
  email?: string;
  address?: string;
  preferredContactMethod: PreferredContactMethod;
  honeypot: string;
  formOpenedAtMs: number;
}

export function validateNewSubmissionPayload(
  payload: NewSubmissionPayload
): { valid: boolean; errorCode?: 'missing_title' | 'missing_desc' | 'missing_contact' | 'missing_channel' } {
  if (payload.title.trim().length < 2) return { valid: false, errorCode: 'missing_title' };
  if (payload.description.trim().length < 5) return { valid: false, errorCode: 'missing_desc' };
  if (payload.contactName.trim().length < 2) return { valid: false, errorCode: 'missing_contact' };
  const hasChannel =
    Boolean(payload.phone?.trim()) || Boolean(payload.email?.trim()) || Boolean(payload.address?.trim());
  if (!hasChannel) return { valid: false, errorCode: 'missing_channel' };
  return { valid: true };
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  const services = getFirebaseServices();
  if (!services) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(services.auth, callback);
}

export async function signInWithGoogleOptional(): Promise<User | null> {
  const services = getFirebaseServices();
  if (!services) return null;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(services.auth, provider);
  return cred.user;
}

export async function signOutOptional(): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  await signOut(services.auth);
}

export async function verifyIsFirebaseAdmin(uid?: string | null): Promise<boolean> {
  if (!uid) return false;
  const services = getFirebaseServices();
  if (!services) return false;
  try {
    const snap = await withTimeout(
      getDoc(doc(services.db, 'community_admins', uid)),
      FIRESTORE_OP_TIMEOUT_MS,
      'community_admins check timed out'
    );
    return snap.exists() && snap.data()?.active === true;
  } catch {
    return false;
  }
}

const FIRESTORE_OP_TIMEOUT_MS = 20_000;

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      const err = new Error(message) as Error & { code?: string };
      err.code = 'deadline-exceeded';
      reject(err);
    }, ms);
    promise.then(
      val => {
        window.clearTimeout(timer);
        resolve(val);
      },
      err => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

const FIRESTORE_SDK_WRITE_TIMEOUT_MS = 8_000;
const FIRESTORE_REST_TIMEOUT_MS = 8_000;

function mapRestStatusToFirebaseCode(status?: string): string {
  switch ((status || '').toUpperCase()) {
    case 'PERMISSION_DENIED':
      return 'permission-denied';
    case 'UNAUTHENTICATED':
      return 'unauthenticated';
    case 'ALREADY_EXISTS':
      return 'already-exists';
    case 'FAILED_PRECONDITION':
      return 'failed-precondition';
    case 'INVALID_ARGUMENT':
      return 'invalid-argument';
    case 'RESOURCE_EXHAUSTED':
      return 'resource-exhausted';
    case 'DEADLINE_EXCEEDED':
      return 'deadline-exceeded';
    case 'UNAVAILABLE':
      return 'unavailable';
    default:
      return 'unknown';
  }
}

function toFirestoreRestFields(obj: Record<string, unknown>): Record<string, { stringValue: string }> {
  const fields: Record<string, { stringValue: string }> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string') {
      fields[k] = { stringValue: v };
    }
  }
  return fields;
}

async function commitSubmissionViaRest(
  submissionId: string,
  subDoc: Record<string, unknown>,
  contactDoc: Record<string, unknown>
): Promise<void> {
  const { apiKey, projectId, databaseId } = getFirebaseConfigValues();
  const services = getFirebaseServices();
  if (!apiKey || !projectId || !services) {
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }

  const dbName = databaseId || '(default)';
  const docBase = `projects/${projectId}/databases/${dbName}/documents`;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(dbName)}/documents:commit?key=${encodeURIComponent(apiKey)}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (services.auth.currentUser) {
    try {
      const token = await services.auth.currentUser.getIdToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      // Proceed without token if unavailable
    }
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FIRESTORE_REST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers,
      body: JSON.stringify({
        writes: [
          {
            update: {
              name: `${docBase}/community_submissions/${submissionId}`,
              fields: toFirestoreRestFields(subDoc),
            },
            currentDocument: { exists: false },
          },
          {
            update: {
              name: `${docBase}/community_submissions/${submissionId}/private/contact`,
              fields: toFirestoreRestFields(contactDoc),
            },
            currentDocument: { exists: false },
          },
        ],
      }),
    });

    if (res.ok) {
      return;
    }

    const json = (await res.json().catch(() => null)) as {
      error?: { status?: string; message?: string };
    } | null;
    const err = new Error(json?.error?.message || `Firestore REST commit failed (HTTP ${res.status})`) as Error & {
      code?: string;
    };
    err.code = mapRestStatusToFirebaseCode(json?.error?.status);
    throw err;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      const timeoutErr = new Error('Firestore REST write timed out after 8s') as Error & { code?: string };
      timeoutErr.code = 'deadline-exceeded';
      throw timeoutErr;
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

async function writeSubmissionToFirestore(
  submission: CommunitySubmission,
  contact: PrivateContactDetails
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('FIREBASE_NOT_CONFIGURED');

  const batch = writeBatch(services.db);
  const subRef = doc(services.db, 'community_submissions', submission.id);
  const contactRef = doc(services.db, 'community_submissions', submission.id, 'private', 'contact');

  const subDoc: Record<string, unknown> = {
    id: submission.id,
    type: submission.type,
    title: submission.title,
    description: submission.description,
    status: 'Pending',
    submitterType: submission.submitterType,
    createdAt: submission.createdAt,
    updatedAt: submission.updatedAt,
  };
  if (submission.classLevelOrCategory) subDoc.classLevelOrCategory = submission.classLevelOrCategory;
  if (submission.subjectOrItem) subDoc.subjectOrItem = submission.subjectOrItem;
  if (submission.quantityLabel) subDoc.quantityLabel = submission.quantityLabel;
  if (submission.districtOrArea) subDoc.districtOrArea = submission.districtOrArea;
  if (submission.submittedByUid) subDoc.submittedByUid = submission.submittedByUid;

  const contactDoc: Record<string, unknown> = {
    contactName: contact.contactName,
    preferredContactMethod: contact.preferredContactMethod,
    updatedAt: submission.updatedAt,
  };
  if (contact.phone) contactDoc.phone = contact.phone;
  if (contact.email) contactDoc.email = contact.email;
  if (contact.address) contactDoc.address = contact.address;
  if (submission.submittedByUid) contactDoc.submittedByUid = submission.submittedByUid;

  batch.set(subRef, subDoc);
  batch.set(contactRef, contactDoc);
  try {
    await withTimeout(
      batch.commit(),
      FIRESTORE_SDK_WRITE_TIMEOUT_MS,
      'Firestore SDK write timed out'
    );
  } catch (sdkError) {
    const sdkCode = extractSubmissionError(sdkError).errorCode;
    if (sdkCode === 'deadline-exceeded' || sdkCode === 'unavailable') {
      try {
        await commitSubmissionViaRest(submission.id, subDoc, contactDoc);
        return;
      } catch (restError) {
        handleFirestoreError(restError, OperationType.WRITE, `community_submissions/${submission.id}`);
      }
    }
    handleFirestoreError(sdkError, OperationType.WRITE, `community_submissions/${submission.id}`);
  }
}

export function extractSubmissionError(err: unknown): { errorCode?: string; errorMessage?: string } {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message) as { code?: unknown; error?: unknown };
      if (parsed && typeof parsed === 'object' && ('error' in parsed || 'code' in parsed)) {
        return {
          errorCode: typeof parsed.code === 'string' ? parsed.code : undefined,
          errorMessage: typeof parsed.error === 'string' ? parsed.error : err.message,
        };
      }
    } catch {
      // Not a JSON-wrapped FirestoreErrorInfo
    }
    const rawCode = (err as { code?: unknown }).code;
    return {
      errorCode: typeof rawCode === 'string' ? rawCode : undefined,
      errorMessage: err.message,
    };
  }
  return { errorMessage: String(err) };
}

const EMAIL_NOTIFY_TIMEOUT_MS = 10_000;
const LOCAL_NOTIFY_ENDPOINT = '/.netlify/functions/notify-request';
const NETLIFY_NOTIFY_FALLBACK_URL = 'https://studyosbd.netlify.app/.netlify/functions/notify-request';

function isNetlifyHostedOrigin(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'studyosbd.netlify.app' || window.location.hostname.endsWith('.netlify.app'))
  );
}

export type EmailNotificationFormType =
  | CommunitySubmissionType
  | 'extracurricular_share'
  | 'support_feedback'
  | 'support_aid';

export interface FormEmailPayload {
  submissionId: string;
  type: EmailNotificationFormType;
  title: string;
  description: string;
  contactName?: string;
  phone?: string;
  email?: string;
  address?: string;
  preferredContactMethod?: PreferredContactMethod;
  classLevelOrCategory?: string;
  subjectOrItem?: string;
  quantityLabel?: string;
  districtOrArea?: string;
  submitterType?: 'guest' | 'authenticated';
  createdAt?: string;
  organizer?: string;
  activityDate?: string;
  format?: string;
  roleOrPosition?: string;
  awardOrAchievement?: string;
  evidenceUrl?: string;
  sourceForm?: string;
}

export function isEmailNotifiableType(_type: CommunitySubmissionType): boolean {
  return true;
}

async function postNotifyEndpoint(
  endpointUrl: string,
  payload: FormEmailPayload
): Promise<{ ok: boolean; errorCode?: string; errorMessage?: string }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), EMAIL_NOTIFY_TIMEOUT_MS);

  try {
    const res = await fetch(endpointUrl, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      const isHtmlOrMissing = res.status === 404 || contentType.toLowerCase().includes('text/html');
      return {
        ok: false,
        errorCode: isHtmlOrMissing ? 'EMAIL_ENDPOINT_UNAVAILABLE' : 'EMAIL_INVALID_RESPONSE',
        errorMessage: isHtmlOrMissing
          ? 'Email notification endpoint is unavailable in this environment.'
          : `Unexpected non-JSON response (HTTP ${res.status}).`,
      };
    }

    const data = (await res.json().catch(() => null)) as {
      ok?: unknown;
      providerMessageId?: unknown;
      deduplicated?: unknown;
      errorCode?: unknown;
      error?: unknown;
    } | null;

    if (
      res.ok &&
      data &&
      data.ok === true &&
      (typeof data.providerMessageId === 'string' || data.deduplicated === true)
    ) {
      return { ok: true };
    }

    return {
      ok: false,
      errorCode: typeof data?.errorCode === 'string' ? data.errorCode : `HTTP_${res.status}`,
      errorMessage:
        typeof data?.error === 'string' && data.error
          ? data.error
          : `Email endpoint returned HTTP ${res.status}.`,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      errorCode: isAbort ? 'EMAIL_TIMEOUT' : 'EMAIL_NETWORK_ERROR',
      errorMessage: isAbort
        ? 'Email notification timed out.'
        : err instanceof Error
        ? err.message
        : 'Unable to reach email notification service.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function sendFormEmailNotification(
  payload: FormEmailPayload
): Promise<{ ok: boolean; errorCode?: string; errorMessage?: string }> {
  if (isNetlifyHostedOrigin()) {
    return postNotifyEndpoint(LOCAL_NOTIFY_ENDPOINT, payload);
  }

  const remoteRes = await postNotifyEndpoint(NETLIFY_NOTIFY_FALLBACK_URL, payload);
  if (remoteRes.ok) {
    return remoteRes;
  }

  if (
    remoteRes.errorCode === 'EMAIL_NETWORK_ERROR' ||
    remoteRes.errorCode === 'EMAIL_ENDPOINT_UNAVAILABLE' ||
    remoteRes.errorCode === 'EMAIL_INVALID_RESPONSE'
  ) {
    const localRes = await postNotifyEndpoint(LOCAL_NOTIFY_ENDPOINT, payload);
    if (localRes.ok) {
      return localRes;
    }
    if (
      localRes.errorCode === 'EMAIL_NOT_CONFIGURED' ||
      localRes.errorCode === 'EMAIL_ENDPOINT_UNAVAILABLE' ||
      localRes.errorCode === 'EMAIL_INVALID_RESPONSE'
    ) {
      return {
        ok: false,
        errorCode: 'EMAIL_ENDPOINT_UNAVAILABLE',
        errorMessage:
          'Deploy to studyosbd.netlify.app with RESEND_API_KEY configured in Netlify to deliver emails.',
      };
    }
    return localRes;
  }

  return remoteRes;
}

export const ADMIN_MAILTO_EMAIL = 'studyosbd@gmail.com';

const MAILTO_TYPE_METADATA: Record<
  EmailNotificationFormType,
  { subjectLabel: string; displayLabel: string }
> = {
  book_request: {
    subjectLabel: 'Book Request',
    displayLabel: 'Book Request (বইয়ের অনুরোধ)',
  },
  book_donation: {
    subjectLabel: 'Book Donation',
    displayLabel: 'Book Donation (বই দান)',
  },
  other_donation: {
    subjectLabel: 'Donation Request / Offer',
    displayLabel: 'Other Donation (অন্যান্য অনুদান)',
  },
  educational_assistance: {
    subjectLabel: 'Educational Assistance',
    displayLabel: 'Educational Assistance (শিক্ষা সহায়তা)',
  },
  volunteer_join: {
    subjectLabel: 'Volunteer Application',
    displayLabel: 'Volunteer Application (স্বেচ্ছাসেবক আবেদন)',
  },
  extracurricular_share: {
    subjectLabel: 'Extracurricular Activity',
    displayLabel: 'Extracurricular Activity (সহশিক্ষা কার্যক্রম)',
  },
  support_feedback: {
    subjectLabel: 'Feedback',
    displayLabel: 'Student Feedback (মতামত)',
  },
  support_aid: {
    subjectLabel: 'Student Support',
    displayLabel: 'Student Support Request (সহায়তা অনুরোধ)',
  },
};

function cleanMailtoLineValue(value?: string): string | undefined {
  if (!value) return undefined;
  const cleaned = value.replace(/\r?\n+/g, ' ').trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

function formatReadableTimestamp(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return iso || new Date().toISOString();
  try {
    return date.toLocaleString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return date.toISOString();
  }
}

export interface FormattedEmailLinks {
  href: string;
  gmailWebHref: string;
  subject: string;
  body: string;
}

export function buildCommunityMailtoData(payload: FormEmailPayload): FormattedEmailLinks {
  const meta = MAILTO_TYPE_METADATA[payload.type] ?? {
    subjectLabel: 'Community Request',
    displayLabel: payload.type,
  };
  const safeTitle = cleanMailtoLineValue(payload.title) || 'Untitled Request';
  const shortTitle = safeTitle.length > 55 ? `${safeTitle.slice(0, 52)}...` : safeTitle;
  const subject = `[StudyOS] ${meta.subjectLabel}: ${shortTitle}`;

  const detailPairs: Array<[string, string | undefined]> = [
    ['Title', safeTitle],
    ['Class / Category', cleanMailtoLineValue(payload.classLevelOrCategory)],
    ['Book / Item', cleanMailtoLineValue(payload.subjectOrItem)],
    ['Quantity', cleanMailtoLineValue(payload.quantityLabel)],
    ['District / Area', cleanMailtoLineValue(payload.districtOrArea)],
    ['Organizer', cleanMailtoLineValue(payload.organizer)],
    ['Activity Date', cleanMailtoLineValue(payload.activityDate)],
    ['Format', cleanMailtoLineValue(payload.format)],
    ['Role / Position', cleanMailtoLineValue(payload.roleOrPosition)],
    ['Award / Result', cleanMailtoLineValue(payload.awardOrAchievement)],
    ['Evidence URL', cleanMailtoLineValue(payload.evidenceUrl)],
  ];

  const contactPairs: Array<[string, string | undefined]> = [
    ['Name', cleanMailtoLineValue(payload.contactName)],
    ['Preferred Way', cleanMailtoLineValue(payload.preferredContactMethod)],
    ['Phone', cleanMailtoLineValue(payload.phone)],
    ['Email', cleanMailtoLineValue(payload.email)],
    ['Address', cleanMailtoLineValue(payload.address)],
  ];

  const formatRows = (rows: Array<[string, string | undefined]>) =>
    rows
      .filter(([, val]) => Boolean(val))
      .map(([label, val]) => `${label.padEnd(16, ' ')}: ${val}`);

  const rawDesc = (payload.description || '').trim();
  const safeDesc = rawDesc.length > 750 ? `${rawDesc.slice(0, 747)}...` : rawDesc;

  const lines: string[] = [
    'StudyOS Community Request',
    '========================================',
    `Request Type    : ${meta.displayLabel}`,
    `Submission ID   : ${payload.submissionId}`,
    `Submitted At    : ${formatReadableTimestamp(payload.createdAt)}`,
    '',
    '--- Request Details ---',
    ...formatRows(detailPairs),
  ];

  if (safeDesc) {
    lines.push('', 'Description:', safeDesc);
  }

  const formattedContact = formatRows(contactPairs);
  if (formattedContact.length > 0) {
    lines.push('', '--- Contact Information ---', ...formattedContact);
  }

  lines.push('========================================', 'Sent via StudyOS Community');

  const body = lines.join('\r\n');
  const encodedSub = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);
  const href = `mailto:${ADMIN_MAILTO_EMAIL}?subject=${encodedSub}&body=${encodedBody}`;
  const gmailWebHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    ADMIN_MAILTO_EMAIL
  )}&su=${encodedSub}&body=${encodedBody}`;
  return { href, gmailWebHref, subject, body };
}

export function buildSubmissionMailtoData(submission: CommunitySubmission): FormattedEmailLinks {
  return buildCommunityMailtoData({
    submissionId: submission.id,
    type: submission.type,
    title: submission.title,
    description: submission.description,
    classLevelOrCategory: submission.classLevelOrCategory,
    subjectOrItem: submission.subjectOrItem,
    quantityLabel: submission.quantityLabel,
    districtOrArea: submission.districtOrArea,
    contactName: submission.privateContact?.contactName,
    phone: submission.privateContact?.phone,
    email: submission.privateContact?.email,
    address: submission.privateContact?.address,
    preferredContactMethod: submission.privateContact?.preferredContactMethod,
    submitterType: submission.submitterType,
    createdAt: submission.createdAt,
  });
}

export function buildExtracurricularMailtoData(
  record: StudentExtracurricularRecord,
  submitterInfo?: { submitterName?: string; submitterEmail?: string }
): FormattedEmailLinks {
  return buildCommunityMailtoData({
    submissionId: record.id,
    type: 'extracurricular_share',
    title: record.title,
    description: record.description,
    classLevelOrCategory: `${record.opportunityType} / ${record.category}`,
    districtOrArea: record.location,
    contactName: record.publicDisplayName || submitterInfo?.submitterName || 'Student',
    email: submitterInfo?.submitterEmail,
    preferredContactMethod: submitterInfo?.submitterEmail ? 'email' : 'other',
    createdAt: record.createdAt,
    organizer: record.organizer,
    activityDate: record.activityDate,
    format: record.format,
    roleOrPosition: record.roleOrPosition,
    awardOrAchievement: record.awardOrAchievement,
    evidenceUrl: record.evidenceUrl,
  });
}

export function saveCommunitySubmissionInstant(
  payload: NewSubmissionPayload,
  currentUid?: string | null
): {
  ok: boolean;
  submission?: CommunitySubmission;
  emailLinks?: FormattedEmailLinks;
} {
  if (payload.honeypot.trim().length > 0) {
    return { ok: false };
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const id = createSafeId('sub');
  const contact: PrivateContactDetails = {
    contactName: payload.contactName.trim().slice(0, 100),
    phone: payload.phone?.trim().slice(0, 40) || undefined,
    email: payload.email?.trim().slice(0, 120) || undefined,
    address: payload.address?.trim().slice(0, 240) || undefined,
    preferredContactMethod: payload.preferredContactMethod,
  };

  const savedSubmission: CommunitySubmission = {
    id,
    type: payload.type,
    title: payload.title.trim().slice(0, 140),
    description: payload.description.trim().slice(0, 1500),
    classLevelOrCategory: payload.classLevelOrCategory?.trim().slice(0, 80) || undefined,
    subjectOrItem: payload.subjectOrItem?.trim().slice(0, 120) || undefined,
    quantityLabel: payload.quantityLabel?.trim().slice(0, 60) || undefined,
    districtOrArea: payload.districtOrArea?.trim().slice(0, 100) || undefined,
    status: 'Pending',
    submitterType: currentUid ? 'authenticated' : 'guest',
    submittedByUid: currentUid || undefined,
    privateContact: contact,
    syncState: 'local_only',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const store = loadLocalCommunityStore();
  const nextTimestamps = [nowMs, ...store.submissionTimestamps.filter(ts => nowMs - ts < 3_600_000)].slice(0, 20);
  saveLocalCommunityStore({
    ...store,
    mySubmissions: [savedSubmission, ...store.mySubmissions].slice(0, 50),
    submissionTimestamps: nextTimestamps,
  });

  return {
    ok: true,
    submission: savedSubmission,
    emailLinks: buildSubmissionMailtoData(savedSubmission),
  };
}

export function deleteLocalCommunitySubmission(submissionId: string): void {
  const store = loadLocalCommunityStore();
  saveLocalCommunityStore({
    ...store,
    mySubmissions: store.mySubmissions.filter(s => s.id !== submissionId),
  });
}

async function sendRequestEmailNotification(
  submission: CommunitySubmission,
  contact: PrivateContactDetails
): Promise<{ ok: boolean; errorCode?: string; errorMessage?: string }> {
  if (!isEmailNotifiableType(submission.type)) {
    return { ok: true };
  }

  return sendFormEmailNotification({
    submissionId: submission.id,
    type: submission.type,
    title: submission.title,
    description: submission.description,
    classLevelOrCategory: submission.classLevelOrCategory,
    subjectOrItem: submission.subjectOrItem,
    quantityLabel: submission.quantityLabel,
    districtOrArea: submission.districtOrArea,
    contactName: contact.contactName,
    phone: contact.phone,
    email: contact.email,
    address: contact.address,
    preferredContactMethod: contact.preferredContactMethod,
    submitterType: submission.submitterType,
    createdAt: submission.createdAt,
    sourceForm: 'StudyOS Community Request Form',
  });
}

export async function createCommunitySubmission(
  payload: NewSubmissionPayload,
  currentUid?: string | null,
  isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true
): Promise<{
  ok: boolean;
  guardReason?: string;
  waitSeconds?: number;
  submission?: CommunitySubmission;
  syncState: 'synced' | 'queued_offline' | 'failed_retry' | 'local_only';
  errorCode?: string;
  errorMessage?: string;
  emailNotificationState?: 'sent' | 'failed' | 'not_applicable';
  emailNotificationCode?: string;
  emailNotificationError?: string;
}> {
  const store = loadLocalCommunityStore();
  const nowMs = Date.now();
  const guard = checkSubmissionSpamGuard({
    honeypot: payload.honeypot,
    formOpenedAtMs: payload.formOpenedAtMs,
    nowMs,
    timestamps: store.submissionTimestamps,
  });

  if (!guard.allowed) {
    return {
      ok: false,
      guardReason: guard.reason,
      waitSeconds: guard.waitSeconds,
      syncState: 'local_only',
    };
  }

  const nowIso = new Date(nowMs).toISOString();
  const id = createSafeId('sub');
  const contact: PrivateContactDetails = {
    contactName: payload.contactName.trim().slice(0, 100),
    phone: payload.phone?.trim().slice(0, 40) || undefined,
    email: payload.email?.trim().slice(0, 120) || undefined,
    address: payload.address?.trim().slice(0, 240) || undefined,
    preferredContactMethod: payload.preferredContactMethod,
  };

  const baseSubmission: CommunitySubmission = {
    id,
    type: payload.type,
    title: payload.title.trim().slice(0, 140),
    description: payload.description.trim().slice(0, 1500),
    classLevelOrCategory: payload.classLevelOrCategory?.trim().slice(0, 80) || undefined,
    subjectOrItem: payload.subjectOrItem?.trim().slice(0, 120) || undefined,
    quantityLabel: payload.quantityLabel?.trim().slice(0, 60) || undefined,
    districtOrArea: payload.districtOrArea?.trim().slice(0, 100) || undefined,
    status: 'Pending',
    submitterType: currentUid ? 'authenticated' : 'guest',
    submittedByUid: currentUid || undefined,
    privateContact: contact,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  let syncState: CommunitySubmission['syncState'] = 'local_only';
  let errorCode: string | undefined;
  let errorMessage: string | undefined;
  let emailNotificationState: CommunitySubmission['emailNotificationState'] = isEmailNotifiableType(baseSubmission.type)
    ? undefined
    : 'not_applicable';
  let emailNotificationCode: string | undefined;
  let emailNotificationError: string | undefined;

  if (!isFirebaseConfigured()) {
    syncState = 'local_only';
  } else if (!isOnline) {
    syncState = 'queued_offline';
  } else {
    try {
      await writeSubmissionToFirestore(baseSubmission, contact);
      syncState = 'synced';
    } catch (err) {
      syncState = 'failed_retry';
      const details = extractSubmissionError(err);
      errorCode = details.errorCode;
      errorMessage = details.errorMessage;
      console.warn('[StudyOS] createCommunitySubmission fallback to outbox:', details);
    }
  }

  if (isOnline && isEmailNotifiableType(baseSubmission.type)) {
    const emailRes = await sendRequestEmailNotification(baseSubmission, contact);
    if (emailRes.ok) {
      emailNotificationState = 'sent';
    } else {
      emailNotificationState = 'failed';
      emailNotificationCode = emailRes.errorCode;
      emailNotificationError = [emailRes.errorCode, emailRes.errorMessage].filter(Boolean).join(': ');
      if (
        emailRes.errorCode === 'EMAIL_NOT_CONFIGURED' ||
        emailRes.errorCode === 'EMAIL_ENDPOINT_UNAVAILABLE' ||
        emailRes.errorCode === 'EMAIL_INVALID_RESPONSE' ||
        emailRes.errorCode === 'EMAIL_NETWORK_ERROR'
      ) {
        console.warn('[StudyOS] Admin email notification unavailable:', emailRes.errorMessage);
      } else {
        console.error('[StudyOS] Admin email notification failed:', emailRes);
      }
    }
  }

  const savedSubmission: CommunitySubmission = {
    ...baseSubmission,
    syncState,
    ...(errorCode ? { lastErrorCode: errorCode } : {}),
    ...(errorMessage ? { lastErrorMessage: errorMessage } : {}),
    ...(emailNotificationState ? { emailNotificationState } : {}),
    ...(emailNotificationError ? { emailNotificationError } : {}),
  };

  const nextTimestamps = [nowMs, ...store.submissionTimestamps.filter(ts => nowMs - ts < 3_600_000)].slice(0, 20);
  const nextStore: CommunityLocalStore = {
    ...store,
    mySubmissions: [savedSubmission, ...store.mySubmissions].slice(0, 50),
    previewSubmissions: isFirebaseConfigured()
      ? store.previewSubmissions
      : [savedSubmission, ...store.previewSubmissions].slice(0, 100),
    submissionTimestamps: nextTimestamps,
  };
  saveLocalCommunityStore(nextStore);

  return {
    ok: true,
    submission: savedSubmission,
    syncState,
    errorCode,
    errorMessage,
    emailNotificationState,
    emailNotificationCode,
    emailNotificationError,
  };
}

export async function retryQueuedSubmission(
  submissionId: string
): Promise<{
  ok: boolean;
  syncState: CommunitySubmission['syncState'];
  errorCode?: string;
  errorMessage?: string;
  emailNotificationState?: 'sent' | 'failed' | 'not_applicable';
  emailNotificationCode?: string;
  emailNotificationError?: string;
}> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, syncState: 'queued_offline', errorCode: 'offline' };
  }

  const store = loadLocalCommunityStore();
  const target = store.mySubmissions.find(s => s.id === submissionId);
  if (!target || !target.privateContact) {
    return {
      ok: false,
      syncState: 'failed_retry',
      errorCode: 'missing-local-contact',
      errorMessage: 'Saved submission contact details were missing on this device.',
    };
  }

  const firebaseConfigured = isFirebaseConfigured();
  let nextSyncState: CommunitySubmission['syncState'] = target.syncState ?? 'local_only';
  let firestoreErrorCode: string | undefined;
  let firestoreErrorMessage: string | undefined;

  if (!firebaseConfigured) {
    nextSyncState = 'local_only';
  } else if (target.syncState !== 'synced') {
    try {
      await writeSubmissionToFirestore(target, target.privateContact);
      nextSyncState = 'synced';
    } catch (err) {
      const details = extractSubmissionError(err);
      console.warn('[StudyOS] retryQueuedSubmission fallback to outbox:', details);
      nextSyncState = 'failed_retry';
      firestoreErrorCode = details.errorCode;
      firestoreErrorMessage = details.errorMessage;
    }
  } else {
    nextSyncState = 'synced';
  }

  let nextEmailState: CommunitySubmission['emailNotificationState'] = isEmailNotifiableType(target.type)
    ? target.emailNotificationState === 'sent'
      ? 'sent'
      : undefined
    : 'not_applicable';
  let nextEmailCode: string | undefined;
  let nextEmailError: string | undefined;

  if (isEmailNotifiableType(target.type) && target.emailNotificationState !== 'sent') {
    const emailRes = await sendRequestEmailNotification(target, target.privateContact);
    if (emailRes.ok) {
      nextEmailState = 'sent';
    } else {
      nextEmailState = 'failed';
      nextEmailCode = emailRes.errorCode;
      nextEmailError = [emailRes.errorCode, emailRes.errorMessage].filter(Boolean).join(': ');
      if (
        emailRes.errorCode === 'EMAIL_NOT_CONFIGURED' ||
        emailRes.errorCode === 'EMAIL_ENDPOINT_UNAVAILABLE' ||
        emailRes.errorCode === 'EMAIL_INVALID_RESPONSE' ||
        emailRes.errorCode === 'EMAIL_NETWORK_ERROR'
      ) {
        console.warn('[StudyOS] retryQueuedSubmission email notification unavailable:', emailRes.errorMessage);
      } else {
        console.error('[StudyOS] retryQueuedSubmission email notification failed:', emailRes);
      }
    }
  }

  const updated = store.mySubmissions.map(s => {
    if (s.id !== submissionId) return s;
    const {
      lastErrorCode: _c,
      lastErrorMessage: _m,
      emailNotificationError: _ee,
      ...rest
    } = s;
    return {
      ...rest,
      syncState: nextSyncState,
      ...(nextSyncState === 'failed_retry' && firestoreErrorCode ? { lastErrorCode: firestoreErrorCode } : {}),
      ...(nextSyncState === 'failed_retry' && firestoreErrorMessage ? { lastErrorMessage: firestoreErrorMessage } : {}),
      ...(nextEmailState ? { emailNotificationState: nextEmailState } : {}),
      ...(nextEmailError ? { emailNotificationError: nextEmailError } : {}),
    };
  });
  saveLocalCommunityStore({ ...store, mySubmissions: updated });

  if (nextSyncState === 'failed_retry') {
    return {
      ok: false,
      syncState: 'failed_retry',
      errorCode: firestoreErrorCode,
      errorMessage: firestoreErrorMessage,
      emailNotificationState: nextEmailState,
      emailNotificationCode: nextEmailCode,
      emailNotificationError: nextEmailError,
    };
  }

  if (nextEmailState === 'failed') {
    return {
      ok: false,
      syncState: nextSyncState,
      emailNotificationState: 'failed',
      emailNotificationCode: nextEmailCode,
      emailNotificationError: nextEmailError,
      errorCode: nextEmailCode,
      errorMessage: nextEmailError,
    };
  }

  if (!firebaseConfigured) {
    return {
      ok: nextEmailState === 'sent',
      syncState: 'local_only',
      emailNotificationState: nextEmailState ?? 'not_applicable',
      ...(nextEmailState !== 'sent' ? { errorCode: 'FIREBASE_NOT_CONFIGURED' } : {}),
    };
  }

  return {
    ok: true,
    syncState: 'synced',
    emailNotificationState: nextEmailState ?? 'not_applicable',
  };
}

export async function fetchPublicCommunityFeed(): Promise<{
  source: 'firebase' | 'local_preview' | 'offline_empty';
  listings: CommunityPublicListing[];
  opportunities: CommunityOpportunity[];
  volunteerActivities: CommunityVolunteerActivity[];
  historicalRecords: CommunityHistoricalRecord[];
  extracurricularOpportunities: CommunityExtracurricularOpportunity[];
  sharedExtracurricularRecords: StudentExtracurricularRecord[];
}> {
  const local = loadLocalCommunityStore();
  const services = getFirebaseServices();

  if (!services) {
    return {
      source: 'local_preview',
      listings: local.previewPublicListings.filter(l => l.published),
      opportunities: local.previewOpportunities.filter(o => o.published),
      volunteerActivities: local.previewVolunteerActivities.filter(v => v.published),
      historicalRecords: local.previewHistoricalRecords.filter(h => h.published),
      extracurricularOpportunities: (local.previewExtracurricularOpportunities ?? []).filter(e => e.published),
      sharedExtracurricularRecords: (local.previewSharedExtracurricularRecords ?? []).filter(
        r => r.shareConsent === true && r.shareStatus === 'approved'
      ),
    };
  }

  const sortByCreatedDesc = <T extends { createdAt?: string }>(items: T[]): T[] =>
    [...items].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  const runPublishedFallback = async <T extends { createdAt?: string }>(
    colName: string,
    indexedPromise: Promise<T[]>,
    fallbackQuery: () => Promise<T[]>
  ): Promise<T[]> => {
    try {
      return await withTimeout(indexedPromise, FIRESTORE_OP_TIMEOUT_MS, `${colName} query timed out`);
    } catch (err) {
      const details = extractSubmissionError(err);
      if (details.errorCode === 'failed-precondition') {
        return await withTimeout(fallbackQuery(), FIRESTORE_OP_TIMEOUT_MS, `${colName} fallback query timed out`);
      }
      throw err;
    }
  };

  const results = await Promise.allSettled([
    runPublishedFallback(
      'community_public_listings',
      getDocs(
        query(
          collection(services.db, 'community_public_listings'),
          where('published', '==', true),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ).then(s => s.docs.map(d => d.data() as CommunityPublicListing)),
      () =>
        getDocs(
          query(collection(services.db, 'community_public_listings'), where('published', '==', true), limit(50))
        ).then(s => sortByCreatedDesc(s.docs.map(d => d.data() as CommunityPublicListing)))
    ),
    runPublishedFallback(
      'community_opportunities',
      getDocs(
        query(
          collection(services.db, 'community_opportunities'),
          where('published', '==', true),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ).then(s => s.docs.map(d => d.data() as CommunityOpportunity)),
      () =>
        getDocs(
          query(collection(services.db, 'community_opportunities'), where('published', '==', true), limit(50))
        ).then(s => sortByCreatedDesc(s.docs.map(d => d.data() as CommunityOpportunity)))
    ),
    runPublishedFallback(
      'community_volunteer_activities',
      getDocs(
        query(
          collection(services.db, 'community_volunteer_activities'),
          where('published', '==', true),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ).then(s => s.docs.map(d => d.data() as CommunityVolunteerActivity)),
      () =>
        getDocs(
          query(collection(services.db, 'community_volunteer_activities'), where('published', '==', true), limit(50))
        ).then(s => sortByCreatedDesc(s.docs.map(d => d.data() as CommunityVolunteerActivity)))
    ),
    runPublishedFallback(
      'community_historical_records',
      getDocs(
        query(
          collection(services.db, 'community_historical_records'),
          where('published', '==', true),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ).then(s => s.docs.map(d => d.data() as CommunityHistoricalRecord)),
      () =>
        getDocs(
          query(collection(services.db, 'community_historical_records'), where('published', '==', true), limit(50))
        ).then(s => sortByCreatedDesc(s.docs.map(d => d.data() as CommunityHistoricalRecord)))
    ),
    runPublishedFallback(
      'community_extracurricular_opportunities',
      getDocs(
        query(
          collection(services.db, 'community_extracurricular_opportunities'),
          where('published', '==', true),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ).then(s => s.docs.map(d => d.data() as CommunityExtracurricularOpportunity)),
      () =>
        getDocs(
          query(
            collection(services.db, 'community_extracurricular_opportunities'),
            where('published', '==', true),
            limit(50)
          )
        ).then(s => sortByCreatedDesc(s.docs.map(d => d.data() as CommunityExtracurricularOpportunity)))
    ),
    runPublishedFallback(
      'community_student_activities',
      getDocs(
        query(
          collection(services.db, 'community_student_activities'),
          where('shareConsent', '==', true),
          where('shareStatus', '==', 'approved'),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ).then(s =>
        s.docs
          .map(d => d.data() as StudentExtracurricularRecord)
          .filter(r => r.shareConsent === true && r.shareStatus === 'approved')
      ),
      () =>
        getDocs(
          query(
            collection(services.db, 'community_student_activities'),
            where('shareConsent', '==', true),
            where('shareStatus', '==', 'approved'),
            limit(50)
          )
        ).then(s =>
          sortByCreatedDesc(
            s.docs
              .map(d => d.data() as StudentExtracurricularRecord)
              .filter(r => r.shareConsent === true && r.shareStatus === 'approved')
          )
        )
    ),
  ]);

  const anyFulfilled = results.some(r => r.status === 'fulfilled');
  return {
    source: anyFulfilled ? 'firebase' : 'offline_empty',
    listings: results[0].status === 'fulfilled' ? results[0].value : [],
    opportunities: results[1].status === 'fulfilled' ? results[1].value : [],
    volunteerActivities: results[2].status === 'fulfilled' ? results[2].value : [],
    historicalRecords: results[3].status === 'fulfilled' ? results[3].value : [],
    extracurricularOpportunities: results[4].status === 'fulfilled' ? results[4].value : [],
    sharedExtracurricularRecords: results[5].status === 'fulfilled' ? results[5].value : [],
  };
}

export interface AdminQueryError {
  collection: string;
  errorCode?: string;
  errorMessage?: string;
}

export async function fetchAdminInboxData(): Promise<{
  submissions: CommunitySubmission[];
  listings: CommunityPublicListing[];
  opportunities: CommunityOpportunity[];
  volunteerActivities: CommunityVolunteerActivity[];
  historicalRecords: CommunityHistoricalRecord[];
  extracurricularOpportunities: CommunityExtracurricularOpportunity[];
  sharedExtracurricularRecords: StudentExtracurricularRecord[];
  queryErrors: AdminQueryError[];
}> {
  const services = getFirebaseServices();
  if (!services) {
    const local = loadLocalCommunityStore();
    return {
      submissions: local.previewSubmissions,
      listings: local.previewPublicListings,
      opportunities: local.previewOpportunities,
      volunteerActivities: local.previewVolunteerActivities,
      historicalRecords: local.previewHistoricalRecords,
      extracurricularOpportunities: local.previewExtracurricularOpportunities ?? [],
      sharedExtracurricularRecords: (local.previewSharedExtracurricularRecords ?? []).filter(
        r => r.shareConsent === true
      ),
      queryErrors: [],
    };
  }

  const sortByCreatedDesc = <T extends { createdAt?: string }>(items: T[]): T[] =>
    [...items].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  const fetchSharedActivitiesResilient = async (): Promise<StudentExtracurricularRecord[]> => {
    try {
      const snap = await withTimeout(
        getDocs(
          query(
            collection(services.db, 'community_student_activities'),
            where('shareConsent', '==', true),
            orderBy('createdAt', 'desc'),
            limit(100)
          )
        ),
        FIRESTORE_OP_TIMEOUT_MS,
        'community_student_activities query timed out'
      );
      return snap.docs
        .map(d => d.data() as StudentExtracurricularRecord)
        .filter(r => r.shareConsent === true);
    } catch (err) {
      const details = extractSubmissionError(err);
      if (details.errorCode === 'failed-precondition') {
        const snap = await withTimeout(
          getDocs(
            query(
              collection(services.db, 'community_student_activities'),
              where('shareConsent', '==', true),
              limit(100)
            )
          ),
          FIRESTORE_OP_TIMEOUT_MS,
          'community_student_activities fallback query timed out'
        );
        return sortByCreatedDesc(
          snap.docs
            .map(d => d.data() as StudentExtracurricularRecord)
            .filter(r => r.shareConsent === true)
        );
      }
      throw err;
    }
  };

  const collectionNames = [
    'community_submissions',
    'community_public_listings',
    'community_opportunities',
    'community_volunteer_activities',
    'community_historical_records',
    'community_extracurricular_opportunities',
    'community_student_activities',
  ] as const;

  const settled = await Promise.allSettled([
    withTimeout(
      getDocs(query(collection(services.db, 'community_submissions'), orderBy('createdAt', 'desc'), limit(100))).then(
        s => s.docs.map(d => d.data() as CommunitySubmission)
      ),
      FIRESTORE_OP_TIMEOUT_MS,
      'community_submissions query timed out'
    ),
    withTimeout(
      getDocs(query(collection(services.db, 'community_public_listings'), orderBy('createdAt', 'desc'), limit(100))).then(
        s => s.docs.map(d => d.data() as CommunityPublicListing)
      ),
      FIRESTORE_OP_TIMEOUT_MS,
      'community_public_listings query timed out'
    ),
    withTimeout(
      getDocs(query(collection(services.db, 'community_opportunities'), orderBy('createdAt', 'desc'), limit(100))).then(
        s => s.docs.map(d => d.data() as CommunityOpportunity)
      ),
      FIRESTORE_OP_TIMEOUT_MS,
      'community_opportunities query timed out'
    ),
    withTimeout(
      getDocs(
        query(collection(services.db, 'community_volunteer_activities'), orderBy('createdAt', 'desc'), limit(100))
      ).then(s => s.docs.map(d => d.data() as CommunityVolunteerActivity)),
      FIRESTORE_OP_TIMEOUT_MS,
      'community_volunteer_activities query timed out'
    ),
    withTimeout(
      getDocs(
        query(collection(services.db, 'community_historical_records'), orderBy('createdAt', 'desc'), limit(100))
      ).then(s => s.docs.map(d => d.data() as CommunityHistoricalRecord)),
      FIRESTORE_OP_TIMEOUT_MS,
      'community_historical_records query timed out'
    ),
    withTimeout(
      getDocs(
        query(collection(services.db, 'community_extracurricular_opportunities'), orderBy('createdAt', 'desc'), limit(100))
      ).then(s => s.docs.map(d => d.data() as CommunityExtracurricularOpportunity)),
      FIRESTORE_OP_TIMEOUT_MS,
      'community_extracurricular_opportunities query timed out'
    ),
    fetchSharedActivitiesResilient(),
  ]);

  const queryErrors: AdminQueryError[] = [];
  settled.forEach((res, idx) => {
    if (res.status === 'rejected') {
      const details = extractSubmissionError(res.reason);
      console.error(`[StudyOS] fetchAdminInboxData (${collectionNames[idx]}) failed:`, details);
      queryErrors.push({
        collection: collectionNames[idx],
        errorCode: details.errorCode,
        errorMessage: details.errorMessage,
      });
    }
  });

  return {
    submissions: settled[0].status === 'fulfilled' ? (settled[0].value as CommunitySubmission[]) : [],
    listings: settled[1].status === 'fulfilled' ? (settled[1].value as CommunityPublicListing[]) : [],
    opportunities: settled[2].status === 'fulfilled' ? (settled[2].value as CommunityOpportunity[]) : [],
    volunteerActivities: settled[3].status === 'fulfilled' ? (settled[3].value as CommunityVolunteerActivity[]) : [],
    historicalRecords: settled[4].status === 'fulfilled' ? (settled[4].value as CommunityHistoricalRecord[]) : [],
    extracurricularOpportunities:
      settled[5].status === 'fulfilled' ? (settled[5].value as CommunityExtracurricularOpportunity[]) : [],
    sharedExtracurricularRecords:
      settled[6].status === 'fulfilled' ? (settled[6].value as StudentExtracurricularRecord[]) : [],
    queryErrors,
  };
}

export async function fetchSubmissionPrivateContact(submissionId: string): Promise<PrivateContactDetails | null> {
  const services = getFirebaseServices();
  if (!services) {
    const local = loadLocalCommunityStore();
    return local.previewSubmissions.find(s => s.id === submissionId)?.privateContact ?? null;
  }
  const path = `community_submissions/${submissionId}/private/contact`;
  try {
    const snap = await getDoc(doc(services.db, 'community_submissions', submissionId, 'private', 'contact'));
    return snap.exists() ? (snap.data() as PrivateContactDetails) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateCommunitySubmissionAdmin(
  submissionId: string,
  updates: {
    status: CommunityStatus;
    adminNote?: string;
    matchedSubmissionId?: string;
    matchedSummary?: string;
  }
): Promise<void> {
  const updatedAt = new Date().toISOString();
  const services = getFirebaseServices();

  if (!services) {
    const local = loadLocalCommunityStore();
    const updateArr = (list: CommunitySubmission[]) =>
      list.map(item =>
        item.id === submissionId
          ? {
              ...item,
              status: updates.status,
              adminNote: updates.adminNote ?? item.adminNote,
              matchedSubmissionId: updates.matchedSubmissionId ?? item.matchedSubmissionId,
              matchedSummary: updates.matchedSummary ?? item.matchedSummary,
              updatedAt,
            }
          : item
      );
    saveLocalCommunityStore({
      ...local,
      previewSubmissions: updateArr(local.previewSubmissions),
      mySubmissions: updateArr(local.mySubmissions),
    });
    return;
  }

  const patch: Record<string, unknown> = {
    status: updates.status,
    updatedAt,
  };
  if (updates.adminNote !== undefined) patch.adminNote = updates.adminNote.trim().slice(0, 500);
  if (updates.matchedSubmissionId !== undefined) patch.matchedSubmissionId = updates.matchedSubmissionId;
  if (updates.matchedSummary !== undefined) patch.matchedSummary = updates.matchedSummary.trim().slice(0, 200);

  try {
    await updateDoc(doc(services.db, 'community_submissions', submissionId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `community_submissions/${submissionId}`);
  }
}

export async function matchBookDonorAndRequester(
  donorId: string,
  requesterId: string,
  summaryNote?: string
): Promise<void> {
  const updatedAt = new Date().toISOString();
  const services = getFirebaseServices();

  if (!services) {
    const local = loadLocalCommunityStore();
    const donor = local.previewSubmissions.find(s => s.id === donorId);
    const requester = local.previewSubmissions.find(s => s.id === requesterId);
    const updateList = (arr: CommunitySubmission[]) =>
      arr.map(item => {
        if (item.id === donorId) {
          return {
            ...item,
            status: 'Matched' as const,
            matchedSubmissionId: requesterId,
            matchedSummary: summaryNote || `Matched with request: ${requester?.title ?? requesterId}`,
            updatedAt,
          };
        }
        if (item.id === requesterId) {
          return {
            ...item,
            status: 'Matched' as const,
            matchedSubmissionId: donorId,
            matchedSummary: summaryNote || `Matched with donor offer: ${donor?.title ?? donorId}`,
            updatedAt,
          };
        }
        return item;
      });
    saveLocalCommunityStore({
      ...local,
      previewSubmissions: updateList(local.previewSubmissions),
      mySubmissions: updateList(local.mySubmissions),
    });
    return;
  }

  const batch = writeBatch(services.db);
  batch.update(doc(services.db, 'community_submissions', donorId), {
    status: 'Matched',
    matchedSubmissionId: requesterId,
    matchedSummary: (summaryNote || `Matched with ${requesterId}`).slice(0, 200),
    updatedAt,
  });
  batch.update(doc(services.db, 'community_submissions', requesterId), {
    status: 'Matched',
    matchedSubmissionId: donorId,
    matchedSummary: (summaryNote || `Matched with ${donorId}`).slice(0, 200),
    updatedAt,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `community_submissions/${donorId}`);
  }
}

/**
 * Publishes an anonymized, zero-PII public listing from an approved book donation/request.
 */
export async function publishAnonymizedBookListing(submission: CommunitySubmission): Promise<CommunityPublicListing> {
  if (submission.type !== 'book_donation' && submission.type !== 'book_request') {
    throw new Error('Only book donations or book requests can be publicly listed');
  }
  const nowIso = new Date().toISOString();
  const listing: CommunityPublicListing = {
    id: `pub_${submission.id}`,
    type: submission.type,
    title: submission.title.slice(0, 140),
    subjectOrItem: submission.subjectOrItem,
    classLevelOrCategory: submission.classLevelOrCategory,
    quantityLabel: submission.quantityLabel,
    districtOrArea: submission.districtOrArea,
    status: submission.status === 'Matched' || submission.status === 'Fulfilled' || submission.status === 'In Progress'
      ? submission.status
      : 'Approved',
    sourceSubmissionId: submission.id,
    published: true,
    createdAt: submission.createdAt,
    updatedAt: nowIso,
  };

  const services = getFirebaseServices();
  if (!services) {
    const local = loadLocalCommunityStore();
    const filtered = local.previewPublicListings.filter(l => l.id !== listing.id);
    saveLocalCommunityStore({
      ...local,
      previewPublicListings: [listing, ...filtered],
    });
    return listing;
  }

  try {
    await setDoc(doc(services.db, 'community_public_listings', listing.id), listing);
    return listing;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `community_public_listings/${listing.id}`);
  }
}

export async function upsertOpportunityAdmin(
  input: Omit<CommunityOpportunity, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: string }
): Promise<CommunityOpportunity> {
  const nowIso = new Date().toISOString();
  const id = input.id || createSafeId('opp');
  const safeApplyUrl = sanitizeHttpUrl(input.applyUrl);
  const record: CommunityOpportunity = {
    id,
    title: input.title.trim().slice(0, 160),
    titleBn: input.titleBn?.trim().slice(0, 160) || undefined,
    category: input.category as OpportunityCategory,
    organization: input.organization.trim().slice(0, 120),
    deadline: input.deadline?.trim().slice(0, 60) || undefined,
    eligibility: input.eligibility?.trim().slice(0, 200) || undefined,
    summary: input.summary.trim().slice(0, 1000),
    summaryBn: input.summaryBn?.trim().slice(0, 1000) || undefined,
    applyUrl: safeApplyUrl,
    status: input.status,
    published: input.published,
    createdAt: input.createdAt || nowIso,
    updatedAt: nowIso,
  };

  const services = getFirebaseServices();
  if (!services) {
    const local = loadLocalCommunityStore();
    const rest = local.previewOpportunities.filter(o => o.id !== id);
    saveLocalCommunityStore({ ...local, previewOpportunities: [record, ...rest] });
    return record;
  }

  try {
    await setDoc(doc(services.db, 'community_opportunities', id), JSON.parse(JSON.stringify(record)));
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `community_opportunities/${id}`);
  }
}

export async function upsertVolunteerActivityAdmin(
  input: Omit<CommunityVolunteerActivity, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: string }
): Promise<CommunityVolunteerActivity> {
  const nowIso = new Date().toISOString();
  const id = input.id || createSafeId('vol');
  const record: CommunityVolunteerActivity = {
    id,
    title: input.title.trim().slice(0, 160),
    titleBn: input.titleBn?.trim().slice(0, 160) || undefined,
    description: input.description.trim().slice(0, 1200),
    descriptionBn: input.descriptionBn?.trim().slice(0, 1200) || undefined,
    area: input.area?.trim().slice(0, 100) || undefined,
    scheduleText: input.scheduleText?.trim().slice(0, 100) || undefined,
    neededVolunteersText: input.neededVolunteersText?.trim().slice(0, 80) || undefined,
    status: input.status,
    published: input.published,
    createdAt: input.createdAt || nowIso,
    updatedAt: nowIso,
  };

  const services = getFirebaseServices();
  if (!services) {
    const local = loadLocalCommunityStore();
    const rest = local.previewVolunteerActivities.filter(v => v.id !== id);
    saveLocalCommunityStore({ ...local, previewVolunteerActivities: [record, ...rest] });
    return record;
  }

  try {
    await setDoc(doc(services.db, 'community_volunteer_activities', id), JSON.parse(JSON.stringify(record)));
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `community_volunteer_activities/${id}`);
  }
}

export async function upsertHistoricalRecordAdmin(
  input: {
    id?: string;
    createdAt?: string;
    title: string;
    category: HistoricalRecordCategory;
    description: string;
    activityDate?: string;
    quantityText?: string;
    beneficiariesText?: string;
    locationText?: string;
    evidenceNote?: string;
    verificationStatus?: 'unverified' | 'reviewed_verified';
    status: CommunityStatus;
    published: boolean;
    reviewedAt?: string;
    reviewedByUid?: string;
  },
  reviewerUid?: string | null
): Promise<CommunityHistoricalRecord> {
  const nowIso = new Date().toISOString();
  const id = input.id || createSafeId('hist');
  const verificationStatus = input.verificationStatus ?? 'unverified';

  const record: CommunityHistoricalRecord = {
    id,
    title: input.title.trim().slice(0, 160),
    category: input.category,
    description: input.description.trim().slice(0, 1500),
    activityDate: input.activityDate?.trim().slice(0, 40) || undefined,
    quantityText: input.quantityText?.trim().slice(0, 80) || undefined,
    beneficiariesText: input.beneficiariesText?.trim().slice(0, 100) || undefined,
    locationText: input.locationText?.trim().slice(0, 100) || undefined,
    evidenceNote: input.evidenceNote?.trim().slice(0, 400) || undefined,
    verificationStatus,
    status: input.status,
    published: input.published,
    createdAt: input.createdAt || nowIso,
    updatedAt: nowIso,
    reviewedAt: verificationStatus === 'reviewed_verified' ? (input.reviewedAt || nowIso) : undefined,
    reviewedByUid: verificationStatus === 'reviewed_verified' ? (input.reviewedByUid || reviewerUid || undefined) : undefined,
  };

  const services = getFirebaseServices();
  if (!services) {
    const local = loadLocalCommunityStore();
    const rest = local.previewHistoricalRecords.filter(r => r.id !== id);
    saveLocalCommunityStore({ ...local, previewHistoricalRecords: [record, ...rest] });
    return record;
  }

  try {
    await setDoc(doc(services.db, 'community_historical_records', id), JSON.parse(JSON.stringify(record)));
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `community_historical_records/${id}`);
  }
}

export async function upsertExtracurricularOpportunityAdmin(input: {
  id?: string;
  createdAt?: string;
  title: string;
  titleBn?: string;
  opportunityType: ExtracurricularOpportunityType;
  category: ExtracurricularCategory;
  organizer: string;
  eventDate?: string;
  deadline?: string;
  eligibility?: string;
  format: ExtracurricularFormat;
  location?: string;
  registrationDetails?: string;
  registrationUrl?: string;
  summary: string;
  summaryBn?: string;
  status: 'Approved' | 'In Progress' | 'Fulfilled' | 'Cancelled';
  published: boolean;
}): Promise<CommunityExtracurricularOpportunity> {
  const nowIso = new Date().toISOString();
  const id = input.id || createSafeId('extra');
  const safeRegUrl = sanitizeHttpUrl(input.registrationUrl);
  const record: CommunityExtracurricularOpportunity = {
    id,
    title: input.title.trim().slice(0, 160),
    titleBn: input.titleBn?.trim().slice(0, 160) || undefined,
    opportunityType: input.opportunityType,
    category: input.category,
    organizer: input.organizer.trim().slice(0, 120),
    eventDate: input.eventDate?.trim().slice(0, 40) || undefined,
    deadline: input.deadline?.trim().slice(0, 60) || undefined,
    eligibility: input.eligibility?.trim().slice(0, 200) || undefined,
    format: input.format,
    location: input.location?.trim().slice(0, 120) || undefined,
    registrationDetails: input.registrationDetails?.trim().slice(0, 400) || undefined,
    registrationUrl: safeRegUrl,
    summary: input.summary.trim().slice(0, 1200),
    summaryBn: input.summaryBn?.trim().slice(0, 1200) || undefined,
    status: input.status,
    published: input.published,
    createdAt: input.createdAt || nowIso,
    updatedAt: nowIso,
  };

  const services = getFirebaseServices();
  if (!services) {
    const local = loadLocalCommunityStore();
    const current = local.previewExtracurricularOpportunities ?? [];
    const rest = current.filter(item => item.id !== id);
    saveLocalCommunityStore({ ...local, previewExtracurricularOpportunities: [record, ...rest] });
    return record;
  }

  try {
    await setDoc(
      doc(services.db, 'community_extracurricular_opportunities', id),
      JSON.parse(JSON.stringify(record))
    );
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `community_extracurricular_opportunities/${id}`);
  }
}

export async function deleteExtracurricularOpportunityAdmin(itemId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) {
    const local = loadLocalCommunityStore();
    saveLocalCommunityStore({
      ...local,
      previewExtracurricularOpportunities: (local.previewExtracurricularOpportunities ?? []).filter(
        item => item.id !== itemId
      ),
    });
    return;
  }

  try {
    await deleteDoc(doc(services.db, 'community_extracurricular_opportunities', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `community_extracurricular_opportunities/${itemId}`);
  }
}

export interface StudentExtracurricularInput {
  id?: string;
  createdAt?: string;
  title: string;
  opportunityType: ExtracurricularOpportunityType;
  category: ExtracurricularCategory;
  organizer?: string;
  activityDate?: string;
  format: ExtracurricularFormat;
  location?: string;
  roleOrPosition?: string;
  awardOrAchievement?: string;
  description: string;
  evidenceUrl?: string;
  evidenceFileName?: string;
  evidenceMimeType?: string;
  evidenceDataUrl?: string;
  shareConsent?: boolean;
  publicDisplayName?: string;
  submitterName?: string;
  submitterEmail?: string;
}

export async function saveStudentExtracurricularRecord(
  input: StudentExtracurricularInput,
  currentUid?: string | null,
  isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true
): Promise<{
  ok: boolean;
  errorCode?: 'missing_title' | 'missing_desc' | 'invalid_url' | 'invalid_type' | 'file_too_large' | 'invalid_data';
  record?: StudentExtracurricularRecord;
  syncState: 'synced' | 'queued_offline' | 'failed_retry' | 'local_only';
  emailNotificationState?: 'sent' | 'failed' | 'not_applicable';
  emailNotificationError?: string;
}> {
  if (input.title.trim().length < 2) {
    return { ok: false, errorCode: 'missing_title', syncState: 'local_only' };
  }
  if (input.description.trim().length < 5) {
    return { ok: false, errorCode: 'missing_desc', syncState: 'local_only' };
  }

  let safeEvidenceUrl: string | undefined;
  if (input.evidenceUrl && input.evidenceUrl.trim().length > 0) {
    safeEvidenceUrl = sanitizeHttpUrl(input.evidenceUrl);
    if (!safeEvidenceUrl) {
      return { ok: false, errorCode: 'invalid_url', syncState: 'local_only' };
    }
  }

  let cleanFileName: string | undefined;
  let cleanMimeType: string | undefined;
  let cleanDataUrl: string | undefined;
  if (input.evidenceDataUrl && input.evidenceDataUrl.trim().length > 0) {
    const fileCheck = validateEvidenceFilePayload({
      fileName: input.evidenceFileName || 'certificate',
      mimeType: input.evidenceMimeType || '',
      dataUrl: input.evidenceDataUrl,
    });
    if (!fileCheck.valid) {
      return { ok: false, errorCode: fileCheck.errorCode, syncState: 'local_only' };
    }
    cleanFileName = fileCheck.fileName;
    cleanMimeType = fileCheck.mimeType;
    cleanDataUrl = fileCheck.dataUrl;
  }

  const nowIso = new Date().toISOString();
  const id = input.id || createSafeId('act');
  const shareConsent = Boolean(input.shareConsent);
  const shareStatus: ExtracurricularShareStatus = shareConsent ? 'pending_review' : 'private';

  const baseRecord: StudentExtracurricularRecord = {
    id,
    title: input.title.trim().slice(0, 160),
    opportunityType: input.opportunityType,
    category: input.category,
    organizer: input.organizer?.trim().slice(0, 120) || undefined,
    activityDate: input.activityDate?.trim().slice(0, 40) || undefined,
    format: input.format,
    location: input.location?.trim().slice(0, 120) || undefined,
    roleOrPosition: input.roleOrPosition?.trim().slice(0, 120) || undefined,
    awardOrAchievement: input.awardOrAchievement?.trim().slice(0, 160) || undefined,
    description: input.description.trim().slice(0, 1500),
    evidenceUrl: safeEvidenceUrl,
    evidenceFileName: cleanFileName,
    evidenceMimeType: cleanMimeType,
    evidenceDataUrl: cleanDataUrl,
    shareConsent,
    shareStatus,
    publicDisplayName: shareConsent ? input.publicDisplayName?.trim().slice(0, 60) || undefined : undefined,
    submittedByUid: currentUid || undefined,
    createdAt: input.createdAt || nowIso,
    updatedAt: nowIso,
  };

  let syncState: StudentExtracurricularRecord['syncState'] = 'local_only';
  const services = getFirebaseServices();

  if (!services) {
    syncState = 'local_only';
  } else if (!currentUid && !shareConsent) {
    // Private student records stay strictly on-device when guest is not signed in
    syncState = 'local_only';
  } else if (!isOnline) {
    syncState = 'queued_offline';
  } else {
    try {
      const firestorePayload: Record<string, unknown> = { ...baseRecord };
      delete firestorePayload.syncState;
      delete firestorePayload.emailNotificationState;
      delete firestorePayload.emailNotificationError;
      await setDoc(
        doc(services.db, 'community_student_activities', id),
        JSON.parse(JSON.stringify(firestorePayload))
      );
      syncState = 'synced';
    } catch {
      syncState = 'failed_retry';
    }
  }

  let emailNotificationState: StudentExtracurricularRecord['emailNotificationState'] = shareConsent
    ? undefined
    : 'not_applicable';
  let emailNotificationError: string | undefined;

  if (shareConsent && isOnline) {
    const emailRes = await sendFormEmailNotification({
      submissionId: id,
      type: 'extracurricular_share',
      title: baseRecord.title,
      description: baseRecord.description,
      classLevelOrCategory: `${baseRecord.opportunityType} / ${baseRecord.category}`,
      districtOrArea: baseRecord.location,
      contactName: baseRecord.publicDisplayName || input.submitterName || 'Student',
      email: input.submitterEmail,
      preferredContactMethod: input.submitterEmail ? 'email' : 'other',
      submitterType: currentUid ? 'authenticated' : 'guest',
      createdAt: baseRecord.createdAt,
      organizer: baseRecord.organizer,
      activityDate: baseRecord.activityDate,
      format: baseRecord.format,
      roleOrPosition: baseRecord.roleOrPosition,
      awardOrAchievement: baseRecord.awardOrAchievement,
      evidenceUrl: baseRecord.evidenceUrl,
      sourceForm: 'Community Extracurricular Showcase',
    });
    if (emailRes.ok) {
      emailNotificationState = 'sent';
    } else {
      emailNotificationState = 'failed';
      emailNotificationError = [emailRes.errorCode, emailRes.errorMessage].filter(Boolean).join(': ');
    }
  }

  const savedRecord: StudentExtracurricularRecord = {
    ...baseRecord,
    syncState,
    ...(emailNotificationState ? { emailNotificationState } : {}),
    ...(emailNotificationError ? { emailNotificationError } : {}),
  };

  const local = loadLocalCommunityStore();
  const currentMine = (local.myExtracurricularRecords ?? []).filter(r => r.id !== id);
  const currentPreviewShared = (local.previewSharedExtracurricularRecords ?? []).filter(r => r.id !== id);

  const nextPreviewShared =
    !isFirebaseConfigured() && savedRecord.shareConsent
      ? [savedRecord, ...currentPreviewShared].slice(0, 100)
      : currentPreviewShared;

  saveLocalCommunityStore({
    ...local,
    myExtracurricularRecords: [savedRecord, ...currentMine].slice(0, 100),
    previewSharedExtracurricularRecords: nextPreviewShared,
  });

  return {
    ok: true,
    record: savedRecord,
    syncState,
    emailNotificationState,
    emailNotificationError,
  };
}

export async function deleteStudentExtracurricularRecord(
  recordId: string,
  currentUid?: string | null,
  isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true
): Promise<void> {
  const local = loadLocalCommunityStore();
  saveLocalCommunityStore({
    ...local,
    myExtracurricularRecords: (local.myExtracurricularRecords ?? []).filter(r => r.id !== recordId),
    previewSharedExtracurricularRecords: (local.previewSharedExtracurricularRecords ?? []).filter(
      r => r.id !== recordId
    ),
  });

  const services = getFirebaseServices();
  if (services && currentUid && isOnline) {
    try {
      await deleteDoc(doc(services.db, 'community_student_activities', recordId));
    } catch {
      // Ignore if record existed only on device
    }
  }
}

export async function retryQueuedExtracurricularRecord(
  recordId: string,
  submitterInfo?: { submitterName?: string; submitterEmail?: string }
): Promise<{
  ok: boolean;
  syncState: StudentExtracurricularRecord['syncState'];
  emailNotificationState?: 'sent' | 'failed' | 'not_applicable';
  emailNotificationError?: string;
}> {
  const services = getFirebaseServices();
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, syncState: 'queued_offline' };
  }

  const local = loadLocalCommunityStore();
  const target = (local.myExtracurricularRecords ?? []).find(r => r.id === recordId);
  if (!target) {
    return { ok: false, syncState: 'failed_retry' };
  }

  let nextSyncState: StudentExtracurricularRecord['syncState'] = target.syncState ?? 'local_only';
  if (!services) {
    nextSyncState = 'local_only';
  } else if (target.syncState !== 'synced') {
    try {
      const payload: Record<string, unknown> = { ...target };
      delete payload.syncState;
      delete payload.emailNotificationState;
      delete payload.emailNotificationError;
      await setDoc(doc(services.db, 'community_student_activities', recordId), JSON.parse(JSON.stringify(payload)));
      nextSyncState = 'synced';
    } catch {
      nextSyncState = 'failed_retry';
    }
  }

  let nextEmailState: StudentExtracurricularRecord['emailNotificationState'] = target.shareConsent
    ? target.emailNotificationState === 'sent'
      ? 'sent'
      : undefined
    : 'not_applicable';
  let nextEmailError: string | undefined;

  if (target.shareConsent && target.emailNotificationState !== 'sent') {
    const emailRes = await sendFormEmailNotification({
      submissionId: target.id,
      type: 'extracurricular_share',
      title: target.title,
      description: target.description,
      classLevelOrCategory: `${target.opportunityType} / ${target.category}`,
      districtOrArea: target.location,
      contactName: target.publicDisplayName || submitterInfo?.submitterName || 'Student',
      email: submitterInfo?.submitterEmail,
      preferredContactMethod: submitterInfo?.submitterEmail ? 'email' : 'other',
      submitterType: target.submittedByUid ? 'authenticated' : 'guest',
      createdAt: target.createdAt,
      organizer: target.organizer,
      activityDate: target.activityDate,
      format: target.format,
      roleOrPosition: target.roleOrPosition,
      awardOrAchievement: target.awardOrAchievement,
      evidenceUrl: target.evidenceUrl,
      sourceForm: 'Community Extracurricular Showcase',
    });
    if (emailRes.ok) {
      nextEmailState = 'sent';
    } else {
      nextEmailState = 'failed';
      nextEmailError = [emailRes.errorCode, emailRes.errorMessage].filter(Boolean).join(': ');
    }
  }

  saveLocalCommunityStore({
    ...local,
    myExtracurricularRecords: (local.myExtracurricularRecords ?? []).map(r => {
      if (r.id !== recordId) return r;
      const { emailNotificationError: _ee, ...rest } = r;
      return {
        ...rest,
        syncState: nextSyncState,
        ...(nextEmailState ? { emailNotificationState: nextEmailState } : {}),
        ...(nextEmailError ? { emailNotificationError: nextEmailError } : {}),
      };
    }),
  });

  const ok = nextSyncState !== 'failed_retry' && nextEmailState !== 'failed';
  return {
    ok,
    syncState: nextSyncState,
    emailNotificationState: nextEmailState,
    emailNotificationError: nextEmailError,
  };
}

export async function updateStudentActivityShareStatusAdmin(
  recordId: string,
  shareStatus: 'approved' | 'rejected'
): Promise<void> {
  const updatedAt = new Date().toISOString();
  const services = getFirebaseServices();

  if (!services) {
    const local = loadLocalCommunityStore();
    const updateArr = (list: StudentExtracurricularRecord[]) =>
      list.map(item =>
        item.id === recordId && item.shareConsent
          ? { ...item, shareStatus, updatedAt }
          : item
      );
    saveLocalCommunityStore({
      ...local,
      previewSharedExtracurricularRecords: updateArr(local.previewSharedExtracurricularRecords ?? []),
      myExtracurricularRecords: updateArr(local.myExtracurricularRecords ?? []),
    });
    return;
  }

  try {
    await updateDoc(doc(services.db, 'community_student_activities', recordId), {
      shareStatus,
      updatedAt,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `community_student_activities/${recordId}`);
  }
}

export async function fetchStudentProfile(uid: string): Promise<StudentProfileDoc | null> {
  const services = getFirebaseServices();
  if (!services) return null;
  try {
    const snap = await getDoc(doc(services.db, 'users', uid));
    return snap.exists() ? (snap.data() as StudentProfileDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    return null;
  }
}

export async function saveStudentProfile(profile: StudentProfileDoc): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('FIREBASE_NOT_CONFIGURED');
  const path = `users/${profile.uid}`;
  try {
    await setDoc(doc(services.db, 'users', profile.uid), JSON.parse(JSON.stringify(profile)));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
