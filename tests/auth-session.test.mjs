import assert from 'node:assert/strict'
import test from 'node:test'
import { isAuthSessionMissingError } from '../lib/supabase/server.ts'

test('identifies an absent Supabase session without masking other auth errors', () => {
  const missingSession = new Error('Auth session missing!')
  missingSession.name = 'AuthSessionMissingError'

  assert.equal(isAuthSessionMissingError(missingSession), true)
  assert.equal(isAuthSessionMissingError(new Error('Network request failed')), false)
  assert.equal(isAuthSessionMissingError(null), false)
})
