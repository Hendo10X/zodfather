"use client"

import { useEffect, useState } from "react"

/**
 * SSR-safe media query hook. Returns `undefined` on the server and first
 * client render to prevent hydration mismatch, then settles to a boolean.
 *
 * Consumers should treat `undefined` as "don't show anything breakpoint-
 * dependent yet" — usually rendered as a blank/loading state.
 */
export function useMediaQuery(query: string): boolean | undefined {
  const [matches, setMatches] = useState<boolean | undefined>(undefined)

  useEffect(() => {
    if (typeof window === "undefined") return
    const mql = window.matchMedia(query)
    const update = () => setMatches(mql.matches)
    update()
    mql.addEventListener("change", update)
    return () => mql.removeEventListener("change", update)
  }, [query])

  return matches
}

/** Tailwind's xl breakpoint = 80rem = 1280px. */
export const DESKTOP_QUERY = "(min-width: 1280px)"
