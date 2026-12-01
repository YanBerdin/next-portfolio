'use client'
import React, { useSyncExternalStore } from 'react'
import { IconCloudComp } from './IconCloudComp'

const subscribeToNothing = (): (() => void) => () => {}

export default function IconCloudClient() {
  // false during SSR and hydration, true once rendered on the client
  const isClientRendered = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )

  if (!isClientRendered) return null

  return <IconCloudComp />
}
