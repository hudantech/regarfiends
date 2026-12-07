// Berkas foto/video konten milik pengguna, disimpan di IndexedDB (terlalu besar untuk localStorage).
// Tanpa IndexedDB (mis. lingkungan test), disimpan di memori selama sesi.

const DB_NAME = "regarfriends-media";
const STORE = "media";
const memory = new Map<string, Blob[]>();

const hasIdb = () => typeof indexedDB !== "undefined";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

async function run<T>(mode: IDBTransactionMode, op: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = op(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function putMedia(id: string, files: Blob[]): Promise<void> {
  if (!hasIdb()) {
    memory.set(id, files);
    return;
  }
  await run("readwrite", (s) => s.put(files, id));
}

export async function getMedia(id: string): Promise<Blob[]> {
  if (!hasIdb()) return memory.get(id) ?? [];
  return ((await run("readonly", (s) => s.get(id))) as Blob[] | undefined) ?? [];
}

export async function deleteMedia(id: string): Promise<void> {
  if (!hasIdb()) {
    memory.delete(id);
    return;
  }
  await run("readwrite", (s) => s.delete(id));
}
