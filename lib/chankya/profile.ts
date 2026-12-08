import type { SupabaseClient } from '@supabase/supabase-js'
import type { StudentContext } from './instructions'

export type ChankyaProfile = StudentContext & {
  role: string
  account_status: string
  onboarding_completed: boolean
}

export async function getChankyaProfile(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('role,account_status,onboarding_completed,class_level,education_board,preferred_language')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw new Error('Could not load student profile for Chankya.')
  return data as ChankyaProfile | null
}

export function isEligibleChankyaStudent(profile: ChankyaProfile | null): profile is ChankyaProfile {
  return Boolean(
    profile
      && profile.role === 'student'
      && profile.account_status === 'active'
      && profile.onboarding_completed
      && profile.class_level >= 6
      && profile.class_level <= 12
      && ['CBSE', 'ICSE', 'State Board', 'Other'].includes(profile.education_board)
      && ['English', 'Hindi', 'Hinglish'].includes(profile.preferred_language),
  )
}
