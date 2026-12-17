-- ============================================================================
-- TaskLine (تسک‌لاین) — Collaborative Team Workspace Schema
-- Target: Supabase (PostgreSQL 15+ / Auth / Row Level Security / Realtime)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Custom Enumerations
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.workspace_type as enum ('personal', 'team');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.workspace_role as enum ('owner', 'admin', 'member', 'viewer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_horizon as enum ('daily', 'weekly', 'monthly');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_status as enum ('todo', 'in_progress', 'review', 'done');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_priority as enum ('low', 'medium', 'high');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.comment_kind as enum ('comment', 'activity');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.notification_type as enum (
    'assigned',
    'status_changed',
    'commented',
    'invite'
  );
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- 2. Tables
-- ----------------------------------------------------------------------------

-- 2.1 Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text,
  avatar_url text,
  avatar_color text default 'indigo',
  plan_label text default 'کاربر ویژه',
  presence text default 'online' check (presence in ('online', 'away', 'busy', 'offline')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.2 Workspaces (Personal & Multi-User Teams)
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type public.workspace_type not null default 'personal',
  owner_id uuid not null references public.profiles (id) on delete cascade,
  invite_code text unique not null default encode(gen_random_bytes(6), 'hex'),
  accent_color text default 'cyan',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.3 Workspace Memberships (Many-to-Many with Roles)
create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.workspace_role not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- 2.4 Workspace Invitations (Email & Shareable Invite Links)
create table if not exists public.workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  email text not null,
  role public.workspace_role not null default 'member',
  invited_by uuid not null references public.profiles (id) on delete cascade,
  token text unique not null default encode(gen_random_bytes(16), 'hex'),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked', 'expired')),
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

-- 2.5 Tasks (Workspace-Scoped with Assignment & Status Tracking)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  title text not null,
  description text not null default '',
  horizon public.task_horizon not null default 'daily',
  status public.task_status not null default 'todo',
  priority public.task_priority not null default 'medium',
  category text not null default 'کاری' check (category in ('کاری', 'شخصی', 'آموزش', 'سلامتی')),
  due_date text not null default '۱۴۰۵/۰۹/۲۶',
  time_label text,
  week_day_index smallint check (week_day_index between 0 and 6),
  month_day smallint check (month_day between 1 and 31),
  creator_id uuid not null references public.profiles (id) on delete restrict,
  assignee_id uuid references public.profiles (id) on delete set null,
  assignee_ids uuid[] not null default '{}',
  comments_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.6 Task Comments & Follow-Up Activity Log ("پیگیری و گفتگو")
create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  kind public.comment_kind not null default 'comment',
  created_at timestamptz not null default now()
);

-- 2.7 Real-Time Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  task_id uuid references public.tasks (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  type public.notification_type not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. Indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_workspace_members_user on public.workspace_members (user_id);
create index if not exists idx_tasks_workspace_horizon on public.tasks (workspace_id, horizon);
create index if not exists idx_tasks_assignee on public.tasks (assignee_id);
create index if not exists idx_tasks_status on public.tasks (workspace_id, status);
create index if not exists idx_task_comments_task on public.task_comments (task_id, created_at asc);
create index if not exists idx_notifications_user_unread on public.notifications (user_id, is_read, created_at desc);

-- ----------------------------------------------------------------------------
-- 4. Triggers & Automation Functions
-- ----------------------------------------------------------------------------

-- 4.1 Maintain updated_at timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_workspaces_updated_at on public.workspaces;
create trigger trg_workspaces_updated_at
  before update on public.workspaces
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- 4.2 Auto-create Profile & Personal Workspace ("فضای شخصی") on Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_ws_id uuid;
  display_name text;
begin
  display_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    split_part(new.email, '@', 1),
    'کاربر تسک‌لاین'
  );

  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    display_name,
    new.email,
    new.raw_user_meta_data ->> 'avatar_url'
  );

  insert into public.workspaces (name, type, owner_id)
  values ('فضای شخصی', 'personal', new.id)
  returning id into new_ws_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_ws_id, new.id, 'owner');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4.3 Keep tasks.comments_count synchronized automatically
create or replace function public.sync_task_comments_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.tasks
    set comments_count = comments_count + 1
    where id = new.task_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.tasks
    set comments_count = greatest(0, comments_count - 1)
    where id = old.task_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_sync_comments_count on public.task_comments;
create trigger trg_sync_comments_count
  after insert or delete on public.task_comments
  for each row execute function public.sync_task_comments_count();

-- 4.4 Emit real-time notifications on assignment or status updates
create or replace function public.notify_on_task_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT' and new.assignee_id <> new.creator_id) then
    insert into public.notifications (user_id, workspace_id, task_id, actor_id, type, title, message)
    values (
      new.assignee_id,
      new.workspace_id,
      new.id,
      new.creator_id,
      'assigned',
      'وظیفه جدید به شما محول شد',
      new.title
    );
  elsif (tg_op = 'UPDATE') then
    if (new.assignee_id is distinct from old.assignee_id and new.assignee_id <> auth.uid()) then
      insert into public.notifications (user_id, workspace_id, task_id, actor_id, type, title, message)
      values (
        new.assignee_id,
        new.workspace_id,
        new.id,
        auth.uid(),
        'assigned',
        'مسئولیت کار به شما واگذار شد',
        new.title
      );
    end if;

    if (new.status is distinct from old.status and new.creator_id <> auth.uid()) then
      insert into public.notifications (user_id, workspace_id, task_id, actor_id, type, title, message)
      values (
        new.creator_id,
        new.workspace_id,
        new.id,
        auth.uid(),
        'status_changed',
        'تغییر وضعیت وظیفه',
        new.title
      );
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_task_change on public.tasks;
create trigger trg_notify_task_change
  after insert or update on public.tasks
  for each row execute function public.notify_on_task_change();

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS) Helpers & Policies
-- ----------------------------------------------------------------------------

create or replace function public.is_workspace_member(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = ws_id
      and wm.user_id = auth.uid()
  );
$$;

create or replace function public.is_workspace_admin(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = ws_id
      and wm.user_id = auth.uid()
      and wm.role in ('owner', 'admin')
  );
$$;

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invitations enable row level security;
alter table public.tasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.notifications enable row level security;

-- Profiles: users can view their own profile and teammates in shared workspaces
create policy "profiles_select_self_or_teammates"
  on public.profiles for select
  using (
    id = auth.uid()
    or exists (
      select 1
      from public.workspace_members wm1
      join public.workspace_members wm2 on wm1.workspace_id = wm2.workspace_id
      where wm1.user_id = auth.uid() and wm2.user_id = profiles.id
    )
  );

create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Workspaces: accessible to members; created by authenticated users; updated/deleted by admins/owners
create policy "workspaces_select_member"
  on public.workspaces for select
  using (public.is_workspace_member(id));

create policy "workspaces_insert_authenticated"
  on public.workspaces for insert
  with check (owner_id = auth.uid());

create policy "workspaces_update_admin"
  on public.workspaces for update
  using (public.is_workspace_admin(id))
  with check (public.is_workspace_admin(id));

create policy "workspaces_delete_owner"
  on public.workspaces for delete
  using (owner_id = auth.uid());

-- Workspace Members: visible to workspace members; managed by admins (or self-joining owner)
create policy "workspace_members_select_member"
  on public.workspace_members for select
  using (public.is_workspace_member(workspace_id));

create policy "workspace_members_insert_admin_or_owner"
  on public.workspace_members for insert
  with check (
    public.is_workspace_admin(workspace_id)
    or (
      user_id = auth.uid()
      and exists (
        select 1 from public.workspaces w
        where w.id = workspace_id and w.owner_id = auth.uid()
      )
    )
  );

create policy "workspace_members_update_admin"
  on public.workspace_members for update
  using (public.is_workspace_admin(workspace_id));

create policy "workspace_members_delete_admin_or_self"
  on public.workspace_members for delete
  using (public.is_workspace_admin(workspace_id) or user_id = auth.uid());

-- Workspace Invitations: managed by workspace admins
create policy "workspace_invitations_select_member"
  on public.workspace_invitations for select
  using (public.is_workspace_member(workspace_id));

create policy "workspace_invitations_insert_admin"
  on public.workspace_invitations for insert
  with check (public.is_workspace_admin(workspace_id) and invited_by = auth.uid());

create policy "workspace_invitations_update_admin"
  on public.workspace_invitations for update
  using (public.is_workspace_admin(workspace_id));

-- Tasks: full collaborative access for non-viewer workspace members
create policy "tasks_select_member"
  on public.tasks for select
  using (public.is_workspace_member(workspace_id));

create policy "tasks_insert_member"
  on public.tasks for insert
  with check (
    public.is_workspace_member(workspace_id)
    and creator_id = auth.uid()
    and exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = tasks.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('owner', 'admin', 'member')
    )
  );

create policy "tasks_update_member"
  on public.tasks for update
  using (
    public.is_workspace_member(workspace_id)
    and exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = tasks.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('owner', 'admin', 'member')
    )
  );

create policy "tasks_delete_creator_or_admin"
  on public.tasks for delete
  using (creator_id = auth.uid() or public.is_workspace_admin(workspace_id));

-- Task Comments: visible and insertable by workspace members
create policy "task_comments_select_member"
  on public.task_comments for select
  using (public.is_workspace_member(workspace_id));

create policy "task_comments_insert_member"
  on public.task_comments for insert
  with check (
    public.is_workspace_member(workspace_id)
    and author_id = auth.uid()
  );

create policy "task_comments_delete_author_or_admin"
  on public.task_comments for delete
  using (author_id = auth.uid() or public.is_workspace_admin(workspace_id));

-- Notifications: strictly scoped to the recipient user
create policy "notifications_select_own"
  on public.notifications for select
  using (user_id = auth.uid());

create policy "notifications_update_own"
  on public.notifications for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "notifications_insert_member"
  on public.notifications for insert
  with check (public.is_workspace_member(workspace_id));

-- ----------------------------------------------------------------------------
-- 6. Supabase Realtime Publication
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    execute 'alter publication supabase_realtime add table public.tasks';
    execute 'alter publication supabase_realtime add table public.task_comments';
    execute 'alter publication supabase_realtime add table public.notifications';
    execute 'alter publication supabase_realtime add table public.workspace_members';
  end if;
exception when duplicate_object then null;
end $$;
