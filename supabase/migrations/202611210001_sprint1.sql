create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    display_name text,
    email text,
    role text not null default 'student' check (
        role in ('student', 'teacher', 'admin')
    ),
    class_level smallint check (class_level between 6 and 12),
    education_board text check (
        education_board in (
            'CBSE',
            'ICSE',
            'State Board',
            'Other'
        )
    ),
    preferred_language text check (
        preferred_language in (
            'English',
            'Hindi',
            'Hinglish'
        )
    ),
    account_status text not null default 'pending_review' check (
        account_status in (
            'pending_review',
            'active',
            'suspended'
        )
    ),
    onboarding_completed boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.admission_enquiries (
    id uuid primary key default gen_random_uuid (),
    guardian_name text not null,
    phone text not null,
    email text,
    class_level smallint not null check (class_level between 6 and 12),
    education_board text not null check (
        education_board in (
            'CBSE',
            'ICSE',
            'State Board',
            'Other'
        )
    ),
    message text,
    consent_at timestamptz not null,
    created_at timestamptz not null default now(),
    status text not null default 'new' check (
        status in ('new', 'contacted', 'closed')
    )
);

create index if not exists profiles_account_status_idx on public.profiles (account_status);

create index if not exists admission_enquiries_created_at_idx on public.admission_enquiries (created_at desc);

create index if not exists admission_enquiries_status_idx on public.admission_enquiries (status);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, email, role, account_status)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    'student',
    'pending_review'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

alter table public.admission_enquiries enable row level security;

revoke all on public.admission_enquiries from anon, authenticated;

revoke all on public.profiles from anon;

drop policy if exists "Users read own profile" on public.profiles;

create policy "Users read own profile" on public.profiles for
select using (auth.uid () = id);

drop policy if exists "Users update own profile" on public.profiles;

create policy "Users update own profile" on public.profiles for
update using (auth.uid () = id)
with
    check (
        auth.uid () = id
        and role = 'student'
        and account_status in (
            'pending_review',
            'active',
            'suspended'
        )
    );

drop policy if exists "Admins read profiles" on public.profiles;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin () from public, anon;

grant execute on function public.is_admin () to authenticated;

create policy "Admins read profiles" on public.profiles for
select using (public.is_admin ());

create or replace function public.preserve_profile_privileges()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.is_admin() then
    return new;
  end if;

  new.role := old.role;
  new.account_status := old.account_status;
  return new;
end;
$$;

revoke all on function public.preserve_profile_privileges ()
from public, anon, authenticated;

drop trigger if exists preserve_profile_privileges on public.profiles;

create trigger preserve_profile_privileges
before update on public.profiles
for each row execute function public.preserve_profile_privileges();

-- Admission enquiries are write/read only through a service-authorized server endpoint.
-- Public anonymous and ordinary authenticated access is intentionally denied.