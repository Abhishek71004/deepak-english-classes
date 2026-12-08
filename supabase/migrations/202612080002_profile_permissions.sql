grant usage on schema public to authenticated;

revoke all on table public.profiles from authenticated;

grant select on table public.profiles to authenticated;
grant update (
  display_name,
  class_level,
  education_board,
  preferred_language,
  onboarding_completed,
  updated_at
) on table public.profiles to authenticated;
