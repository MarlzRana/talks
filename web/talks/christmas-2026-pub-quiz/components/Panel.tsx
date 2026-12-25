import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import styles from './quiz.module.css'

interface PanelProps {
  title: string
  aside?: ReactNode
  children: ReactNode
}

export default function Panel({ title, aside, children }: PanelProps) {
  // Space on a focused button should press it rather than advance the deck
  const keepSpaceOnButtons = (e: KeyboardEvent) => {
    if (e.key === ' ' && e.target instanceof HTMLButtonElement) e.stopPropagation()
    if (e.key === 'Escape' && e.target instanceof HTMLInputElement) e.target.blur()
  }

  // Selecting text shouldn't swipe the deck. Buttons must still reach the swipe handler, which cancels clicks it never saw start
  const keepDragsInInputs = (e: PointerEvent) => {
    if (e.target instanceof HTMLInputElement) e.stopPropagation()
  }

  return (
    <section className={styles.panel} onKeyDown={keepSpaceOnButtons} onPointerDown={keepDragsInInputs}>
      <header className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>{title}</h2>
        {aside && <span className={styles.aside}>{aside}</span>}
      </header>
      {children}
    </section>
  )
}
