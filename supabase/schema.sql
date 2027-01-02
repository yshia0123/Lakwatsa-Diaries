-- Lakwatsa Diary: private diaries with photos.
-- Run once in a new Supabase project (SQL Editor), or save as a migration.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Lakwatsero' check (char_length(display_name) between 1 and 40),
  created_at timestamptz not null default now()
);

create table public.entries (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  place_id text not null check (place_id ~ '^[a-z0-9-]{1,60}$'),
  been boolean not null default false,
  visited_on date,
  note text not null default '' check (char_length(note) <= 5000),
  weather text not null default '' check (char_length(weather) <= 20),
  temperature text not null default '' check (char_length(temperature) <= 20),
  mood text not null default '' check (char_length(mood) <= 20),
  updated_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  place_id text not null check (place_id ~ '^[a-z0-9-]{1,60}$'),
  path text not null unique,
  created_at timestamptz not null default now(),
  -- a photo row can only point into its owner's own folder
  check (path like user_id::text || '/%')
);
create index photos_user_place on public.photos (user_id, place_id);

alter table public.profiles enable row level security;
alter table public.entries  enable row level security;
alter table public.photos   enable row level security;

revoke all on public.profiles, public.entries, public.photos from anon, authenticated;
grant select, update (display_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.entries to authenticated;
grant select, insert, delete on public.photos to authenticated;

create policy "read own profile"   on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "rename own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own entries" on public.entries for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "read own photos"   on public.photos for select to authenticated using (user_id = (select auth.uid()));
create policy "add own photos"    on public.photos for insert to authenticated with check (user_id = (select auth.uid()));
create policy "delete own photos" on public.photos for delete to authenticated using (user_id = (select auth.uid()));

-- make a profile when someone signs up
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'display_name'), 40), ''), 'Lakwatsero'));
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- private photo storage: <user id>/<place>/<photo id>.jpg, JPEG only, 3 MB each
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('diary-photos', 'diary-photos', false, 3145728, array['image/jpeg']);

create policy "see own photo files" on storage.objects for select to authenticated
  using (bucket_id = 'diary-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "upload own photo files" on storage.objects for insert to authenticated
  with check (bucket_id = 'diary-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete own photo files" on storage.objects for delete to authenticated
  using (bucket_id = 'diary-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
