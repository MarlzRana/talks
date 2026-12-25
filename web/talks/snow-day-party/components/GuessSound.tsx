import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { holdMusic } from '@talks/christmas-2026-pub-quiz/lib/music'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import * as cues from '../lib/cues'
import { MYSTERIES } from '../lib/mystery-sounds'
import { useParty } from '../lib/party-store'
import { useGameKey } from '../lib/useGameKey'
import { useStars } from '../lib/useStars'
import { winText } from '../lib/words'
import MysteryPicture from './MysteryPicture'
import PlayerRow from './PlayerRow'
import styles from './party.module.css'

export default function GuessSound({ live }: { live: boolean }) {
  const players = useParty().players.filter((p) => !p.resting)
  const [turn, setTurn] = useState(-1)
  const [revealed, setRevealed] = useState(false)
  const [winners, setWinners] = useState<string[] | null>(null)
  const [plays, setPlays] = useState(0)
  const stop = useRef(() => {})
  const stars = useStars('sound')
  const current = MYSTERIES[turn]

  const listen = (index: number) => {
    stop.current()
    stop.current = play(MYSTERIES[index]!.sound)
    setPlays((n) => n + 1)
  }

  // The band stays quiet so the mystery sound is all they hear
  useEffect(() => {
    if (!live) return
    holdMusic(!winners)
    return () => holdMusic(false)
  }, [live, winners])
  useEffect(() => () => stop.current(), [])

  useGameKey(live && !winners && players.length > 0, () => {
    if (current && !revealed) {
      stop.current()
      play(cues.tada)
      return setRevealed(true)
    }
    const last = turn === MYSTERIES.length - 1
    const best = stars.bank(last)
    if (last) {
      play(cues.hooray)
      setWinners(best)
    } else {
      setRevealed(false)
      setTurn(turn + 1)
      listen(turn + 1)
    }
  })

  const heading = winners ? winText(players, winners) : !current ? 'Shhh… Listen!' : revealed ? `${current.name}!` : 'What’s That Sound?'
  const hint = winners ? 'Press space for the prize' : !players.length ? 'Add some players first' : !current ? 'Press space for the first sound' : revealed ? 'Tap everyone who got it right, then press space' : 'Hands up to guess, then press space for the answer'

  return (
    <Stage live={live} mood="calm">
      <div className={styles.heading}>
        <motion.h1 key={heading} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>{heading}</motion.h1>
        <p>{hint}</p>
      </div>
      {current && !winners && (
        <div className={styles.star}>
          {revealed ? (
            <motion.span key="answer" initial={{ scale: 0, rotate: -160 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}><MysteryPicture name={current.name} /></motion.span>
          ) : (
            <span key={`box${plays}`} data-move="rattle">
              <svg viewBox="0 0 120 110" overflow="visible" aria-hidden>
                <path d="M14,42 H106 V104 H14Z" fill="#8fa8ff" stroke="#1d1238" strokeWidth="4" strokeLinejoin="round" /><path d="M76,42 H106 V104 H76Z" fill="#7088e0" />
                <path d="M6,24 H114 V44 H6Z" fill="#c9d4ff" stroke="#1d1238" strokeWidth="4" strokeLinejoin="round" />
                <path d="M48,62 C48,48 74,48 74,63 C74,74 60,74 60,84" fill="none" stroke="#fff4df" strokeWidth="9" strokeLinecap="round" /><circle cx="60" cy="96" r="5" fill="#fff4df" />
              </svg>
            </span>
          )}
        </div>
      )}
      {current && !revealed && !winners && <button className={styles.again} onMouseDown={(e) => e.preventDefault()} onClick={() => listen(turn)}>Hear It Again</button>}
      <PlayerRow
        big={!!winners}
        players={players}
        action="tap if they got it right"
        onTap={(p) => revealed && !winners && stars.tap(p.id)}
        look={(p) => {
          const count = stars.count(p.id)
          return { happy: winners ? winners.includes(p.id) : stars.now.includes(p.id), dancing: winners?.includes(p.id), badge: count ? `★ ${count}` : undefined }
        }}
      />
    </Stage>
  )
}
