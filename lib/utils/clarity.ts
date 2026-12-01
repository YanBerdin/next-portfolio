'use client'

import { useEffect } from 'react'

// Lazy-init Clarity only when consent is given.
// Export a hook for automatic init when consent exists, and an explicit
// `enableClarity` function that callers (e.g. a consent banner) can use.

const CLARITY_PROJECT_ID = 'slgv50xvaf'
const ANALYTICS_CONSENT_KEY = 'analytics_consent'
const ANALYTICS_CONSENT_GRANTED = 'granted'

interface ClarityQueue {
  (...commandArguments: unknown[]): void
  q?: unknown[][]
}

declare global {
  interface Window {
    clarity?: ClarityQueue
    __enableClarity?: () => Promise<void>
  }
}

// Mirrors the official Clarity loader snippet instead of depending on the
// npm package shape, which guarantees the same runtime behaviour as upstream.
function injectClarityLoader(): void {
  if (typeof window === 'undefined' || window.clarity) return

  const clarityQueue: ClarityQueue = (...commandArguments) => {
    ;(clarityQueue.q = clarityQueue.q || []).push(commandArguments)
  }
  window.clarity = clarityQueue

  const loaderScript = document.createElement('script')
  loaderScript.async = true
  loaderScript.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`
  const firstScript = document.getElementsByTagName('script')[0]
  if (firstScript && firstScript.parentNode) {
    firstScript.parentNode.insertBefore(loaderScript, firstScript)
  }
}

export async function enableClarity(): Promise<void> {
  try {
    if (typeof window !== 'undefined' && !window.clarity) {
      injectClarityLoader()
      try {
        localStorage.setItem(ANALYTICS_CONSENT_KEY, ANALYTICS_CONSENT_GRANTED)
      } catch {}
    }
  } catch {
    // Loader injection failed; swallow error to avoid breaking the app
  }
}

export function useClarity(): void {
  useEffect(() => {
    try {
      const consent = localStorage.getItem(ANALYTICS_CONSENT_KEY)
      if (consent === ANALYTICS_CONSENT_GRANTED) {
        injectClarityLoader()
      }
    } catch {
      // localStorage not available or other error; do nothing
    }
  }, [])
}
