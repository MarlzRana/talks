import { useEffect, useRef } from 'react'

/** While a game is running, Space and → play it instead of changing slide. ↑ always skips to the next slide. */
export function useGameKey(active: boolean, onPress: () => void) {
  const latest = useRef(onPress)
  latest.current = onPress

  useEffect(() => {
    if (!active) return
    const handler = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'ArrowRight') return
      e.preventDefault()
      e.stopImmediatePropagation()
      if (!e.repeat) latest.current()
    }
    window.addEventListener('keydown', handler, true)
    return () => window.removeEventListener('keydown', handler, true)
  }, [active])
}
