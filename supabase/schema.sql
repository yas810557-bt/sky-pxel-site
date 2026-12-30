create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table if not exists public.staff_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  player_name text not null check (char_length(player_name) between 1 and 60),
  age smallint not null check (age between 13 and 99),
  minecraft_name text not null check (char_length(minecraft_name) between 1 and 32),
  discord_name text not null check (char_length(discord_name) between 1 and 80),
  experience text not null check (char_length(experience) between 1 and 1200),
  status text not null default 'new' check (status in ('new', 'reviewing', 'accepted', 'rejected'))
);

alter table public.admin_users enable row level security;
alter table public.staff_applications enable row level security;

revoke all on table public.admin_users from anon, authenticated;
revoke all on table public.staff_applications from anon, authenticated;
grant select on table public.admin_users to authenticated;
grant insert (player_name, age, minecraft_name, discord_name, experience)
  on table public.staff_applications to anon, authenticated;
grant select on table public.staff_applications to authenticated;
grant update (status) on table public.staff_applications to authenticated;

create policy "Admins can read their own admin record"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Anyone can submit an application"
  on public.staff_applications for insert to anon, authenticated
  with check (true);

create policy "Admins can read applications"
  on public.staff_applications for select to authenticated
  using (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ));

create policy "Admins can update applications"
  on public.staff_applications for update to authenticated
  using (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ));
