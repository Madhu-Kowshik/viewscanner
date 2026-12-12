// IndexedDB storage utility for OmniPDF session recovery and autosave.
const DB_NAME = 'omnipdf_workspace_db';
const DB_VERSION = 1;
const STORE_NAME = 'active_session';

interface SavedSession {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  data: ArrayBuffer;
  timestamp: number;
  operationName?: string;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser context.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      // Close old connections before a future schema upgrade.
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error || new Error('Unable to open session storage.'));
    request.onblocked = () => reject(new Error('Session storage upgrade is blocked by another tab.'));
  });
}

function waitForTransaction(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed.'));
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction was aborted.'));
  });
}

export async function saveSessionDocument(
  name: string,
  size: number,
  pageCount: number,
  data: ArrayBuffer,
  operationName = 'Last Saved'
): Promise<void> {
  let db: IDBDatabase | undefined;
  try {
    db = await openDatabase();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const session: SavedSession = {
      id: 'current_active_doc',
      name,
      size,
      pageCount,
      data,
      timestamp: Date.now(),
      operationName,
    };
    tx.objectStore(STORE_NAME).put(session);
    await waitForTransaction(tx);
  } catch (err) {
    console.warn('Failed saving session to IndexedDB:', err);
  } finally {
    db?.close();
  }
}

export async function getSavedSessionDocument(): Promise<SavedSession | null> {
  let db: IDBDatabase | undefined;
  try {
    db = await openDatabase();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).get('current_active_doc') as IDBRequest<SavedSession | undefined>;

    const result = await new Promise<SavedSession | undefined>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Unable to read saved session.'));
      tx.onabort = () => reject(tx.error || new Error('Session read transaction was aborted.'));
    });

    if (result && Date.now() - result.timestamp < 48 * 60 * 60 * 1000) {
      return result;
    }
    return null;
  } catch (err) {
    console.warn('Failed retrieving session from IndexedDB:', err);
    return null;
  } finally {
    db?.close();
  }
}

export async function clearSavedSessionDocument(): Promise<void> {
  let db: IDBDatabase | undefined;
  try {
    db = await openDatabase();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete('current_active_doc');
    await waitForTransaction(tx);
  } catch (err) {
    console.warn('Failed clearing session from IndexedDB:', err);
  } finally {
    db?.close();
  }
}
