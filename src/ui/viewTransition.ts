import { flushSync } from 'react-dom'

/** Which change is animating. styles/transitions.css picks the animation by this name. */
export type TransitionKind =
  | 'open'
  | 'close'
  | 'next'
  | 'toPlan'
  | 'fromPlan'
  | 'pick'
  | 'unpick'
  | 'sheetOpen'
  | 'sheetClose'

// Runs a state change as a view transition: the browser takes a picture of
// the page before and after the change and animates between them, using the
// view-transition names and animations in styles/transitions.css.
//
// `flushSync` makes React apply the change at once, inside the browser's
// callback, so the "after" picture is the new screen. Where the browser has
// no view transitions, or the person has asked for less motion, the change
// simply happens, without animation.
export function withViewTransition(kind: TransitionKind, update: () => void) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (typeof document.startViewTransition !== 'function' || reduce) {
    update()
    return
  }
  const root = document.documentElement
  root.dataset.transition = kind
  const transition = document.startViewTransition(() => flushSync(update))
  void transition.finished.finally(() => {
    delete root.dataset.transition
  })
}
