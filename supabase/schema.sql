-- CLEVONEXT portfolio — Supabase schema
-- Run this once in the Supabase SQL editor. All tables use RLS;
-- admins are users created under Authentication > Users.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-assets',
  'portfolio-assets',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio_assets_public_read" on storage.objects;
create policy "portfolio_assets_public_read"
on storage.objects for select
using (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio_assets_auth_insert" on storage.objects;
create policy "portfolio_assets_auth_insert"
on storage.objects for insert to authenticated
with check (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio_assets_auth_update" on storage.objects;
create policy "portfolio_assets_auth_update"
on storage.objects for update to authenticated
using (bucket_id = 'portfolio-assets')
with check (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio_assets_auth_delete" on storage.objects;
create policy "portfolio_assets_auth_delete"
on storage.objects for delete to authenticated
using (bucket_id = 'portfolio-assets');

create table if not exists public.portfolio_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb
);
alter table public.portfolio_settings enable row level security;
drop policy if exists "settings_select_public" on public.portfolio_settings;
create policy "settings_select_public" on public.portfolio_settings for select using (true);
drop policy if exists "settings_write_auth" on public.portfolio_settings;
create policy "settings_write_auth" on public.portfolio_settings for all
  to authenticated using (true) with check (true);

create table if not exists public.portfolio_certificates (
  id text primary key,
  category text default 'Certification',
  title text not null,
  issuer text,
  year text,
  note text,
  image_src text,
  link_url text,
  created_at timestamptz default now()
);
alter table public.portfolio_certificates enable row level security;
drop policy if exists "certificates_select_public" on public.portfolio_certificates;
create policy "certificates_select_public" on public.portfolio_certificates for select using (true);
drop policy if exists "certificates_write_auth" on public.portfolio_certificates;
create policy "certificates_write_auth" on public.portfolio_certificates for all
  to authenticated using (true) with check (true);

create table if not exists public.portfolio_projects (
  slug text primary key,
  title text not null,
  category text,
  year text,
  role text,
  summary text,
  overview text,
  challenges text,
  contribution text,
  stack text[] default '{}',
  mode text default 'website',
  live_url text,
  app_url text,
  repo_url text,
  image_src text,
  slides jsonb default '[]'::jsonb
);
alter table public.portfolio_projects enable row level security;
drop policy if exists "projects_select_public" on public.portfolio_projects;
create policy "projects_select_public" on public.portfolio_projects for select using (true);
drop policy if exists "projects_write_auth" on public.portfolio_projects;
create policy "projects_write_auth" on public.portfolio_projects for all
  to authenticated using (true) with check (true);

create table if not exists public.portfolio_visitors (
  id uuid primary key default gen_random_uuid(),
  path text default '/',
  lang text default 'en',
  user_agent text,
  visited_at timestamptz default now()
);
alter table public.portfolio_visitors enable row level security;
-- Anonymous visitors may record a view; only admins may read analytics.
drop policy if exists "visitors_insert_public" on public.portfolio_visitors;
create policy "visitors_insert_public" on public.portfolio_visitors for insert with check (true);
drop policy if exists "visitors_select_auth" on public.portfolio_visitors;
create policy "visitors_select_auth" on public.portfolio_visitors for select to authenticated using (true);

create table if not exists public.portfolio_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz default now()
);
alter table public.portfolio_messages enable row level security;
-- Visitors may submit the contact form; only admins may read or delete.
drop policy if exists "messages_insert_public" on public.portfolio_messages;
create policy "messages_insert_public" on public.portfolio_messages for insert with check (true);
drop policy if exists "messages_select_auth" on public.portfolio_messages;
create policy "messages_select_auth" on public.portfolio_messages for select to authenticated using (true);
drop policy if exists "messages_delete_auth" on public.portfolio_messages;
create policy "messages_delete_auth" on public.portfolio_messages for delete to authenticated using (true);
