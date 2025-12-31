
// Lightweight IndexedDB Wrapper for Offline Performance
// Moves data I/O off the main thread to prevent UI freezing

const DB_NAME = 'MasterG_Offline_DB';
const DB_VERSION = 4; // Incremented to remove Auth Stores

const STORES = {
  SYLLABUS: 'syllabus_progress',
  CHATS: 'chat_history',
  NOTES: 'topic_notes',
  RESULTS: 'exam_results',
  MATERIALS: 'user_materials'
};

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORES.SYLLABUS)) db.createObjectStore(STORES.SYLLABUS);
      if (!db.objectStoreNames.contains(STORES.CHATS)) db.createObjectStore(STORES.CHATS);
      if (!db.objectStoreNames.contains(STORES.NOTES)) db.createObjectStore(STORES.NOTES);
      if (!db.objectStoreNames.contains(STORES.RESULTS)) db.createObjectStore(STORES.RESULTS);
      if (!db.objectStoreNames.contains(STORES.MATERIALS)) db.createObjectStore(STORES.MATERIALS);
      
      // Clean up deprecated Auth Stores if they exist
      if (db.objectStoreNames.contains('auth_users')) db.deleteObjectStore('auth_users');
      if (db.objectStoreNames.contains('auth_session')) db.deleteObjectStore('auth_session');
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const dbGet = async <T>(storeName: string, key: string): Promise<T | null> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn("DB Read Error", e);
    return null;
  }
};

export const dbSet = async (storeName: string, key: string, value: any): Promise<void> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      
      // Check if store uses in-line keys (keyPath) or out-of-line keys
      let request;
      if (store.keyPath) {
        // In-line key: Key is part of the value object
        request = store.put(value);
      } else {
        // Out-of-line key: Key must be provided separately
        request = store.put(value, key);
      }

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error("DB Write Error", e);
  }
};

export const dbDelete = async (storeName: string, key: string): Promise<void> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error("DB Delete Error", e);
  }
};

export const dbGetAll = async <T>(storeName: string): Promise<T[]> => {
    try {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error);
        });
    } catch (e) {
        return [];
    }
}

export const STORES_ENUM = STORES;
