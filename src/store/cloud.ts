import type { SupabaseClient } from '@supabase/supabase-js';
import type { Entry, Photo } from '../types';
import type { Entries } from './device';

/* Everything that talks to Supabase. The tables are created by supabase/schema.sql. */

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type EntryRow = {
  user_id: string;
  place_id: string;
  been: boolean;
  visited_on: string | null;
  note: string;
  weather: string;
  temperature: string;
  mood: string;
  updated_at: string;
};
type PhotoRow = {
  id: string;
  user_id: string;
  place_id: string;
  path: string;
  created_at: string;
};
type ProfileRow = { id: string; display_name: string; created_at: string };

export type Database = {
  public: {
    Tables: {
      entries: Table<EntryRow, EntryRow>;
      photos: Table<PhotoRow, Pick<PhotoRow, 'id' | 'place_id' | 'path'>>;
      profiles: Table<ProfileRow, never, Pick<ProfileRow, 'display_name'>>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Client = SupabaseClient<Database>;

const BUCKET = 'diary-photos';
const LINK_SECONDS = 3600;
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

export const isCloudConfigured = Boolean(url && key);

/** Loads the Supabase library only when accounts are turned on */
export async function connect(): Promise<Client> {
  if (!url || !key) throw new Error('Supabase is not configured');
  const { createClient } = await import('@supabase/supabase-js');
  return createClient<Database>(url, key, {
    auth: { flowType: 'pkce', detectSessionInUrl: true },
  });
}

function check(result: { error: unknown }): void {
  if (result.error) throw result.error;
}

export async function loadDiary(client: Client, userId: string) {
  const [entries, photos, profile] = await Promise.all([
    client
      .from('entries')
      .select('place_id, been, visited_on, note, weather, temperature, mood, updated_at'),
    client.from('photos').select('id, place_id, path').order('created_at'),
    client.from('profiles').select('display_name').eq('id', userId).maybeSingle(),
  ]);
  const loaded: Entries = {};
  for (const row of entries.data ?? []) {
    loaded[row.place_id] = {
      been: row.been,
      date: row.visited_on ?? '',
      note: row.note,
      weather: row.weather,
      temperature: row.temperature,
      mood: row.mood,
      at: Date.parse(row.updated_at),
    };
  }
  return {
    entries: loaded,
    photos: (photos.data ?? []).map((row): Photo => ({
      id: row.id,
      place: row.place_id,
      path: row.path,
      url: '',
    })),
    name: profile.data?.display_name ?? 'Lakwatsero',
    failed: Boolean(entries.error || photos.error),
  };
}

export async function sendEntry(client: Client, userId: string, townId: string, entry: Entry) {
  check(
    await client.from('entries').upsert({
      user_id: userId,
      place_id: townId,
      been: entry.been,
      visited_on: entry.date || null,
      note: entry.note.slice(0, 5000),
      weather: entry.weather ?? '',
      temperature: entry.temperature ?? '',
      mood: entry.mood ?? '',
      updated_at: new Date().toISOString(),
    }),
  );
}

/** Stores the file first, then its row. If the row fails, the file is removed again. */
export async function uploadPhoto(
  client: Client,
  userId: string,
  townId: string,
  photoId: string,
  jpeg: Blob,
): Promise<string> {
  const path = `${userId}/${townId}/${photoId}.jpg`;
  const files = client.storage.from(BUCKET);
  check(await files.upload(path, jpeg, { contentType: 'image/jpeg' }));
  const row = await client.from('photos').insert({ id: photoId, place_id: townId, path });
  if (row.error) {
    await files.remove([path]);
    throw row.error;
  }
  return path;
}

export async function deletePhoto(client: Client, photo: Photo) {
  if (photo.path) check(await client.storage.from(BUCKET).remove([photo.path]));
  check(await client.from('photos').delete().eq('id', photo.id));
}

/** Photos are private, so each one needs a temporary link. Links last an hour. */
export async function refreshPhotoLinks(client: Client, photos: Photo[]) {
  const paths = photos.flatMap((photo) => photo.path ?? []);
  if (!paths.length) return;
  const { data } = await client.storage.from(BUCKET).createSignedUrls(paths, LINK_SECONDS);
  for (const link of data ?? []) {
    const photo = photos.find((item) => item.path === link.path);
    if (photo && link.signedUrl && !photo.url.startsWith('blob:')) photo.url = link.signedUrl;
  }
}

export async function renameProfile(client: Client, userId: string, name: string) {
  check(await client.from('profiles').update({ display_name: name }).eq('id', userId));
}
