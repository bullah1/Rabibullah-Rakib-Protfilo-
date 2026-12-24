-- Rabibullah Rakib portfolio — Supabase schema
-- Run this in: Supabase Dashboard -> SQL Editor -> New query -> Run
--
-- Security model (Row Level Security):
--   * Anonymous visitors can only INSERT a lead / page view.
--   * Anonymous visitors cannot read, update, or delete anything.
--   * Only a logged-in (authenticated) user — you — can read leads.
-- That is why the anon/public key is safe to put in config.js.
-- NEVER put the service_role key in website code.

create extension if not exists pgcrypto;

-- Contact-form leads -------------------------------------------------
create table if not exists public.portfolio_leads (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (char_length(email) between 3 and 200),
  service    text not null default 'Other',
  message    text not null check (char_length(message) between 1 and 4000),
  source     text not null default 'portfolio-website',
  created_at timestamptz not null default now()
);

alter table public.portfolio_leads enable row level security;

drop policy if exists "anon can insert leads" on public.portfolio_leads;
create policy "anon can insert leads"
  on public.portfolio_leads
  for insert
  to anon
  with check (true);

drop policy if exists "authenticated can read leads" on public.portfolio_leads;
create policy "authenticated can read leads"
  on public.portfolio_leads
  for select
  to authenticated
  using (true);

-- Page views (visitor counter) --------------------------------------
create table if not exists public.portfolio_page_views (
  id         uuid primary key default gen_random_uuid(),
  path       text not null default '/',
  created_at timestamptz not null default now()
);

alter table public.portfolio_page_views enable row level security;

drop policy if exists "anon can insert page views" on public.portfolio_page_views;
create policy "anon can insert page views"
  on public.portfolio_page_views
  for insert
  to anon
  with check (true);

-- Counter readable by visitors without exposing raw rows.
create or replace function public.portfolio_view_count()
returns bigint
language sql
security definer
set search_path = public
as $$
  select count(*) from public.portfolio_page_views;
$$;

grant execute on function public.portfolio_view_count() to anon;

-- Done. Next: Project Settings -> API -> copy Project URL + anon key
-- into config.js (supabaseUrl / supabaseAnonKey).
