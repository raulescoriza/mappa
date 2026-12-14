import { useSyncExternalStore } from 'react'

// True while the CSS media query matches, and React re-renders when that
// changes (a phone turned sideways, a window made wider). Most layout lives in
// the CSS (src/ui/styles/); this is only for the few places where the markup itself differs,
// such as Easier / Harder as tabs on a phone and side by side on desktop.
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}

// The same breakpoint as the 768 px media queries in styles/.
export const WIDE = '(min-width: 768px)'
