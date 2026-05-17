"use client"

import { DesktopGate } from "@/components/shared/desktop-gate"
import { DESKTOP_QUERY, useMediaQuery } from "@/hooks/use-media-query"

/**
 * Site-wide gate. Shown immediately on mobile/tablet for every route —
 * visitors don't have to tap anything to see the "open on desktop" message.
 *
 * Renders nothing during the first paint to stay SSR-safe, then settles on
 * either the routed children or the gate based on the actual viewport.
 */
export function MobileGuard({ children }: { children: React.ReactNode }) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  if (isDesktop === undefined) {
    return <div className="h-svh bg-background" aria-hidden />
  }
  if (!isDesktop) return <DesktopGate />
  return <>{children}</>
}
