import type { User } from '@supabase/supabase-js';
import { findTown } from '../data/places';
import type { Entry, Photo } from '../types';
import * as cloud from './cloud';
import * as device from './device';
import type { Entries } from './device';
import { shrinkPhoto } from './shrink';

/*
 * The diary itself. Signed in, entries and photos live in the person's private account.
 * Otherwise they stay on this device.
 */

export const MAX_PHOTOS = 6;
const SAVE_DELAY = 700;
const LINK_REFRESH = 50 * 60_000;

/** Thrown when someone signs out while notes are still waiting to be sent */
export class UnsentNotesError extends Error {}

interface DiaryState {
  client: cloud.Client | null;
  user: User | null;
  /** The name on the person's diary */
  name: string;
  /** True while someone is setting a new password from the reset email */
  recovering: boolean;
  /** Accounts are configured but could not be reached */
  offline: boolean;
  problem: string;
}

export const diary: DiaryState = {
  client: null,
  user: null,
  name: '',
  recovering: false,
  offline: false,
  problem: '',
};

let entries: Entries = {};
let photos: Photo[] = [];

/** Set by the pages: called when the whole diary changed, or with a saving message */
export const listeners = {
  changed: () => {},
  status: (_message: string) => {},
};

const saveTimers = new Map<string, ReturnType<typeof setTimeout>>();
const saveQueue = new Map<string, Promise<void>>();

const blankEntry = (): Entry => ({
  been: false,
  date: '',
  note: '',
  weather: '',
  temperature: '',
  mood: '',
});
const hasContent = (entry: Entry | undefined): boolean =>
  Boolean(
    entry &&
    (entry.been || entry.date || entry.note || entry.weather || entry.temperature || entry.mood),
  );

export const getEntry = (townId: string): Entry => ({
  ...blankEntry(),
  ...entries[townId],
});
export const photosOf = (townId: string): Photo[] =>
  photos.filter((photo) => photo.place === townId);
export const isInDiary = (townId: string): boolean =>
  hasContent(entries[townId]) || photosOf(townId).length > 0;

/* ---- saving entries ---- */

export function saveEntry(townId: string, change: Partial<Entry>): void {
  entries[townId] = { ...getEntry(townId), ...change, at: Date.now() };

  if (!diary.user) {
    const saved = device.writeDeviceEntries(entries);
    listeners.status(
      saved
        ? 'Saved on this device.'
        : 'This browser is blocking saves. Copy your note before you leave.',
    );
    return;
  }

  // Keep a copy here until the server has it, so nothing is lost offline
  const unsent = device.readUnsent(diary.user.id);
  unsent[townId] = entries[townId];
  device.writeUnsent(diary.user.id, unsent);
  listeners.status('Saving…');
  clearTimeout(saveTimers.get(townId));
  saveTimers.set(
    townId,
    setTimeout(() => void send(townId), SAVE_DELAY),
  );
}

/** Sends one entry. Entries for the same town wait for each other. */
function send(townId: string): Promise<void> {
  clearTimeout(saveTimers.get(townId));
  saveTimers.delete(townId);
  const { client, user } = diary;

  const next = (saveQueue.get(townId) ?? Promise.resolve()).then(async () => {
    if (!client || !user || diary.user !== user) return;
    const entry = entries[townId];
    if (!entry) return;
    try {
      await cloud.sendEntry(client, user.id, townId, entry);
      const unsent = device.readUnsent(user.id);
      if (unsent[townId]?.at === entry.at) {
        delete unsent[townId];
        device.writeUnsent(user.id, unsent);
      }
      if (!saveTimers.has(townId)) listeners.status('Saved to your diary. Only you can see it.');
    } catch {
      listeners.status(
        'Not saved online yet. It is kept on this device and will be sent when you reconnect.',
      );
    }
  });
  saveQueue.set(townId, next);
  return next;
}

const sendWaiting = () => Promise.all([...saveTimers.keys()].map(send));

function resendUnsent(): void {
  if (!diary.user) return;
  for (const townId of Object.keys(device.readUnsent(diary.user.id))) void send(townId);
}

/* ---- photos ---- */

export async function addPhoto(townId: string, file: Blob): Promise<void> {
  const blob = await shrinkPhoto(file);
  const id = device.newId();
  const { client, user } = diary;

  if (client && user) {
    const path = await cloud.uploadPhoto(client, user.id, townId, id, blob);
    if (diary.user?.id !== user.id) return;
    photos.push({ id, place: townId, path, url: URL.createObjectURL(blob) });
    return;
  }
  await device.saveDevicePhoto({ id, place: townId, at: Date.now(), blob });
  photos.push({ id, place: townId, url: URL.createObjectURL(blob) });
}

export async function removePhoto(photo: Photo): Promise<void> {
  if (diary.client && diary.user) await cloud.deletePhoto(diary.client, photo);
  else await device.deleteDevicePhoto(photo.id);
  photos = photos.filter((item) => item.id !== photo.id);
}

/* ---- things saved on this device before signing in ---- */

export async function countGuestTowns(): Promise<number> {
  if (!diary.user) return 0;
  const saved = device.readDeviceEntries();
  const towns = new Set(Object.keys(saved).filter((id) => findTown(id) && hasContent(saved[id])));
  for (const photo of await device.readDevicePhotos()) towns.add(photo.place);
  return towns.size;
}

/** Moves them into the account. Returns how many stayed because the account already had its own. */
export async function importGuestTowns(): Promise<number> {
  const { client, user } = diary;
  if (!client || !user) return 0;
  const saved = device.readDeviceEntries();
  let kept = 0;

  for (const [townId, entry] of Object.entries(saved)) {
    if (findTown(townId)) {
      if (hasContent(entries[townId])) {
        kept++;
        continue;
      }
      await cloud.sendEntry(client, user.id, townId, entry);
      entries[townId] = entry;
    }
    delete saved[townId];
    device.writeDeviceEntries(saved);
  }
  for (const photo of await device.readDevicePhotos()) {
    if (photosOf(photo.place).length >= MAX_PHOTOS) {
      kept++;
      continue;
    }
    await addPhoto(photo.place, photo.blob);
    await device.deleteDevicePhoto(photo.id);
  }
  return kept;
}

/* ---- account ---- */

export async function renameDiary(name: string): Promise<void> {
  if (!diary.client || !diary.user) return;
  await cloud.renameProfile(diary.client, diary.user.id, name);
  diary.name = name;
}

export async function signOut(): Promise<void> {
  if (!diary.client || !diary.user) return;
  await sendWaiting();
  if (Object.keys(device.readUnsent(diary.user.id)).length) throw new UnsentNotesError();
  const { error } = await diary.client.auth.signOut({ scope: 'local' });
  if (error) throw error;
}

/* ---- loading ---- */

async function load(user: User | null): Promise<void> {
  for (const photo of photos) if (photo.url.startsWith('blob:')) URL.revokeObjectURL(photo.url);
  diary.user = user;
  diary.name = '';
  diary.problem = '';
  entries = {};
  photos = [];

  if (user && diary.client) {
    const loaded = await cloud.loadDiary(diary.client, user.id);
    if (diary.user !== user) return;
    entries = loaded.entries;
    photos = loaded.photos;
    diary.name = loaded.name;
    if (loaded.failed) {
      diary.problem = 'Your diary could not be loaded. Check your connection, then try again.';
    }
    await cloud.refreshPhotoLinks(diary.client, photos);
    Object.assign(entries, device.readUnsent(user.id));
    resendUnsent();
  } else {
    for (const [townId, entry] of Object.entries(device.readDeviceEntries())) {
      if (findTown(townId)) entries[townId] = { ...blankEntry(), ...entry };
    }
    photos = (await device.readDevicePhotos()).map(({ id, place, blob }) => ({
      id,
      place,
      url: URL.createObjectURL(blob),
    }));
  }
  listeners.changed();
}

export const reloadDiary = (): Promise<void> => load(diary.user);

export async function startDiary(): Promise<void> {
  addEventListener('pagehide', () => void sendWaiting());
  document.addEventListener('visibilitychange', () => document.hidden && void sendWaiting());
  addEventListener('online', resendUnsent);

  if (cloud.isCloudConfigured) {
    try {
      const client = await cloud.connect();
      diary.client = client;
      let lastUser: string | null | undefined;
      client.auth.onAuthStateChange((event, session) => {
        const recovering = event === 'PASSWORD_RECOVERY';
        if (recovering) diary.recovering = true;
        const user = session?.user ?? null;
        if (!recovering && lastUser === (user?.id ?? null)) return;
        lastUser = user?.id ?? null;
        // Supabase must finish this callback before it can be used again
        setTimeout(() => void load(user), 0);
      });
      setInterval(async () => {
        if (!diary.user || document.hidden) return;
        await cloud.refreshPhotoLinks(client, photos);
        listeners.changed();
      }, LINK_REFRESH);
      return;
    } catch {
      diary.client = null;
      diary.offline = true;
    }
  }
  await load(null);
}
