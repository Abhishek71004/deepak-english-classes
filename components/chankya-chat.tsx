'use client'

import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { BrainCircuit, LoaderCircle, Plus, Send, Sparkles } from 'lucide-react'

type Conversation = {
  id: string
  title: string
  updated_at: string
}

type Message = {
  id?: string
  role: 'user' | 'assistant'
  content: string
  created_at?: string
}

type Props = {
  classLevel: number
  preferredLanguage: 'English' | 'Hindi' | 'Hinglish'
  enabled: boolean
  accessApproved: boolean
}

const suggestions = [
  'What is a metaphor?',
  'What is the difference between a simile and a metaphor?',
  'Explain the present perfect tense with examples.',
]

async function getErrorMessage(response: Response) {
  const result = await response.json().catch(() => null) as { message?: string } | null
  return result?.message || 'Chankya could not complete that request. Please try again.'
}

export function ChankyaChat({ classLevel, preferredLanguage, enabled, accessApproved }: Props) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [error, setError] = useState('')
  const messagesEnd = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    let cancelled = false

    async function loadRecentConversation() {
      if (!accessApproved) {
        setLoadingHistory(false)
        return
      }

      try {
        const response = await fetch('/api/ai/conversations', { cache: 'no-store' })
        if (!response.ok) throw new Error(await getErrorMessage(response))
        const result = await response.json() as { conversations: Conversation[] }
        if (cancelled) return
        const items = result.conversations ?? []
        setConversations(items)
        if (items[0]) {
          const historyResponse = await fetch(
            `/api/ai/conversations?conversationId=${encodeURIComponent(items[0].id)}`,
            { cache: 'no-store' },
          )
          if (!historyResponse.ok) throw new Error(await getErrorMessage(historyResponse))
          const history = await historyResponse.json() as { messages: Message[] }
          if (!cancelled) {
            setConversationId(items[0].id)
            setMessages(history.messages ?? [])
          }
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'Conversation history could not be loaded.')
        }
      } finally {
        if (!cancelled) setLoadingHistory(false)
      }
    }

    void loadRecentConversation()
    return () => { cancelled = true }
  }, [accessApproved])

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  async function openConversation(item: Conversation) {
    setError('')
    setLoadingHistory(true)
    try {
      const response = await fetch(
        `/api/ai/conversations?conversationId=${encodeURIComponent(item.id)}`,
        { cache: 'no-store' },
      )
      if (!response.ok) throw new Error(await getErrorMessage(response))
      const result = await response.json() as { messages: Message[] }
      setConversationId(item.id)
      setMessages(result.messages ?? [])
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Conversation history could not be loaded.')
    } finally {
      setLoadingHistory(false)
    }
  }

  function startNewChat() {
    setConversationId(null)
    setMessages([])
    setDraft('')
    setError('')
    inputRef.current?.focus()
  }

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (!message || busy || !enabled) return

    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, ...(conversationId ? { conversationId } : {}) }),
      })
      if (!response.ok) throw new Error(await getErrorMessage(response))
      const result = await response.json() as { conversationId: string; messages: Message[] }
      setConversationId(result.conversationId)
      setMessages((current) => [...current, ...result.messages])
      setDraft('')
      setConversations((current) => {
        const existing = current.filter((item) => item.id !== result.conversationId)
        return [
          {
            id: result.conversationId,
            title: result.messages[0]?.content.slice(0, 80) || 'New chat',
            updated_at: new Date().toISOString(),
          },
          ...existing,
        ].slice(0, 30)
      })
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Chankya could not complete that request. Please try again.')
    } finally {
      setBusy(false)
      inputRef.current?.focus()
    }
  }

  return (
    <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#183b32] text-[#e8b04d]">
            <BrainCircuit className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#b68a35]">English learning companion</p>
            <h1 className="text-2xl font-bold text-[#183b32]">Chankya AI</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-[#f7f8f5] px-4 py-2 text-sm font-bold text-[#183b32]">Class {classLevel}</span>
          <button
            type="button"
            onClick={startNewChat}
            disabled={busy || loadingHistory}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New chat
          </button>
        </div>
      </header>

      <div className="grid min-h-[620px] lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="border-b border-slate-100 bg-[#fbfcfa] p-4 lg:border-b-0 lg:border-r">
          <p className="px-2 pb-3 text-xs font-bold uppercase tracking-[.14em] text-slate-400">Recent conversations</p>
          <div className="grid gap-1">
            {conversations.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => void openConversation(item)}
                disabled={busy || loadingHistory}
                className={`truncate rounded-xl px-3 py-2.5 text-left text-sm ${
                  conversationId === item.id ? 'bg-[#183b32] font-bold text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.title}
              </button>
            ))}
            {!loadingHistory && conversations.length === 0 && (
              <p className="px-2 py-2 text-sm text-slate-400">Your saved chats will appear here.</p>
            )}
          </div>
        </aside>

        <div className="flex min-h-[620px] min-w-0 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-7" aria-live="polite">
            {loadingHistory && (
              <p className="text-sm text-slate-500">Loading your conversation history…</p>
            )}
            {!loadingHistory && messages.length === 0 && (
              <div className="mx-auto max-w-2xl py-8">
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#fff4df] text-[#b68a35]">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="text-2xl font-bold text-[#183b32]">Hello! I’m Chankya.</h2>
                <p className="mt-3 max-w-xl leading-7 text-slate-600">
                  Ask me about English grammar, vocabulary, reading, or writing. I’ll tailor explanations for Class {classLevel} and use {preferredLanguage} as your preferred explanation language.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {suggestions.map((suggestion) => (
                    <button
                      type="button"
                      key={suggestion}
                      disabled={!enabled || busy}
                      onClick={() => setDraft(suggestion)}
                      className="rounded-full border border-slate-200 px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:border-[#b68a35] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <article
                key={message.id ?? `${message.role}-${index}`}
                className={`max-w-[90%] rounded-2xl px-4 py-3.5 sm:max-w-[82%] ${
                  message.role === 'user'
                    ? 'ml-auto bg-[#183b32] text-white'
                    : 'bg-[#f7f8f5] text-slate-800'
                }`}
              >
                <p className={`mb-2 text-xs font-bold uppercase tracking-wide ${message.role === 'user' ? 'text-white/65' : 'text-[#b68a35]'}`}>
                  {message.role === 'user' ? 'You' : 'Chankya'}
                </p>
                {message.role === 'assistant' ? (
                  <div className="text-sm leading-7 [&_a]:text-[#245dbd] [&_a]:underline [&_code]:rounded [&_code]:bg-white [&_code]:px-1 [&_code]:py-0.5 [&_li]:ml-5 [&_li]:list-disc [&_ol]:my-2 [&_p]:mb-3 [&_p:last-child]:mb-0 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-white [&_pre]:p-3 [&_strong]:font-bold [&_ul]:my-2">
                    <ReactMarkdown
                      components={{
                        a: ({ href, children }) => (
                          <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap text-sm leading-7">{message.content}</p>
                )}
              </article>
            ))}

            {busy && (
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500" role="status">
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                Chankya is preparing an answer…
              </div>
            )}
            <div ref={messagesEnd} />
          </div>

          {error && <p role="alert" className="mx-5 mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 sm:mx-7">{error}</p>}

          {!enabled && (
            <p role="status" className="mx-5 mb-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900 sm:mx-7">
              {accessApproved
                ? 'AI access is off until parental-consent controls, under-18 safeguards, and formal Zero Data Retention arrangements are configured and verified.'
                : 'Chankya is limited to accounts approved by the institute. Contact the institute if you believe your account should have access.'}
            </p>
          )}

          <form onSubmit={sendMessage} className="border-t border-slate-100 p-4 sm:p-6">
            <label htmlFor="chankya-message" className="sr-only">Your English question</label>
            <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-white p-2 focus-within:border-[#b68a35] focus-within:ring-2 focus-within:ring-[#e8b04d]/25">
              <textarea
                ref={inputRef}
                id="chankya-message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={enabled ? 'Ask an English question…' : 'Chankya is currently disabled'}
                rows={2}
                maxLength={1200}
                disabled={!enabled || busy || loadingHistory}
                className="max-h-40 min-h-12 flex-1 resize-y border-0 bg-transparent px-3 py-2 text-sm leading-6 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
              />
              <button
                type="submit"
                disabled={!enabled || busy || loadingHistory || !draft.trim()}
                aria-label={busy ? 'Sending question' : 'Send question'}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#183b32] text-white hover:bg-[#265044] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-right text-xs text-slate-400">{draft.length}/1200 · Explain in {preferredLanguage}</p>
          </form>
        </div>
      </div>
    </section>
  )
}
