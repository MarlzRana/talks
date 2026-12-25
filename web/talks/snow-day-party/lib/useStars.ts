import { useState } from 'react'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import * as cues from './cues'
import { leaders, setWinners, update } from './party-store'
import type { GameId } from './party-store'

/** Stars given by tapping children, at most one each per turn. Tapping again takes it back. */
export function useStars(game: GameId) {
  const [banked, setBanked] = useState<Record<string, number>>({})
  const [now, setNow] = useState<string[]>([])
  const count = (id: string) => (banked[id] ?? 0) + (now.includes(id) ? 1 : 0)

  return {
    now,
    count,
    tap(id: string) {
      play(cues.star)
      setNow((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]))
    },
    /** Keeps this turn's stars and returns whoever is in the lead. */
    bank(final: boolean): string[] {
      const total = Object.fromEntries([...new Set([...Object.keys(banked), ...now])].map((id) => [id, count(id)]))
      setBanked(total)
      setNow([])
      const best = leaders(total, 'high')
      if (final) update((p) => setWinners(p, game, best))
      return best
    },
  }
}
