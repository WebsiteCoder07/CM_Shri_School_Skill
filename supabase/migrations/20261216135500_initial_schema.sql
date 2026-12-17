-- CM Shri School – Student Skills Portal
-- Initial schema: profiles, skill_categories, students, activity_logs, storage, RLS
-- Run in Supabase SQL Editor or via `supabase db push`

-- Extensions
create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type public.user_role as enum ('admin','teacher');
exception when duplicate_object then null; end $$;

-- Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role public.user_role not null default 'teacher',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Skill categories
create table if not exists public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  icon text default 'Sparkles',
  color text default '#2563eb',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Students (one row per student per category enrollment; category_id FK)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  class text not null,
  section text not null default 'A',
  roll_number text not null,
  phone_number text,
  category_id uuid not null references public.skill_categories(id) on delete restrict,
  description text,
  achievements text,
  notes text,
  photo_url text,
  photo_path text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint students_roll_unique_per_class_section unique (class, section, roll_number)
);

-- Activity logs
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  user_email text,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_students_category on public.students(category_id);
create index if not exists idx_students_name on public.students(full_name);
create index if not exists idx_students_class_section on public.students(class, section);
create index if not exists idx_students_roll on public.students(roll_number);
create index if not exists idx_students_created on public.students(created_at desc);
create index if not exists idx_activity_created on public.activity_logs(created_at desc);
create index if not exists idx_activity_user on public.activity_logs(user_id);
create index if not exists idx_categories_name on public.skill_categories(name);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists trg_categories_updated on public.skill_categories;
create trigger trg_categories_updated before update on public.skill_categories for each row execute function public.set_updated_at();
drop trigger if exists trg_students_updated on public.students;
create trigger trg_students_updated before update on public.students for each row execute function public.set_updated_at();

-- Helper: current user role
create or replace function public.current_user_role()
returns public.user_role language sql security definer stable as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Activity log helper (called by app via insert; also trigger optional)
-- RLS
alter table public.profiles enable row level security;
alter table public.skill_categories enable row level security;
alter table public.students enable row level security;
alter table public.activity_logs enable row level security;

-- Profiles policies
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles for select
  using (auth.uid() = id or public.current_user_role() = 'admin');
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles for update
  using (auth.uid() = id or public.current_user_role() = 'admin')
  with check (auth.uid() = id or public.current_user_role() = 'admin');
drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles for delete using (public.current_user_role() = 'admin');

-- Categories: authenticated read; admin write (teachers can read)
drop policy if exists "categories_select_auth" on public.skill_categories;
create policy "categories_select_auth" on public.skill_categories for select using (auth.role() = 'authenticated');
drop policy if exists "categories_insert_admin" on public.skill_categories;
create policy "categories_insert_admin" on public.skill_categories for insert with check (public.current_user_role() = 'admin');
drop policy if exists "categories_update_admin" on public.skill_categories;
create policy "categories_update_admin" on public.skill_categories for update using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');
drop policy if exists "categories_delete_admin" on public.skill_categories;
create policy "categories_delete_admin" on public.skill_categories for delete using (public.current_user_role() = 'admin');

-- Students: authenticated CRUD (teachers can manage; restrict delete to creator or admin via app logic + policy allows auth)
drop policy if exists "students_select_auth" on public.students;
create policy "students_select_auth" on public.students for select using (auth.role() = 'authenticated');
drop policy if exists "students_insert_auth" on public.students;
create policy "students_insert_auth" on public.students for insert with check (auth.role() = 'authenticated');
drop policy if exists "students_update_auth" on public.students;
create policy "students_update_auth" on public.students for update using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
drop policy if exists "students_delete_auth" on public.students;
create policy "students_delete_auth" on public.students for delete using (auth.role() = 'authenticated');

-- Activity logs: authenticated read; insert own
drop policy if exists "activity_select_auth" on public.activity_logs;
create policy "activity_select_auth" on public.activity_logs for select using (auth.role() = 'authenticated');
drop policy if exists "activity_insert_auth" on public.activity_logs;
create policy "activity_insert_auth" on public.activity_logs for insert with check (auth.uid() = user_id or user_id is null);
drop policy if exists "activity_delete_admin" on public.activity_logs;
create policy "activity_delete_admin" on public.activity_logs for delete using (public.current_user_role() = 'admin');

-- Storage bucket for student photos (public read, authenticated write)
insert into storage.buckets (id, name, public) values ('student-photos','student-photos', true)
on conflict (id) do nothing;

drop policy if exists "photos_public_read" on storage.objects;
create policy "photos_public_read" on storage.objects for select using (bucket_id = 'student-photos');
drop policy if exists "photos_auth_insert" on storage.objects;
create policy "photos_auth_insert" on storage.objects for insert with check (bucket_id = 'student-photos' and auth.role() = 'authenticated');
drop policy if exists "photos_auth_update" on storage.objects;
create policy "photos_auth_update" on storage.objects for update using (bucket_id = 'student-photos' and auth.role() = 'authenticated');
drop policy if exists "photos_auth_delete" on storage.objects;
create policy "photos_auth_delete" on storage.objects for delete using (bucket_id = 'student-photos' and auth.role() = 'authenticated');

-- Seed default categories (idempotent)
insert into public.skill_categories (name, description, icon, color) values
  ('Web Designing','Design and build modern, responsive websites.','Layout','#274a6c'),
  ('App Development','Build mobile and web applications.','Smartphone','#2f5478'),
  ('Robotics','Design, build and program robots.','Bot','#3a7ca5'),
  ('Artificial Intelligence','Explore AI concepts and tools.','Brain','#d93f1a'),
  ('Machine Learning','Learn data-driven models and prediction.','LineChart','#b73315'),
  ('Graphic Designing','Visual design, branding and illustration.','Palette','#efaf11'),
  ('Coding and Programming','Core programming fundamentals and problem solving.','Code','#1f3d59'),
  ('Electronics','Circuits, sensors and embedded systems.','Cpu','#d1930a'),
  ('3D Designing','3D modelling, animation and printing.','Box','#4d78a4'),
  ('Digital Marketing','SEO, content and social media marketing.','TrendingUp','#962d16')
on conflict (name) do nothing;

-- Handle new user -> create profile automatically.
-- The FIRST THREE accounts ever created become ADMINs so the school can
-- bootstrap with zero manual SQL; every later account defaults to TEACHER.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
declare
  account_count integer;
begin
  select count(*) into account_count from public.profiles;
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    case when account_count < 3 then 'admin'::public.user_role else 'teacher'::public.user_role end
  )
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Bootstrap probe: lets the sign-up page (anon) check if admin spots are still
-- open (fewer than 3 accounts), so the first three visitors can sign up as
-- admins without manual setup.
create or replace function public.is_bootstrap()
returns boolean language sql security definer stable as $$
  select (select count(*) from public.profiles) < 3;
$$;
grant execute on function public.is_bootstrap() to anon, authenticated;
grant execute on function public.current_user_role() to authenticated;

-- Table grants for the API roles.
-- RLS alone is NOT enough: Postgres checks table GRANTs BEFORE policies, so
-- without these every query from the app fails with "permission denied for
-- table ..." (the app swallows the error and shows empty/restricted screens).
-- Idempotent; default privileges also cover tables created by future
-- migrations run as the same role.
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated, service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
