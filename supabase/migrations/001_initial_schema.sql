-- Migration 001: Initial Bijli Dost Schema with RLS, Indexes & Constraints
-- Mirrors supabase/schema.sql in an idempotent migration format.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Household User',
  provider text not null default 'LESCO',
  city text not null default 'Lahore',
  meter_ref text,
  language text not null default 'en' check (language in ('en', 'ur')),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create table if not exists public.electricity_bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  billing_month text not null,
  billing_period text,
  reference_number text,
  previous_reading numeric,
  current_reading numeric,
  units_consumed integer,
  electricity_charges numeric,
  fuel_price_adjustment numeric,
  taxes numeric,
  government_levies numeric,
  other_charges numeric,
  total_payable numeric,
  due_date text,
  status text not null default 'Analyzed' check (status in ('Analyzed', 'Attention')),
  uncertain_fields jsonb not null default '[]'::jsonb,
  document_path text,
  source_file_name text,
  created_at timestamptz not null default now()
);

create index if not exists idx_electricity_bills_user_created
  on public.electricity_bills (user_id, created_at desc);

alter table public.electricity_bills enable row level security;

create table if not exists public.bill_analysis (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid not null references public.electricity_bills(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  analysis_source text not null default 'gemini' check (analysis_source in ('gemini', 'demo')),
  slab_transition text,
  insights_en jsonb not null default '{}'::jsonb,
  insights_ur jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_bill_analysis_bill_id
  on public.bill_analysis (bill_id);

alter table public.bill_analysis enable row level security;

create table if not exists public.appliance_calculations (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  name text not null,
  icon text not null default 'electrical_services',
  qty integer not null default 1 check (qty >= 0 and qty <= 100),
  watts numeric not null default 100 check (watts >= 0 and watts <= 50000),
  hours numeric not null default 1 check (hours >= 0 and hours <= 24),
  days integer not null default 30 check (days >= 0 and days <= 31),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_appliance_calculations_user_id
  on public.appliance_calculations (user_id);

alter table public.appliance_calculations enable row level security;
