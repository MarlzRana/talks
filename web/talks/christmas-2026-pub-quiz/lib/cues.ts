import type { IntroSceneName } from '../quiz'
import type { Cue, Voice } from './sound'

// Everything is written in D major pentatonic, so overlapping cues never clash
const SCALE = [0, 2, 4, 7, 9]
export const note = (degree: number) => {
  const octave = Math.floor(degree / SCALE.length)
  return 293.66 * 2 ** (octave + SCALE[degree - octave * SCALE.length]! / 12)
}

export function tone({ ctx, out, now }: Voice, frequency: number, at: number, volume: number, seconds: number, attack = 0.005, type: OscillatorType = 'sine') {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const start = now + at
  osc.type = type
  osc.frequency.value = frequency
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + seconds)
  osc.connect(gain).connect(out)
  osc.start(start)
  osc.stop(start + attack + seconds)
}

export function bell(v: Voice, degree: number, at: number, volume = 0.16) {
  const f = note(degree)
  tone(v, f, at, volume, 1.7)
  tone(v, f * 2.76, at, volume * 0.35, 0.8)
  tone(v, f * 5.4, at, volume * 0.12, 0.3)
}

export function pluck(v: Voice, degree: number, at: number, volume = 0.16) {
  tone(v, note(degree), at, volume, 0.5, 0.003, 'triangle')
  tone(v, note(degree) * 2, at, volume * 0.3, 0.22)
}

export function musicBox(v: Voice, degree: number, at: number, volume = 0.13) {
  tone(v, note(degree) * 2, at, volume, 0.9, 0.002)
  tone(v, note(degree) * 6, at, volume * 0.2, 0.18, 0.002)
}

export function pad(v: Voice, degrees: number[], at: number, volume: number, seconds: number) {
  degrees.forEach((d) => {
    tone(v, note(d) * 0.998, at, volume, seconds, seconds * 0.3)
    tone(v, note(d) * 1.003, at, volume, seconds, seconds * 0.35)
  })
}

export function air({ ctx, out, now }: Voice, at: number, seconds: number, volume: number, from: number, to: number, q = 0.8) {
  const length = Math.ceil(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = q
  const start = now + at
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + seconds)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + seconds * 0.4)
  gain.gain.linearRampToValueAtTime(0, start + seconds)
  source.connect(filter).connect(gain).connect(out)
  source.start(start)
}

export function jingle(v: Voice, at: number, shakes: number, gap = 0.17, volume = 0.05) {
  for (let i = 0; i < shakes; i++) {
    const t = at + i * gap
    const accent = i % 2 ? 0.55 : 1
    air(v, t, 0.09, volume * accent, 7600, 8800, 3)
    ;[4310, 5570, 6830].forEach((f) => tone(v, f, t, volume * 0.16 * accent, 0.16, 0.002))
  }
}

export const swish: Cue = (v) => air(v, 0, 0.42, 0.14, 700, 2600)
export const tick: Cue = (v) => pluck(v, 5, 0, 0.12)
export const timeUp: Cue = (v) => [5, 8, 7, 10].forEach((d, i) => bell(v, d, i * 0.22, 0.2))
export const tap: Cue = (v) => pluck(v, 7, 0, 0.11)
export const putBack: Cue = (v) => [7, 5].forEach((d, i) => pluck(v, d, i * 0.09, 0.1))

export const title: Cue = (v) => {
  jingle(v, 0.1, 12)
  pad(v, [0, 2, 3], 0.2, 0.035, 4)
  ;[5, 7, 8, 10, 12].forEach((d, i) => bell(v, d, 0.5 + i * 0.26, 0.09))
}

export const teams: Cue = (v) => [3, 5, 7].forEach((d, i) => pluck(v, d, 0.25 + i * 0.12, 0.1))

export const jester: Cue = (v) => [10, 8, 9, 7, 8, 5, 7, 10].forEach((d, i) => musicBox(v, d, 0.25 + i * 0.13 + (i % 2) * 0.03, 0.09))

export const allJokersIn: Cue = (v) => {
  ;[0, 2, 3, 5, 7, 8, 10].forEach((d, i) => musicBox(v, d, 0.6 + i * 0.07, 0.1))
  ;[5, 7, 8, 10].forEach((d) => bell(v, d, 1.15, 0.09))
  jingle(v, 1.15, 6, 0.12, 0.035)
}

export const scores: Cue = (v) => [5, 3].forEach((d, i) => pluck(v, d, 0.25 + i * 0.14, 0.08))

export const startLine: Cue = (v) => {
  pad(v, [-5, -2], 0.2, 0.05, 3)
  ;[0, 0, 0].forEach((d, i) => pluck(v, d, 0.4 + i * 0.4, 0.09))
}

const MOTIFS = [
  [5, 7, 10], [10, 8, 5], [5, 10, 8], [7, 5, 8], [8, 10, 7], [5, 5, 10],
  [10, 7, 8], [7, 8, 10], [8, 5, 7], [10, 10, 7], [5, 8, 7], [7, 10, 5],
]
// Plucks fade fastest, so they need more volume to sound as loud as the others
const INSTRUMENTS = [[bell, 0.13], [pluck, 0.26], [musicBox, 0.16]] as const

/** Each team's own three-note signature. */
export const teamSignature = (index: number, at = 0): Cue => (v) => {
  const i = Math.max(index, 0)
  const [instrument, volume] = INSTRUMENTS[i % INSTRUMENTS.length]!
  MOTIFS[i % MOTIFS.length]!.forEach((d, n) => instrument(v, d, at + n * 0.12, volume))
}

export const dealCard = (teamIndex: number): Cue => (v) => {
  air(v, 0, 0.16, 0.12, 1400, 4200)
  teamSignature(teamIndex, 0.18)(v)
}

/** Toboggans run for `seconds`, then the leader's signature plays over a chord. */
export const race = (seconds: number, leaderIndex: number | null): Cue => (v) => {
  air(v, 0, seconds, 0.09, 420, 2400, 0.6)
  jingle(v, 0.1, Math.floor((seconds - 0.2) / 0.13), 0.13, 0.03)
  if (leaderIndex === null) return
  teamSignature(leaderIndex, seconds + 0.1)(v)
  pad(v, [0, 3, 5, 7], seconds + 0.3, 0.03, 2)
}

export const genericQuestion: Cue = (v) => [5, 8].forEach((d, i) => bell(v, d, 0.25 + i * 0.16, 0.08))

export const genericAnswer: Cue = (v) => [0, 3, 5, 7, 10].forEach((d, i) => bell(v, d, 0.45 + i * 0.05, 0.08))

export const introCues: Record<IntroSceneName, Cue> = {
  globe: (v) => {
    air(v, 0.2, 3, 0.04, 300, 1500)
    pad(v, [-5, 0, 3], 0.2, 0.04, 4)
    ;[0, 3, 5, 7, 8, 10, 13].forEach((d, i) => pluck(v, d, 0.5 + i * 0.17, 0.08))
  },
  // Curtains swish apart, then a small fanfare as the masks pop up
  stage: (v) => {
    air(v, 0.3, 1.5, 0.05, 500, 1800)
    ;[3, 5, 7].forEach((d, i) => bell(v, d, 1 + i * 0.15, 0.08))
    pad(v, [0, 3, 5], 1.4, 0.035, 3)
  },
  // Bubbles
  lab: (v) => {
    ;[7, 10, 8, 12, 9, 13, 10, 15].forEach((d, i) => musicBox(v, d, 0.3 + i * 0.16 + (i % 3) * 0.04, 0.06))
    pad(v, [-3, 0, 4], 0.3, 0.035, 3.5)
  },
  // Houses pop up one by one, then the clock chimes
  street: (v) => {
    ;[0, 2, 3, 5, 7].forEach((d, i) => pluck(v, d, 0.2 + i * 0.12, 0.11))
    ;[5, 3, 4, 0].forEach((d, i) => bell(v, d, 1.1 + i * 0.32, 0.09))
  },
  // Baubles appear, then the star lands
  tree: (v) => {
    jingle(v, 0.1, 8, 0.15, 0.035)
    ;[5, 7, 8, 10, 7, 8, 10, 12].forEach((d, i) => musicBox(v, d, 0.9 + i * 0.12, 0.07))
    ;[5, 8, 10, 12].forEach((d) => bell(v, d, 2.2, 0.08))
  },
}

export const bonusRound: Cue = (v) => {
  ;[0, 3, 0, 5].forEach((d, i) => pluck(v, d, 0.25 + i * 0.16, 0.13))
  ;[5, 8, 10].forEach((d) => bell(v, d, 0.95, 0.09))
}

export const newThought: Cue = (v) => [8, 7].forEach((d, i) => musicBox(v, d, 0.2 + i * 0.12, 0.08))

export const thoughtRevealed: Cue = (v) => {
  pluck(v, 3, 0, 0.12)
  ;[5, 8, 10].forEach((d) => bell(v, d, 0.12, 0.08))
}

export const drumroll: Cue = (v) => {
  for (let i = 0; i < 18; i++) pluck(v, i % 2 ? -5 : -4, 0.3 + i * 0.09, 0.03 + i * 0.004)
  pad(v, [-5, 0, 3], 0.3, 0.03, 2.5)
}

/** Third, second, then first place, each grander than the last. */
export const podiumPlace = (step: number, teamIndex: number | null): Cue => (v) => {
  air(v, 0, 0.5, 0.08, 500, 2200)
  if (teamIndex !== null) teamSignature(teamIndex, 0.55)(v)
  if (step < 3) return pad(v, [0, 3, 5], 0.6, 0.035, 2)
  ;[0, 2, 3, 5, 7, 8, 10, 12].forEach((d, i) => musicBox(v, d, 1 + i * 0.07, 0.09))
  ;[0, 3, 5, 7, 10].forEach((d) => bell(v, d, 1.6, 0.11))
  jingle(v, 1.6, 10, 0.14, 0.04)
  pad(v, [0, 3, 5, 7], 1.6, 0.04, 3.5)
}
