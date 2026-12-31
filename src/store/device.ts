import type { Entry } from '../types';

/* What is kept in this browser: entries in localStorage, photos in IndexedDB. */

export type Entries = Record<string, Entry>;

const ENTRIES_KEY = 'lakwatsa-diary-1';
const unsentKey = (userId: string) => `lakwatsa-unsent-${userId}`;

function read(key: string): Entries {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? '{}') as Entries | null) ?? {};
  } catch {
    return {};
  }
}

/** Returns false when the browser refuses to save */
function write(key: string, entries: Entries): boolean {
  try {
    if (Object.keys(entries).length) localStorage.setItem(key, JSON.stringify(entries));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export const readDeviceEntries = (): Entries => read(ENTRIES_KEY);
export const writeDeviceEntries = (entries: Entries): boolean => write(ENTRIES_KEY, entries);

/** Entries of a signed-in person that have not reached the server yet */
export const readUnsent = (userId: string): Entries => read(unsentKey(userId));
export const writeUnsent = (userId: string, entries: Entries): boolean =>
  write(unsentKey(userId), entries);

export interface DevicePhoto {
  id: string;
  place: string;
  at: number;
  blob: Blob;
}

let database: Promise<IDBDatabase> | undefined;

function openDatabase(): Promise<IDBDatabase> {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('lakwatsa-photos', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('photos', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (photos: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('photos', mode);
    const request = action(transaction.objectStore('photos'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = transaction.onabort = () => reject(transaction.error);
  });
}

export async function readDevicePhotos(): Promise<DevicePhoto[]> {
  try {
    const photos = await run<DevicePhoto[]>('readonly', (store) => store.getAll());
    return photos.sort((a, b) => a.at - b.at);
  } catch {
    return [];
  }
}

export const saveDevicePhoto = (photo: DevicePhoto) =>
  run('readwrite', (store) => store.put(photo));
export const deleteDevicePhoto = (id: string) => run('readwrite', (store) => store.delete(id));

/** A random id. Falls back for plain http addresses, where randomUUID is missing. */
export function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}
