create extension if not exists pgcrypto;

create table if not exists public.chores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text,
  category text,
  frequency text not null check (frequency in ('daily', 'weekly', 'monthly')),
  weekday smallint check (weekday is null or weekday between 0 and 6),
  day_of_month smallint check (day_of_month is null or day_of_month between 1 and 31),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_schedule check (
    (frequency = 'daily' and weekday is null and day_of_month is null) or
    (frequency = 'weekly' and weekday is not null and day_of_month is null) or
    (frequency = 'monthly' and weekday is null and day_of_month is not null)
  )
);

create table if not exists public.chore_completions (
  id uuid primary key default gen_random_uuid(),
  chore_id uuid not null references public.chores(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  scheduled_date date not null,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (chore_id, scheduled_date)
);

create index if not exists chores_user_active_idx on public.chores(user_id, is_active);
create index if not exists completions_user_date_idx on public.chore_completions(user_id, scheduled_date desc);

alter table public.chores enable row level security;
alter table public.chore_completions enable row level security;

drop policy if exists "Own chores select" on public.chores;
drop policy if exists "Own chores insert" on public.chores;
drop policy if exists "Own chores update" on public.chores;
drop policy if exists "Own chores delete" on public.chores;
create policy "Own chores select" on public.chores for select using (auth.uid() = user_id);
create policy "Own chores insert" on public.chores for insert with check (auth.uid() = user_id);
create policy "Own chores update" on public.chores for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own chores delete" on public.chores for delete using (auth.uid() = user_id);

drop policy if exists "Own completions select" on public.chore_completions;
drop policy if exists "Own completions insert" on public.chore_completions;
drop policy if exists "Own completions delete" on public.chore_completions;
create policy "Own completions select" on public.chore_completions for select using (auth.uid() = user_id);
create policy "Own completions insert" on public.chore_completions for insert with check (
  auth.uid() = user_id and exists (select 1 from public.chores where id = chore_id and user_id = auth.uid())
);
create policy "Own completions delete" on public.chore_completions for delete using (auth.uid() = user_id);
