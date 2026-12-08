import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { doc, Firestore, getDocFromServer, getFirestore, initializeFirestore } from 'firebase/firestore';
import firebaseAppletConfig from '../../firebase-applet-config.json';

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
  code?: string | null;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

const metaEnv = (typeof import.meta !== 'undefined' ? (import.meta as { env?: Record<string, string | undefined> }).env : undefined) ?? {};

const appletCfg = (firebaseAppletConfig ?? {}) as {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  firestoreDatabaseId?: string;
};

const viteProjectId = metaEnv.VITE_FIREBASE_PROJECT_ID?.trim() || '';
const appletProjectId = appletCfg.projectId?.trim() || '';
const usingExternalProjectEnv = Boolean(viteProjectId && viteProjectId !== appletProjectId);

const envConfig = {
  apiKey: (metaEnv.VITE_FIREBASE_API_KEY?.trim() || (usingExternalProjectEnv ? '' : appletCfg.apiKey?.trim()) || ''),
  authDomain: (metaEnv.VITE_FIREBASE_AUTH_DOMAIN?.trim() || (usingExternalProjectEnv ? '' : appletCfg.authDomain?.trim()) || ''),
  projectId: (viteProjectId || appletProjectId || ''),
  storageBucket: (metaEnv.VITE_FIREBASE_STORAGE_BUCKET?.trim() || (usingExternalProjectEnv ? '' : appletCfg.storageBucket?.trim()) || ''),
  messagingSenderId: (metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || (usingExternalProjectEnv ? '' : appletCfg.messagingSenderId?.trim()) || ''),
  appId: (metaEnv.VITE_FIREBASE_APP_ID?.trim() || (usingExternalProjectEnv ? '' : appletCfg.appId?.trim()) || ''),
  databaseId: (metaEnv.VITE_FIREBASE_DATABASE_ID?.trim() || (usingExternalProjectEnv ? '' : appletCfg.firestoreDatabaseId?.trim()) || ''),
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    envConfig.apiKey &&
      envConfig.authDomain &&
      envConfig.projectId &&
      envConfig.projectId !== 'remixed-project-id' &&
      envConfig.appId
  );
}

export function getFirebaseConfigValues(): {
  apiKey: string;
  projectId: string;
  databaseId: string;
} {
  return {
    apiKey: envConfig.apiKey,
    projectId: envConfig.projectId,
    databaseId: envConfig.databaseId,
  };
}

let cachedServices: FirebaseServices | null = null;

export function getFirebaseServices(): FirebaseServices | null {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (cachedServices) {
    return cachedServices;
  }

  const firebaseConfig = {
    apiKey: envConfig.apiKey,
    authDomain: envConfig.authDomain,
    projectId: envConfig.projectId,
    ...(envConfig.storageBucket ? { storageBucket: envConfig.storageBucket } : {}),
    ...(envConfig.messagingSenderId ? { messagingSenderId: envConfig.messagingSenderId } : {}),
    appId: envConfig.appId,
  };

  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  let db: Firestore;
  try {
    db = initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        experimentalLongPollingOptions: { timeoutSeconds: 10 },
      },
      envConfig.databaseId || undefined
    );
  } catch {
    db = envConfig.databaseId ? getFirestore(app, envConfig.databaseId) : getFirestore(app);
  }

  cachedServices = { app, auth, db };
  return cachedServices;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const auth = cachedServices?.auth;
  const currentUser = auth?.currentUser;
  const rawCode = (error as { code?: unknown } | null)?.code;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    code: typeof rawCode === 'string' ? rawCode : null,
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<{ connected: boolean; error?: string }> {
  const services = getFirebaseServices();
  if (!services) {
    return { connected: false, error: 'FIREBASE_NOT_CONFIGURED' };
  }
  try {
    await getDocFromServer(doc(services.db, 'test', 'connection'));
    return { connected: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { connected: false, error: msg };
  }
}
