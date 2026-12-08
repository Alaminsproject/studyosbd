import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  getFirebaseServices,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '@/lib/firebase';
import { createSafeId } from '@/lib/communityBackend';
import { STUDENT_GRADES } from '@/constants';
import {
  AdminStudyTask,
  RecommendedWeekDay,
  StudyTaskPriority,
} from '@/types';

export const STUDY_TASKS_CACHE_KEY = 'studyos_admin_tasks_cache_v1';
export const STUDY_TASKS_PREVIEW_KEY = 'studyos_admin_tasks_preview_v1';

const VALID_WEEK_DAYS: RecommendedWeekDay[] = ['any', 'sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'];
const VALID_PRIORITIES: StudyTaskPriority[] = ['high', 'medium', 'low'];

export function sanitizeStudyTask(raw: AdminStudyTask): AdminStudyTask {
  const safeClass = STUDENT_GRADES.includes(raw.classLevel) ? raw.classLevel : 'Other';
  const safeDay: RecommendedWeekDay = VALID_WEEK_DAYS.includes(raw.recommendedDay) ? raw.recommendedDay : 'any';
  const safePriority: StudyTaskPriority | undefined =
    raw.priority && VALID_PRIORITIES.includes(raw.priority) ? raw.priority : undefined;
  const safeDate =
    raw.recommendedDate && /^\d{4}-\d{2}-\d{2}$/.test(raw.recommendedDate.trim())
      ? raw.recommendedDate.trim()
      : undefined;
  const safeSteps = Array.isArray(raw.steps)
    ? raw.steps
        .map(s => String(s).trim().slice(0, 240))
        .filter(s => s.length > 0)
        .slice(0, 10)
    : undefined;
  const estimatedMinutes = Math.min(360, Math.max(5, Math.round(Number(raw.estimatedMinutes) || 30)));

  const clean: AdminStudyTask = {
    id: raw.id,
    classLevel: safeClass,
    subject: raw.subject.trim().slice(0, 100),
    topic: raw.topic.trim().slice(0, 160),
    title: raw.title.trim().slice(0, 160),
    instructions: raw.instructions.trim().slice(0, 1000),
    recommendedDay: safeDay,
    estimatedMinutes,
    published: Boolean(raw.published),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };

  if (raw.targetAmount?.trim()) clean.targetAmount = raw.targetAmount.trim().slice(0, 160);
  if (safeDate) clean.recommendedDate = safeDate;
  if (safePriority) clean.priority = safePriority;
  if (safeSteps && safeSteps.length > 0) clean.steps = safeSteps;
  if (raw.createdByUid?.trim()) clean.createdByUid = raw.createdByUid.trim().slice(0, 128);

  return clean;
}

function readLocalTaskList(storageKey: string): AdminStudyTask[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is AdminStudyTask => Boolean(item && typeof item === 'object' && item.id));
  } catch {
    return [];
  }
}

function writeLocalTaskList(storageKey: string, items: AdminStudyTask[]): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Ignore storage quota or restricted context errors
  }
}

export function sortStudyTasks(list: AdminStudyTask[]): AdminStudyTask[] {
  const priorityOrder: Record<StudyTaskPriority, number> = { high: 0, medium: 1, low: 2 };
  return [...list].sort((a, b) => {
    const pa = a.priority ? priorityOrder[a.priority] : 1;
    const pb = b.priority ? priorityOrder[b.priority] : 1;
    if (pa !== pb) return pa - pb;
    if (a.recommendedDate && b.recommendedDate && a.recommendedDate !== b.recommendedDate) {
      return a.recommendedDate.localeCompare(b.recommendedDate);
    }
    return (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt);
  });
}

export interface PublishedTasksFetchResult {
  tasks: AdminStudyTask[];
  source: 'firebase' | 'offline_cache' | 'local_preview';
}

/**
 * Fetches published study tasks for students.
 * - Strictly returns ONLY tasks where `published === true`.
 * - Filters to `classLevel` when provided.
 * - Preserves offline-first behavior using cached published tasks when offline.
 * - Never fabricates tasks or mixes local preview sandbox with live Firebase.
 */
export async function fetchPublishedStudyTasks(classLevel?: string): Promise<PublishedTasksFetchResult> {
  const filterByClassAndPublished = (list: AdminStudyTask[]) =>
    sortStudyTasks(
      list.filter(t => t.published === true && (!classLevel || t.classLevel === classLevel))
    );

  const services = getFirebaseServices();
  if (!services || !isFirebaseConfigured()) {
    const previewList = readLocalTaskList(STUDY_TASKS_PREVIEW_KEY);
    return {
      tasks: filterByClassAndPublished(previewList),
      source: 'local_preview',
    };
  }

  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  if (!isOnline) {
    const cached = readLocalTaskList(STUDY_TASKS_CACHE_KEY);
    return {
      tasks: filterByClassAndPublished(cached),
      source: 'offline_cache',
    };
  }

  try {
    const snap = await getDocs(
      query(collection(services.db, 'study_tasks'), where('published', '==', true), limit(150))
    );
    const allPublished = snap.docs
      .map(d => d.data() as AdminStudyTask)
      .filter(t => t.published === true);
    writeLocalTaskList(STUDY_TASKS_CACHE_KEY, allPublished);
    return {
      tasks: filterByClassAndPublished(allPublished),
      source: 'firebase',
    };
  } catch {
    const cached = readLocalTaskList(STUDY_TASKS_CACHE_KEY);
    return {
      tasks: filterByClassAndPublished(cached),
      source: 'offline_cache',
    };
  }
}

export async function fetchAllStudyTasksAdmin(): Promise<AdminStudyTask[]> {
  const services = getFirebaseServices();
  if (!services || !isFirebaseConfigured()) {
    return sortStudyTasks(readLocalTaskList(STUDY_TASKS_PREVIEW_KEY));
  }

  try {
    const snap = await getDocs(query(collection(services.db, 'study_tasks'), limit(200)));
    return sortStudyTasks(snap.docs.map(d => d.data() as AdminStudyTask));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'study_tasks');
  }
}

export interface UpsertStudyTaskInput {
  id?: string;
  createdAt?: string;
  createdByUid?: string;
  classLevel: string;
  subject: string;
  topic: string;
  title: string;
  instructions: string;
  targetAmount?: string;
  recommendedDay: RecommendedWeekDay;
  recommendedDate?: string;
  estimatedMinutes: number;
  priority?: StudyTaskPriority;
  steps?: string[];
  published: boolean;
}

export async function upsertStudyTaskAdmin(
  input: UpsertStudyTaskInput,
  currentUid?: string | null
): Promise<AdminStudyTask> {
  const nowIso = new Date().toISOString();
  const id = input.id || createSafeId('task');
  const record = sanitizeStudyTask({
    id,
    classLevel: input.classLevel,
    subject: input.subject,
    topic: input.topic,
    title: input.title,
    instructions: input.instructions,
    targetAmount: input.targetAmount,
    recommendedDay: input.recommendedDay,
    recommendedDate: input.recommendedDate,
    estimatedMinutes: input.estimatedMinutes,
    priority: input.priority,
    steps: input.steps,
    published: input.published,
    createdAt: input.createdAt || nowIso,
    updatedAt: nowIso,
    createdByUid: input.createdByUid || currentUid || undefined,
  });

  if (record.subject.length < 2 || record.topic.length < 2 || record.title.length < 2 || record.instructions.length < 2) {
    throw new Error('INVALID_STUDY_TASK_FIELDS');
  }

  const services = getFirebaseServices();
  if (!services || !isFirebaseConfigured()) {
    const current = readLocalTaskList(STUDY_TASKS_PREVIEW_KEY);
    const next = sortStudyTasks([record, ...current.filter(t => t.id !== id)]);
    writeLocalTaskList(STUDY_TASKS_PREVIEW_KEY, next);
    return record;
  }

  try {
    await setDoc(doc(services.db, 'study_tasks', id), record);
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `study_tasks/${id}`);
  }
}

export async function togglePublishStudyTaskAdmin(task: AdminStudyTask): Promise<AdminStudyTask> {
  const updatedAt = new Date().toISOString();
  const nextPublished = !task.published;
  const services = getFirebaseServices();

  if (!services || !isFirebaseConfigured()) {
    const current = readLocalTaskList(STUDY_TASKS_PREVIEW_KEY);
    const updated = { ...task, published: nextPublished, updatedAt };
    writeLocalTaskList(
      STUDY_TASKS_PREVIEW_KEY,
      sortStudyTasks(current.map(t => (t.id === task.id ? updated : t)))
    );
    return updated;
  }

  try {
    await updateDoc(doc(services.db, 'study_tasks', task.id), {
      published: nextPublished,
      updatedAt,
    });
    return { ...task, published: nextPublished, updatedAt };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `study_tasks/${task.id}`);
  }
}

export async function deleteStudyTaskAdmin(taskId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services || !isFirebaseConfigured()) {
    const current = readLocalTaskList(STUDY_TASKS_PREVIEW_KEY);
    writeLocalTaskList(
      STUDY_TASKS_PREVIEW_KEY,
      current.filter(t => t.id !== taskId)
    );
    return;
  }

  try {
    await deleteDoc(doc(services.db, 'study_tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `study_tasks/${taskId}`);
  }
}
