import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import * as cues from '../lib/cues'
import { leaders, setWinners, update, useParty } from '../lib/party-store'
import { useGameKey } from '../lib/useGameKey'
import Item, { ITEMS } from './Item'
import PlayerRow from './PlayerRow'
import styles from './party.module.css'

/** How many things are on the shelf each round. From the third round on, they also swap places. */
const ROUNDS = [4, 5, 6, 7, 8, 9]
const DARK_SECONDS = 1.7

function shuffle<T>(list: T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

function deal(size: number) {
  const items = shuffle(Object.keys(ITEMS)).slice(0, size)
  return { items, missing: items[Math.floor(Math.random() * size)]! }
}

export default function WhatsMissing({ live }: { live: boolean }) {
  const players = useParty().players.filter((p) => !p.resting)
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState<'look' | 'dark' | 'guess' | 'answer' | 'done'>('look')
  const [{ items, missing }, setShelf] = useState(() => deal(ROUNDS[0]!))
  const [right, setRight] = useState<string[]>([])
  const [stars, setStars] = useState<Record<string, number>>({})
  const winners = phase === 'done' ? leaders(stars, 'high') : []

  useEffect(() => {
    if (!live || phase !== 'dark') return
    const id = setTimeout(() => {
      if (round >= 2) setShelf((s) => ({ ...s, items: shuffle(s.items) }))
      setPhase('guess')
    }, DARK_SECONDS * 1000)
    return () => clearTimeout(id)
  }, [live, phase, round])

  useGameKey(live && phase !== 'done' && players.length > 0, () => {
    if (phase === 'look') {
      play(cues.lightsOut)
      setPhase('dark')
    } else if (phase === 'guess') {
      play(cues.tada)
      setPhase('answer')
    } else if (phase === 'answer') {
      const total = Object.fromEntries(players.map((p) => [p.id, (stars[p.id] ?? 0) + (right.includes(p.id) ? 1 : 0)]))
      setStars(total)
      setRight([])
      if (round === ROUNDS.length - 1) {
        play(cues.hooray)
        update((p) => setWinners(p, 'missing', leaders(total, 'high')))
        setPhase('done')
      } else {
        play(cues.letsGo)
        setShelf(deal(ROUNDS[round + 1]!))
        setRound(round + 1)
        setPhase('look')
      }
    }
  })

  const names = players.filter((p) => winners.includes(p.id)).map((p) => p.name)
  const heading = { look: 'Look Carefully…', dark: 'Lights Out!', guess: 'What’s Missing?', answer: `It Was the ${missing}!`, done: names.length ? `${names.join(' and ')} ${names.length > 1 ? 'Win' : 'Wins'}!` : 'Well Played, Everyone!' }[phase]
  const hint = { look: 'Press space when everyone is ready', dark: 'No peeking!', guess: 'Whisper your answer, then press space', answer: 'Tap everyone who got it right, then press space', done: 'Press space for the chocolate' }[phase]

  return (
    <Stage live={live} mood={phase === 'done' ? 'lobby' : 'thinking'}>
      <div className={styles.heading}>
        <motion.h1 key={heading} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>{heading}</motion.h1>
        <p>{players.length ? hint : 'Add some players first'}</p>
      </div>
      {phase !== 'done' && (
        <ul className={styles.shelf} style={{ '--items': items.length } as React.CSSProperties}>
          {items.map((name, i) => {
            const gone = name === missing && (phase === 'guess' || phase === 'dark')
            return (
              // Keyed by round so new objects always drop in fresh
              <motion.li key={`${round}-${name}`} layout={phase !== 'guess'} initial={{ y: '-60%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: phase === 'look' ? i * 0.07 : 0 }}>
                <AnimatePresence>
                  {!gone && (
                    <motion.span data-found={phase === 'answer' && name === missing} initial={phase === 'answer' ? { scale: 0, rotate: -200 } : false} animate={{ scale: phase === 'answer' && name === missing ? 1.25 : 1, rotate: 0 }} exit={{ scale: 0, transition: { duration: 0.1, delay: 0.7 } }} transition={{ type: 'spring', stiffness: 200, damping: 11 }}>
                      <Item name={name} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.li>
            )
          })}
        </ul>
      )}
      <motion.div className={styles.dark} initial={false} animate={{ opacity: phase === 'dark' ? 1 : 0 }} transition={{ duration: 0.35 }} aria-hidden>
        {[22, 41, 60, 78].map((left, i) => <i key={left} style={{ left: `${left}%`, top: `${[46, 62, 40, 58][i]}%`, animationDelay: `${i * 0.23}s` }} />)}
      </motion.div>
      <PlayerRow
        players={players}
        action="tap if they got it right"
        onTap={(p) => {
          if (phase !== 'answer') return
          play(cues.star)
          setRight((ids) => (ids.includes(p.id) ? ids.filter((id) => id !== p.id) : [...ids, p.id]))
        }}
        look={(p) => {
          const count = (stars[p.id] ?? 0) + (right.includes(p.id) ? 1 : 0)
          return { happy: phase === 'done' ? winners.includes(p.id) : right.includes(p.id), dancing: winners.includes(p.id), badge: count ? `★ ${count}` : undefined }
        }}
      />
    </Stage>
  )
}
