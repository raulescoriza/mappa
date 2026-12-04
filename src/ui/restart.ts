import { createContext } from 'react'

/**
 * "Start over" for the screens inside the question panel. The body stage
 * provides it (it owns the confirmation dialog), and `Screen` shows the link
 * when it is there. A context saves passing the same prop through every
 * screen.
 */
export const RestartContext = createContext<(() => void) | null>(null)
