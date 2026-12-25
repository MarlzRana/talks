import { useEffect, useRef } from 'react'
import { play } from './sound'
import type { Cue } from './sound'

/** Plays a sound when a slide moves forward a step, but not when it first appears or steps back. */
export function useStepCue(step: number, live: boolean, cueFor: (step: number) => Cue) {
  const previous = useRef(step)
  const latest = useRef(cueFor)
  latest.current = cueFor

  useEffect(() => {
    const forward = step > previous.current
    previous.current = step
    if (live && forward) return play(latest.current(step))
  }, [step, live])
}
