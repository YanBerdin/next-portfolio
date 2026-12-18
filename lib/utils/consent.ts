'use client'

import { useSyncExternalStore } from 'react'

export const CONSENT_KEY = 'analytics_consent'
export const CONSENT_EVENT = 'consent-change'
export const CONSENT_BANNER_ID = 'consent-banner'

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

function getServerSnapshot(): string {
  return ''
}

export function useConsent(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function useConsentBannerVisible(): boolean {
  const consent = useConsent()
  return consent !== 'granted' && consent !== 'denied'
}
