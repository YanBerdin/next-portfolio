'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useEffect, useRef, useState, type ReactElement } from 'react'
import type { PortfolioUIMessage } from '@/lib/chat/types'
import { CONSENT_BANNER_ID, useConsentBannerVisible } from '@/lib/utils/consent'

const transport = new DefaultChatTransport({ api: '/api/chat' })

const SUGGESTIONS = [
  'Quel est ton parcours ?',
  'Parle-moi du projet Rouge Cardinal',
  'Quelles sont tes compétences ?',
  'Tu es disponible pour quels contrats ?',
]

interface SourcesPartProps {
  sources: { id: string; title: string }[]
}

function SourcesPart({ sources }: SourcesPartProps): ReactElement | null {
  if (sources.length === 0) return null
  return (
    <div className="mt-2 flex flex-wrap gap-1">
      {sources.map((source) => (
        <span
          key={source.id}
          className="rounded-full border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300"
          title={source.title}
        >
          {source.title}
        </span>
      ))}
    </div>
  )
}

export default function PortfolioChat(): ReactElement {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const { messages, sendMessage, status, stop, error } =
    useChat<PortfolioUIMessage>({ transport })
  const scrollRef = useRef<HTMLDivElement>(null)
  const bannerVisible = useConsentBannerVisible()
  const [bannerHeight, setBannerHeight] = useState(0)

  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, status])

  useEffect(() => {
    if (!bannerVisible) return
    const banner = document.getElementById(CONSENT_BANNER_ID)
    if (!banner) return
    const observer = new ResizeObserver(() => {
      setBannerHeight(banner.getBoundingClientRect().height)
    })
    observer.observe(banner)
    return () => observer.disconnect()
  }, [bannerVisible])

  const chatBottomStyle =
    bannerVisible && bannerHeight > 0
      ? { bottom: bannerHeight + 24 }
      : undefined

  const send = (text: string): void => {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    sendMessage({ text: trimmed })
    setInput('')
  }

  return (
    <div data-clarity-mask="true">
      {open ? (
        <section
          aria-label="Assistant conversationnel du portfolio"
          style={chatBottomStyle}
          className="fixed bottom-4 right-4 z-50 flex h-[min(70vh,560px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/[0.97] shadow-2xl backdrop-blur-xl"
        >
          <header className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-100">
                Assistant de Yan Berdin
              </p>
              <p className="text-xs text-slate-400">
                Parcours, compétences et projets
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer le chat"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </header>

          <div
            ref={scrollRef}
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto px-3 py-3"
          >
            {messages.length === 0 && (
              <div className="space-y-2">
                <p className="text-sm text-slate-400">
                  Bonjour ! Posez vos questions sur le parcours, les compétences
                  ou les projets de Yan Berdin.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => send(suggestion)}
                      className="rounded-full border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500 hover:text-slate-100"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.role === 'user'
                    ? 'flex justify-end'
                    : 'flex justify-start'
                }
              >
                <div
                  className={
                    message.role === 'user'
                      ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-blue-600 px-3 py-2 text-sm text-white'
                      : 'max-w-[85%] rounded-2xl rounded-bl-sm bg-slate-800 px-3 py-2 text-sm text-slate-100'
                  }
                >
                  {message.parts.map((part, index) => {
                    if (part.type === 'text') {
                      return (
                        <p key={index} className="whitespace-pre-wrap">
                          {part.text}
                        </p>
                      )
                    }
                    if (part.type === 'data-sources') {
                      return <SourcesPart key={index} sources={part.data} />
                    }
                    return null
                  })}
                </div>
              </div>
            ))}

            {status === 'submitted' && (
              <p className="text-xs text-slate-500">
                L&apos;assistant réfléchit…
              </p>
            )}
            {error && (
              <p role="alert" className="text-xs text-red-400">
                Une erreur est survenue. Réessayez.
              </p>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              send(input)
            }}
            className="flex items-center gap-2 border-t border-slate-800 px-3 py-2"
          >
            <label htmlFor="portfolio-chat-input" className="sr-only">
              Votre message
            </label>
            <input
              id="portfolio-chat-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Votre question…"
              maxLength={1000}
              autoComplete="off"
              disabled={busy}
              className="min-w-0 flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
            />
            {busy ? (
              <button
                type="button"
                onClick={() => stop()}
                className="rounded-lg bg-slate-700 px-3 py-2 text-sm text-slate-100 hover:bg-slate-600"
              >
                Arrêter
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
              >
                Envoyer
              </button>
            )}
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir le chat avec l'assistant de Yan Berdin"
          aria-expanded={open}
          style={chatBottomStyle}
          className="fixed bottom-4 right-4 z-50 flex h-12 items-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-medium text-white shadow-lg hover:bg-blue-500"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          Poser une question
        </button>
      )}
    </div>
  )
}
