'use client'
import { useClarity, enableClarity } from '@/lib/utils/clarity'
import { useEffect } from 'react'

export default function ClientClarity() {
  useClarity()

  useEffect(() => {
    try {
      window.__enableClarity = enableClarity
    } catch {}
  }, [])

  return null
}
