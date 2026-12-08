type ChankyaEnvironment = Record<string, string | undefined>

const REQUIRED_SAFEGUARDS = [
  'CHANKYA_AI_PARENTAL_CONSENT_CONFIGURED',
  'CHANKYA_AI_UNDER18_SAFEGUARDS_CONFIGURED',
  'CHANKYA_AI_ZERO_DATA_RETENTION_CONFIGURED',
] as const

export function isChankyaEnabled(environment: ChankyaEnvironment = process.env) {
  return environment.CHANKYA_AI_ENABLED === 'true'
    && REQUIRED_SAFEGUARDS.every((name) => environment[name] === 'true')
}

export function hasChankyaServerConfiguration(environment: ChankyaEnvironment = process.env) {
  return Boolean(
    environment.OPENAI_API_KEY
      && environment.OPENAI_MODEL
      && (environment.SUPABASE_SECRET_KEY || environment.SUPABASE_SERVICE_ROLE_KEY)
      && environment.NEXT_PUBLIC_SUPABASE_URL
      && environment.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  )
}
