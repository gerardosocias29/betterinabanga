import {
  Check,
  Copy,
  ExternalLink,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import logoMark from '../assets/logo-1x1.png'
import {
  answerInabangaQuestion,
  defaultSuggestions,
  type AssistantSource,
} from '../lib/inabangaAssistant'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  timestamp: string
  sources?: AssistantSource[]
  followUp?: string
  query?: string
}

function nowTime() {
  return new Intl.DateTimeFormat('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date())
}

function getThinkingLabel(query: string) {
  const q = query.toLowerCase()
  if (/(hotline|emergency|mdrrmo|bfp|pnp|tarsier|boheco|fire|police)/.test(q)) {
    return 'Checking emergency hotlines…'
  }
  if (/(barangay|captain|punong|sk |kagawad|population|census)/.test(q)) {
    return 'Looking up Inabanga records…'
  }
  if (/(mayor|vice|official|councilor|sb )/.test(q)) {
    return 'Checking municipal officials…'
  }
  if (/(gaa|budget|project|revenue|philgeps|coa)/.test(q)) {
    return 'Scanning transparency data…'
  }
  return 'Checking Better Inabanga…'
}

export function InabangaAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [thinkingLabel, setThinkingLabel] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [openSourcesId, setOpenSourcesId] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
      inputRef.current?.focus()
    }
  }, [open, messages.length, thinkingLabel])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  function submitQuestion(raw: string) {
    const q = raw.trim()
    if (!q || thinkingLabel) return
    const ts = nowTime()
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
      timestamp: ts,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setThinkingLabel(getThinkingLabel(q))

    timerRef.current = window.setTimeout(() => {
      const reply = answerInabangaQuestion(q)
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: reply.text,
        timestamp: nowTime(),
        sources: reply.sources,
        query: q,
        ...(reply.followUp ? { followUp: reply.followUp } : {}),
      }
      setMessages((prev) => [...prev, botMsg])
      setThinkingLabel(null)
      timerRef.current = null
    }, 450)
  }

  function resetChat() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setThinkingLabel(null)
    setMessages([])
    setOpenSourcesId(null)
    inputRef.current?.focus()
  }

  async function copyMessage(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1500)
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      {open ? (
        <section
          role="dialog"
          aria-label="Inabanga Assistant"
          className="flex h-[min(36rem,calc(100dvh-5.5rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-2xl"
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-2 border-b border-line bg-surface px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src={logoMark}
                alt="Better Inabanga"
                className="size-8 shrink-0 rounded-full object-contain bg-white p-0.5 ring-1 ring-line"
              />
              <div className="min-w-0">
                <h2 className="truncate text-sm font-extrabold text-ink-950">Inabanga Assistant</h2>
                <p className="truncate text-[10px] font-medium text-ink-500">Grounded in local records</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                title="New chat"
                aria-label="New chat"
                className="inline-flex size-8 items-center justify-center rounded-lg text-ink-600 transition hover:bg-white hover:text-brand-700"
              >
                <Plus aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
                className="inline-flex size-8 items-center justify-center rounded-lg text-ink-600 transition hover:bg-white hover:text-ink-950"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-brand-50/70 p-4 text-sm leading-6 text-ink-700">
                  <p className="font-bold text-ink-950">Maayong adlaw! 👋</p>
                  <p className="mt-1 text-xs leading-5 text-ink-600">
                    Ask me about Inabanga’s 50 barangays, officials, emergency hotlines, services, population, or GAA projects.
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
                    Suggested questions
                  </p>
                  <div className="flex flex-col gap-2">
                    {defaultSuggestions.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => submitQuestion(prompt)}
                        className="rounded-2xl border border-line bg-white px-3.5 py-2.5 text-left text-xs font-semibold text-ink-800 transition hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-800"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex flex-col items-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-50 px-3.5 py-2.5 text-sm leading-6 text-ink-900">
                      {msg.text}
                    </div>
                    <span className="mt-1 text-[10px] font-medium text-ink-400">{msg.timestamp}</span>
                  </div>
                ) : (
                  <div key={msg.id} className="space-y-2.5">
                    <div className="whitespace-pre-line text-sm leading-6 text-ink-800">{msg.text}</div>

                    {/* Action bar */}
                    <div className="flex flex-wrap items-center gap-2">
                      {msg.sources && msg.sources.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setOpenSourcesId((cur) => (cur === msg.id ? null : msg.id))}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-700"
                        >
                          <img src={logoMark} alt="" className="size-3.5 rounded-full object-contain" />
                          Sources ({msg.sources.length})
                        </button>
                      ) : null}

                      <div className="inline-flex items-center gap-0.5 rounded-full border border-line bg-surface px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => void copyMessage(msg.id, msg.text)}
                          title="Copy answer"
                          aria-label="Copy answer"
                          className="inline-flex size-6 items-center justify-center rounded-full text-ink-600 transition hover:bg-white hover:text-brand-700"
                        >
                          {copiedId === msg.id ? (
                            <Check aria-hidden="true" className="size-3.5 text-brand-700" />
                          ) : (
                            <Copy aria-hidden="true" className="size-3.5" />
                          )}
                        </button>
                        {msg.query ? (
                          <button
                            type="button"
                            onClick={() => submitQuestion(msg.query!)}
                            title="Refresh answer"
                            aria-label="Refresh answer"
                            className="inline-flex size-6 items-center justify-center rounded-full text-ink-600 transition hover:bg-white hover:text-brand-700"
                          >
                            <RotateCcw aria-hidden="true" className="size-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {openSourcesId === msg.id && msg.sources ? (
                      <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-surface p-2">
                        {msg.sources.map((src) =>
                          src.external ? (
                            <a
                              key={src.href}
                              href={src.href}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-line transition hover:ring-brand-300"
                            >
                              {src.label}
                              <ExternalLink aria-hidden="true" className="size-3" />
                            </a>
                          ) : (
                            <Link
                              key={src.href}
                              to={src.href}
                              viewTransition
                              onClick={() => setOpen(false)}
                              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-line transition hover:ring-brand-300"
                            >
                              {src.label}
                            </Link>
                          ),
                        )}
                      </div>
                    ) : null}

                    {msg.followUp ? (
                      <button
                        type="button"
                        onClick={() => submitQuestion(msg.followUp!)}
                        className="w-full rounded-2xl border border-line bg-white px-3.5 py-2.5 text-left text-xs font-semibold text-ink-800 transition hover:border-brand-300 hover:text-brand-700"
                      >
                        {msg.followUp}
                      </button>
                    ) : null}
                  </div>
                ),
              )
            )}
            {thinkingLabel ? (
              <div className="flex items-center gap-2.5 py-1 text-sm text-ink-500" role="status" aria-live="polite">
                <span className="relative inline-flex size-7 shrink-0 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 animate-ping rounded-full bg-brand-400/35"
                  />
                  <img
                    src={logoMark}
                    alt=""
                    className="relative size-6 rounded-full bg-white object-contain p-0.5 ring-1 ring-brand-200"
                  />
                </span>
                <span className="font-medium">{thinkingLabel}</span>
                <span aria-hidden="true" className="inline-flex gap-0.5">
                  <span className="size-1 animate-bounce rounded-full bg-brand-600 [animation-delay:0ms]" />
                  <span className="size-1 animate-bounce rounded-full bg-brand-600 [animation-delay:150ms]" />
                  <span className="size-1 animate-bounce rounded-full bg-brand-600 [animation-delay:300ms]" />
                </span>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              submitQuestion(input)
            }}
            className="border-t border-line bg-white px-3 py-2.5"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    submitQuestion(input)
                  }
                }}
                placeholder="Ask me about Inabanga..."
                className="max-h-24 min-h-10 flex-1 resize-none rounded-2xl border border-line bg-surface px-3.5 py-2 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-700 text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-ink-200 disabled:text-ink-400"
              >
                <Send aria-hidden="true" className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] leading-4 text-ink-400">
              Answers use Better Inabanga’s local records. Do not enter personal or sensitive information.
            </p>
          </form>
        </section>
      ) : null}

      {/* Floating trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close Inabanga Assistant' : 'Open Inabanga Assistant'}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-700 px-4 text-sm font-bold text-white shadow-lg ring-2 ring-white/80 transition hover:-translate-y-0.5 hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        {open ? (
          <>
            <X aria-hidden="true" className="size-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <Sparkles aria-hidden="true" className="size-4 text-accent" />
            <span>Ask Inabanga</span>
          </>
        )}
      </button>
    </div>
  )
}
