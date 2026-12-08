import assert from 'node:assert/strict'
import test from 'node:test'
import { isChankyaEnabled } from '../lib/chankya/config.ts'
import {
  CHANKYA_DAILY_LIMIT,
  handleChankyaChat,
} from '../lib/chankya/chat-service.ts'
import { buildChankyaInstructions } from '../lib/chankya/instructions.ts'

const activeStudent = {
  role: 'student',
  account_status: 'active',
  onboarding_completed: true,
  class_level: 6,
  education_board: 'CBSE',
  preferred_language: 'English',
}

function createDependencies(overrides = {}) {
  return {
    authenticate: async () => ({ id: 'student-1' }),
    getProfile: async () => activeStudent,
    hasAccessGrant: async () => true,
    enabled: true,
    configured: true,
    ownsConversation: async () => true,
    getHistory: async () => [],
    consumeDailyQuota: async (_userId, limit) => limit === CHANKYA_DAILY_LIMIT,
    moderate: async () => false,
    generateAnswer: async () => 'A metaphor compares two things directly.',
    createConversation: async () => 'e1c91d31-3564-4b9d-902f-0239f57bd793',
    saveTurn: async () => {},
    ...overrides,
  }
}

function post(body) {
  return new Request('http://localhost/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

test('instructions adapt for class range and profile language', () => {
  const junior = buildChankyaInstructions(activeStudent)
  assert.match(junior, /simple English/)
  assert.match(junior, /Respond in clear English/)

  const senior = buildChankyaInstructions({
    ...activeStudent,
    class_level: 12,
    preferred_language: 'Hinglish',
  })
  assert.match(senior, /detailed academic explanations/)
  assert.match(senior, /Hinglish/)
})

test('AI stays off unless every safety gate is explicitly enabled', () => {
  const enabled = {
    CHANKYA_AI_ENABLED: 'true',
    CHANKYA_AI_PARENTAL_CONSENT_CONFIGURED: 'true',
    CHANKYA_AI_UNDER18_SAFEGUARDS_CONFIGURED: 'true',
    CHANKYA_AI_ZERO_DATA_RETENTION_CONFIGURED: 'true',
  }
  assert.equal(isChankyaEnabled(enabled), true)
  assert.equal(isChankyaEnabled({ ...enabled, CHANKYA_AI_ENABLED: 'false' }), false)
  assert.equal(isChankyaEnabled({ ...enabled, CHANKYA_AI_ZERO_DATA_RETENTION_CONFIGURED: 'false' }), false)
})

test('does not call providers while AI configuration is incomplete', async () => {
  const response = await handleChankyaChat(post({ message: 'What is a metaphor?' }), createDependencies({
    configured: false,
    generateAnswer: async () => { throw new Error('must not run') },
  }))
  assert.equal(response.status, 503)
})

test('rejects oversized requests before parsing or provider access', async () => {
  const request = new Request('http://localhost/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'x'.repeat(9000) }),
  })
  const response = await handleChankyaChat(request, createDependencies({
    authenticate: async () => { throw new Error('must not run') },
  }))
  assert.equal(response.status, 413)
})

test('rejects unauthenticated callers before profile or model access', async () => {
  const response = await handleChankyaChat(post({ message: 'What is a metaphor?' }), createDependencies({
    authenticate: async () => null,
    getProfile: async () => { throw new Error('must not run') },
    generateAnswer: async () => { throw new Error('must not run') },
  }))
  assert.equal(response.status, 401)
})

test('denies unapproved accounts and client-submitted class overrides', async () => {
  const unapproved = await handleChankyaChat(post({ message: 'What is a metaphor?' }), createDependencies({
    getProfile: async () => ({ ...activeStudent, account_status: 'pending_review' }),
    generateAnswer: async () => { throw new Error('must not run') },
  }))
  assert.equal(unapproved.status, 403)

  const noAccessGrant = await handleChankyaChat(post({ message: 'What is a metaphor?' }), createDependencies({
    hasAccessGrant: async () => false,
    generateAnswer: async () => { throw new Error('must not run') },
  }))
  assert.equal(noAccessGrant.status, 403)

  const forgedClass = await handleChankyaChat(post({
    message: 'What is a metaphor?',
    classLevel: 12,
  }), createDependencies())
  assert.equal(forgedClass.status, 400)
})

test('does not access another student conversation', async () => {
  const response = await handleChankyaChat(post({
    message: 'Give me three more examples.',
    conversationId: 'e1c91d31-3564-4b9d-902f-0239f57bd793',
  }), createDependencies({
    ownsConversation: async () => false,
    getHistory: async () => { throw new Error('must not run') },
    generateAnswer: async () => { throw new Error('must not run') },
  }))
  assert.equal(response.status, 404)
})

test('enforces quota and input moderation before generating or persisting answers', async () => {
  const limited = await handleChankyaChat(post({ message: 'What is a metaphor?' }), createDependencies({
    consumeDailyQuota: async () => false,
    generateAnswer: async () => { throw new Error('must not run') },
  }))
  assert.equal(limited.status, 429)

  let saved = false
  const rejected = await handleChankyaChat(post({ message: 'unsafe input' }), createDependencies({
    moderate: async (content) => content === 'unsafe input',
    generateAnswer: async () => { throw new Error('must not run') },
    saveTurn: async () => { saved = true },
  }))
  assert.equal(rejected.status, 422)
  assert.equal(saved, false)
})

test('does not persist unsafe generated answers', async () => {
  let moderationCalls = 0
  let saved = false
  const response = await handleChankyaChat(post({ message: 'What is a metaphor?' }), createDependencies({
    moderate: async () => {
      moderationCalls += 1
      return moderationCalls === 2
    },
    saveTurn: async () => { saved = true },
  }))
  assert.equal(response.status, 502)
  assert.equal(saved, false)
})

test('uses bounded saved history and the authenticated student profile', async () => {
  const previous = [{ role: 'assistant', content: 'A metaphor compares directly.' }]
  let receivedProfile
  let receivedHistory
  let savedTurn
  const response = await handleChankyaChat(post({
    message: 'Give me three more examples.',
    conversationId: 'e1c91d31-3564-4b9d-902f-0239f57bd793',
  }), createDependencies({
    getHistory: async (_id, limit) => {
      assert.equal(limit, 12)
      return previous
    },
    generateAnswer: async (profile, history) => {
      receivedProfile = profile
      receivedHistory = history
      return 'Here are three examples.'
    },
    saveTurn: async (...args) => { savedTurn = args },
  }))

  assert.equal(response.status, 200)
  assert.equal(receivedProfile, activeStudent)
  assert.deepEqual(receivedHistory, previous)
  assert.deepEqual(savedTurn, [
    'e1c91d31-3564-4b9d-902f-0239f57bd793',
    'Give me three more examples.',
    'Here are three examples.',
  ])
})
