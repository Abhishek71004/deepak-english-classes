create or replace function public.preserve_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.role(), '') = 'service_role' or public.is_admin() then
    return new;
  end if;

  new.role := old.role;
  new.account_status := old.account_status;
  return new;
end;
$$;

create or replace function public.bootstrap_first_admin(p_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin_id uuid;
begin
  if p_email is null or pg_catalog.btrim(p_email) = '' then
    raise exception 'An email address is required.';
  end if;

  if exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'An admin account already exists.';
  end if;

  perform pg_catalog.set_config('request.jwt.claim.role', 'service_role', true);

  update public.profiles
  set role = 'admin',
      account_status = 'active',
      onboarding_completed = true,
      updated_at = pg_catalog.now()
  where role = 'student'
    and email is not null
    and pg_catalog.lower(email) = pg_catalog.lower(pg_catalog.btrim(p_email))
  returning id into admin_id;

  if admin_id is null then
    raise exception 'No student profile was found for that email address.';
  end if;

  return admin_id;
end;
$$;

alter function public.bootstrap_first_admin(text) owner to postgres;
revoke all on function public.bootstrap_first_admin(text) from public, anon, authenticated, service_role;
grant execute on function public.bootstrap_first_admin(text) to postgres;
