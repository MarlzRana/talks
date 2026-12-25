import { useLayoutEffect, useRef } from 'react'
import { animate, motion } from 'motion/react'
import type { Easing } from 'motion/react'
import styles from './rolling-number.module.css'

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]

/** Rolls from its previous value to the next like a mileage counter. Handles whole and half points. */
export default function RollingNumber({ value, seconds, ease }: { value: number; seconds: number; ease: Easing }) {
  const whole = Math.floor(value)
  const shown = useRef(whole)
  const strips = useRef<(HTMLSpanElement | null)[]>([])
  const columns = String(Math.max(whole, Math.ceil(shown.current))).length

  useLayoutEffect(() => {
    const draw = (v: number) => {
      shown.current = v
      strips.current.forEach((strip, place) => {
        if (!strip) return
        const unit = 10 ** place
        // Higher digits only turn while the ones below them pass from 9 to 0
        const turning = Math.max(0, (v % unit) - (unit - 1))
        const position = place === 0 ? v % 10 : (Math.floor(v / unit) % 10) + turning
        strip.style.transform = `translateY(${-position * 100 / DIGITS.length}%)`
        strip.style.opacity = place === 0 ? '1' : String(Math.min(1, Math.max(0, v - unit + 1)))
      })
    }
    draw(shown.current)
    if (shown.current === whole) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return draw(whole)
    const controls = animate(shown.current, whole, { duration: seconds, ease, onUpdate: draw, onComplete: () => draw(whole) })
    return () => controls.stop()
  }, [whole, columns])

  const half = value % 1 !== 0
  return (
    <span className={styles.number} role="img" aria-label={String(value)}>
      {Array.from({ length: columns }, (_, i) => columns - 1 - i).map((place) => (
        <span key={place} className={styles.column}>
          <span ref={(el) => { strips.current[place] = el }} className={styles.strip}>
            {DIGITS.map((d, i) => <span key={i}>{d}</span>)}
          </span>
        </span>
      ))}
      <motion.span className={styles.half} initial={false} animate={{ width: half ? 'auto' : 0, opacity: half ? 1 : 0 }} transition={{ duration: 0.35, delay: half ? seconds * 0.8 : 0 }}>
        .5
      </motion.span>
    </span>
  )
}
