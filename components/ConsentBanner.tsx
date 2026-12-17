'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { enableClarity } from '@/lib/utils/clarity'

const CONSENT_KEY = 'analytics_consent'
const CONSENT_EVENT = 'consent-change'

function subscribe(callback: () => void): () => void {
  window.addEventListener('storage', callback)
  window.addEventListener(CONSENT_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(CONSENT_EVENT, callback)
  }
}

function getSnapshot(): string {
  try {
    return localStorage.getItem(CONSENT_KEY) ?? ''
  } catch {
    return ''
  }
}

export default function ConsentBanner() {
  const consent = useSyncExternalStore(subscribe, getSnapshot, () => '')
  const visible = consent !== 'granted' && consent !== 'denied'

  const refuse = useCallback(() => {
    try {
      localStorage.setItem(CONSENT_KEY, 'denied')
    } catch {}
    window.dispatchEvent(new Event(CONSENT_EVENT))
  }, [])

  const accept = useCallback(() => {
    try {
      localStorage.setItem(CONSENT_KEY, 'granted')
    } catch {}
    window.dispatchEvent(new Event(CONSENT_EVENT))
    void enableClarity()
  }, [])

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label="Consentement analytics"
      className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-between rounded-lg bg-white/95 p-3 shadow-lg dark:bg-zinc-900/95"
    >
      <div className="mr-4 text-sm text-zinc-900 dark:text-zinc-100">
        J&apos;utilise Microsoft Clarity pour analyser l&apos;utilisation du
        site. Accepter activera l&apos;analyse.
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-md bg-zinc-100 px-3 py-1 text-sm text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100"
          onClick={refuse}
        >
          Refuser
        </button>
        <button
          type="button"
          className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
          onClick={accept}
        >
          Accepter
        </button>
      </div>
    </div>
  )
}
