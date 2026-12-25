import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { holdMusic } from '@talks/christmas-2026-pub-quiz/lib/music'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import * as cues from '../lib/cues'
import { setWinners, update, useParty } from '../lib/party-store'
import { useGameKey } from '../lib/useGameKey'
import { useTracks } from '../lib/dance-music'
import DancePlayer from './DancePlayer'
import MusicPicker from './MusicPicker'
import PlayerRow from './PlayerRow'
import styles from './party.module.css'

const MOVES = ['Dance Any Way You Like!', 'Dance Like a Penguin!', 'Dance Like Your Shoes Are Full of Jelly!', 'Dance in Slow Motion!', 'Dance Like a Robot!', 'Dance on Tiptoes!', 'Dance Like a Sleepy Bear!', 'Dance With Only Your Arms!', 'Dance Like You’re on the Moon!', 'Dance as Small as You Can!']
const SHORTEST = 7
const LONGEST = 15

export default function FreezeDance({ live }: { live: boolean }) {
  const players = useParty().players.filter((p) => !p.resting)
  const [phase, setPhase] = useState<'ready' | 'dancing' | 'frozen'>('ready')
  const [round, setRound] = useState(0)
  const [out, setOut] = useState<string[]>([])
  const tracks = useTracks()
  const [picking, setPicking] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const ownMusic = tracks.length > 0 && !unavailable
  useEffect(() => setUnavailable(false), [tracks])
  const dancing = players.filter((p) => !out.includes(p.id))
  const winner = players.length > 1 && dancing.length === 1 ? dancing[0] : undefined

  useEffect(() => {
    if (!live || phase !== 'dancing') return
    const id = setTimeout(() => {
      play(cues.freeze)
      setPhase('frozen')
    }, (SHORTEST + Math.random() * (LONGEST - SHORTEST)) * 1000)
    return () => clearTimeout(id)
  }, [live, phase])

  useEffect(() => {
    if (!live) return
    holdMusic(ownMusic || (phase === 'frozen' && !winner))
    return () => holdMusic(false)
  }, [live, phase, winner, ownMusic])

  useEffect(() => {
    if (!live || !winner) return
    play(cues.tada)
    update((p) => setWinners(p, 'freeze', [winner.id]))
  }, [live, winner?.id])

  useGameKey(live && !picking && !winner && phase !== 'dancing', () => {
    if (phase === 'frozen') setRound((r) => r + 1)
    play(cues.letsGo)
    setPhase('dancing')
  })
  // A stray press mid-dance shouldn't leave the game
  useGameKey(live && phase === 'dancing' && !winner, () => {})

  const heading = winner ? `${winner.name} Wins!` : phase === 'ready' ? 'Everybody Up!' : phase === 'frozen' ? 'Freeze!' : MOVES[round % MOVES.length]
  const hint = winner ? 'Press space for the chocolate' : phase === 'ready' ? 'Press space to start the music' : phase === 'frozen' ? 'Tap anyone who wobbled, then press space to dance again' : 'Listen for the music to stop…'

  return (
    <Stage live={live} mood="race">
      <motion.div className={styles.ice} initial={false} animate={{ opacity: phase === 'frozen' && !winner ? 1 : 0 }} transition={{ duration: 0.12 }} aria-hidden />
      <div className={styles.heading}>
        <motion.h1 key={heading} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 16 }}>{heading}</motion.h1>
        <p>{hint}</p>
      </div>
      {live && ownMusic && <DancePlayer tracks={tracks} playing={phase === 'dancing' || !!winner} onUnavailable={() => setUnavailable(true)} />}
      {phase === 'ready' && !picking && (
        <button className={styles.pickMusic} onMouseDown={(e) => e.preventDefault()} onClick={() => setPicking(true)}>{tracks.length ? 'Change Music' : 'Use My Music'}</button>
      )}
      {unavailable && phase === 'ready' && <p className={styles.musicProblem} role="alert">Those links wouldn’t play here, so I’m using the party tune.</p>}
      {picking && <MusicPicker onClose={() => setPicking(false)} />}
      <PlayerRow
        big
        players={players}
        action="tap if they wobbled"
        onTap={(p) => { play(cues.boing); setOut((ids) => (ids.includes(p.id) ? ids.filter((id) => id !== p.id) : [...ids, p.id])) }}
        look={(p) => ({ faded: out.includes(p.id), dancing: !!winner ? winner.id === p.id : phase === 'dancing' && !out.includes(p.id), happy: !out.includes(p.id), badge: out.includes(p.id) ? 'Judge' : undefined })}
      />
    </Stage>
  )
}
