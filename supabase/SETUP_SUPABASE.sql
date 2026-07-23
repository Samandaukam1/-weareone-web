-- =============================================================================
-- Weareone · Supabase backend — ONE-FILE SETUP
--
-- Paste this whole file into the Supabase SQL Editor and press Run. Identical to
-- migrations/0001_weareone_backend.sql.
--
-- Idempotent AND crash-proof: safe to run repeatedly in the Supabase SQL Editor.
-- Operations on schemas the "postgres" role may not own (auth.users trigger,
-- storage.objects policies) are wrapped in exception-safe blocks, so the core
-- (profiles table + RLS) always applies even on locked-down projects. If a
-- wrapped block is skipped you'll see a NOTICE telling you what to do in the UI.
--
-- The app only ever uses the anon / publishable key. The service_role key is
-- never shipped to the client. Admin-only actions (e.g. verifying a user) are
-- performed directly in the SQL Editor, which runs without a request JWT.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles table
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  username             text,
  full_name            text        not null default '',
  avatar_url           text,
  avatar_color         text        not null default '#1B8A5A',
  cover_color          text,
  bio                  text,
  profession           text,
  workplace            text,
  education            text,
  origin_country       text,
  current_country      text,
  current_city         text,
  languages            text[]      not null default '{}',
  interests            text[]      not null default '{}',
  help_skills          jsonb       not null default '[]'::jsonb,
  social_links         jsonb       not null default '[]'::jsonb,
  availability         text        not null default 'available',
  is_verified          boolean     not null default false,
  onboarding_completed boolean     not null default false,
  followers_count      integer     not null default 0,
  following_count      integer     not null default 0,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

-- Backfill any columns that may be missing on an older profiles table.
alter table public.profiles add column if not exists username             text;
alter table public.profiles add column if not exists full_name            text        not null default '';
alter table public.profiles add column if not exists avatar_url           text;
alter table public.profiles add column if not exists avatar_color         text        not null default '#1B8A5A';
alter table public.profiles add column if not exists cover_color          text;
alter table public.profiles add column if not exists bio                  text;
alter table public.profiles add column if not exists profession           text;
alter table public.profiles add column if not exists workplace            text;
alter table public.profiles add column if not exists education            text;
alter table public.profiles add column if not exists origin_country       text;
alter table public.profiles add column if not exists current_country      text;
alter table public.profiles add column if not exists current_city         text;
alter table public.profiles add column if not exists languages            text[]      not null default '{}';
alter table public.profiles add column if not exists interests            text[]      not null default '{}';
alter table public.profiles add column if not exists help_skills          jsonb       not null default '[]'::jsonb;
alter table public.profiles add column if not exists social_links         jsonb       not null default '[]'::jsonb;
alter table public.profiles add column if not exists availability         text        not null default 'available';
alter table public.profiles add column if not exists is_verified          boolean     not null default false;
alter table public.profiles add column if not exists onboarding_completed boolean     not null default false;
alter table public.profiles add column if not exists followers_count      integer     not null default 0;
alter table public.profiles add column if not exists following_count      integer     not null default 0;
alter table public.profiles add column if not exists created_at           timestamptz not null default now();
alter table public.profiles add column if not exists updated_at           timestamptz not null default now();

-- Indexes (username unique but nullable → multiple NULLs allowed).
create unique index if not exists profiles_username_key        on public.profiles (username);
create index        if not exists profiles_current_country_idx on public.profiles (current_country);
create index        if not exists profiles_origin_country_idx  on public.profiles (origin_country);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Column protection: users may never flip their own is_verified flag, nor
-- rewrite id / created_at. A request through PostgREST carries a JWT; direct
-- SQL in the dashboard does not, so an admin can still verify a user.
-- ---------------------------------------------------------------------------
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
as $$
begin
  new.id := old.id;
  new.created_at := old.created_at;

  if current_setting('request.jwt.claims', true) is not null then
    new.is_verified := old.is_verified;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profiles_columns on public.profiles;
create trigger protect_profiles_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ---------------------------------------------------------------------------
-- Auto-create a profile row whenever an auth user is created.
-- SECURITY DEFINER so it can insert regardless of the caller's RLS context.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, username, avatar_url)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), ''),
    nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Attaching a trigger to auth.users needs elevated privileges. Wrapped so the
-- script never aborts; the app also upserts its own profile row as a fallback.
do $$
begin
  drop trigger if exists on_auth_user_created on auth.users;
  create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();
  raise notice 'auth.users trigger installed.';
exception
  when insufficient_privilege then
    raise notice 'Skipped auth.users trigger (insufficient privilege). The app creates the profile via upsert, so sign up still works.';
  when others then
    raise notice 'Skipped auth.users trigger: %', sqlerrm;
end;
$$;

-- Backfill profiles for any pre-existing auth users.
insert into public.profiles (id, full_name)
select u.id, coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), '')
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security (public.profiles — owned by us, always applies)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

grant usage on schema public to authenticated, anon;
grant select, insert, update, delete on public.profiles to authenticated;

-- Signed-in users can read every profile (community directory). No private
-- data lives here — email / phone stay in auth.users.
drop policy if exists "Profiles are viewable by authenticated users" on public.profiles;
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

-- A user may only insert their own row.
drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- A user may only update their own row → nobody can edit another profile.
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- A user may only delete their own row.
drop policy if exists "Users can delete their own profile" on public.profiles;
create policy "Users can delete their own profile"
  on public.profiles for delete
  to authenticated
  using (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- Storage: public "avatars" bucket + per-user write scope.
-- storage.objects is owned by supabase_storage_admin, so these are wrapped and
-- skipped gracefully if the SQL role lacks privileges (use the Storage UI then).
-- Upload path convention: "<user-id>/<filename>" so foldername[1] == uid.
-- ---------------------------------------------------------------------------
do $$
begin
  insert into storage.buckets (id, name, public)
  values ('avatars', 'avatars', true)
  on conflict (id) do update set public = excluded.public;
  raise notice 'avatars bucket ready.';
exception
  when insufficient_privilege then
    raise notice 'Could not create the avatars bucket via SQL. Create it in Dashboard -> Storage (name: avatars, Public: ON).';
  when others then
    raise notice 'avatars bucket note: %', sqlerrm;
end;
$$;

do $$
begin
  drop policy if exists "Avatar images are publicly readable" on storage.objects;
  create policy "Avatar images are publicly readable"
    on storage.objects for select
    using (bucket_id = 'avatars');

  drop policy if exists "Users can upload their own avatar" on storage.objects;
  create policy "Users can upload their own avatar"
    on storage.objects for insert
    to authenticated
    with check (
      bucket_id = 'avatars'
      and (storage.foldername(name))[1] = auth.uid()::text
    );

  drop policy if exists "Users can update their own avatar" on storage.objects;
  create policy "Users can update their own avatar"
    on storage.objects for update
    to authenticated
    using (
      bucket_id = 'avatars'
      and (storage.foldername(name))[1] = auth.uid()::text
    )
    with check (
      bucket_id = 'avatars'
      and (storage.foldername(name))[1] = auth.uid()::text
    );

  drop policy if exists "Users can delete their own avatar" on storage.objects;
  create policy "Users can delete their own avatar"
    on storage.objects for delete
    to authenticated
    using (
      bucket_id = 'avatars'
      and (storage.foldername(name))[1] = auth.uid()::text
    );
  raise notice 'avatars storage policies installed.';
exception
  when insufficient_privilege then
    raise notice 'Could not create storage policies via SQL. Add them in Dashboard -> Storage -> avatars -> Policies.';
  when others then
    raise notice 'storage policies note: %', sqlerrm;
end;
$$;

-- =============================================================================
-- Done. Check the "Messages"/NOTICE output above for any skipped optional step.
-- =============================================================================
