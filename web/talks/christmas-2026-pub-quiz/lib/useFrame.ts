import { useEffect, useRef } from 'react'

/** Calls back every animation frame with seconds since mount. Draws a single still frame under reduced motion. */
export function useFrame(draw: (seconds: number) => void, stillAt = 2) {
  const drawRef = useRef(draw)
  drawRef.current = draw

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      drawRef.current(stillAt)
      return
    }
    let raf = 0
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      drawRef.current((now - start) / 1000)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [stillAt])
}
