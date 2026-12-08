import { isSafeInternalPath } from '@/lib/validation'

export type LoginProfile = {
  role: string
  onboarding_completed: boolean
  class_level: number | null
  education_board: string | null
  preferred_language: string | null
  account_status: string
}

function getStudentHome(profile: LoginProfile) {
  if (!profile.onboarding_completed
    || !profile.class_level
    || !profile.education_board
    || !profile.preferred_language) {
    return '/onboarding'
  }
  if (profile.account_status !== 'active') return '/profile?error=account_status'
  return '/dashboard'
}

export function getPostLoginPath(profile: LoginProfile, next?: string | null) {
  const destination = isSafeInternalPath(next)
  const isDashboardPath = destination === '/dashboard' || destination.startsWith('/dashboard/')

  if (profile.role === 'admin') {
    return isDashboardPath ? '/admin' : destination
  }
  if (destination === '/admin') return getStudentHome(profile)
  if (destination === '/dashboard') return getStudentHome(profile)
  return destination
}
