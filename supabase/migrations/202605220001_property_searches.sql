-- Layer: Database
-- Purpose: Stores compact property research snapshots and copy events for the live MVP.
-- Do not store provider API keys, service-role secrets, or unnecessary raw provider payloads here.

create extension if not exists "pgcrypto";

create table if not exists public.property_searches (
  id uuid primary key default gen_random_uuid(),
  searched_address text not null,
  profile jsonb not null,
  provider_statuses jsonb not null default '[]'::jsonb,
  missing_questions jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  copied_summary_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.property_searches enable row level security;

create policy "Property searches are insertable by edge functions"
on public.property_searches
for insert
to service_role
with check (true);

create policy "Property searches are updateable by edge functions"
on public.property_searches
for update
to service_role
using (true)
with check (true);
