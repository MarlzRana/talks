import type { Cue, Voice } from '@talks/christmas-2026-pub-quiz/lib/sound'

interface Hiss {
  at: number
  seconds: number
  volume: number
  from: number
  to?: number
  q?: number
  attack?: number
  type?: BiquadFilterType
}

function hiss({ ctx, out, now }: Voice, { at, seconds, volume, from, to = from, q = 1, attack = 0.004, type = 'bandpass' }: Hiss) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.Q.value = q
  const gain = ctx.createGain()
  const start = now + at
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + seconds)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds)
  source.connect(filter).connect(gain).connect(out)
  source.start(start)
}

interface Note {
  at: number
  seconds: number
  volume: number
  from: number
  to?: number
  attack?: number
  type?: OscillatorType
  /** Holds full volume until the end instead of dying away */
  held?: boolean
}

function note({ ctx, out, now }: Voice, { at, seconds, volume, from, to = from, attack = 0.004, type = 'sine', held = false }: Note) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const start = now + at
  osc.type = type
  osc.frequency.setValueAtTime(from, start)
  osc.frequency.exponentialRampToValueAtTime(to, start + seconds)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + attack)
  if (held) gain.gain.setValueAtTime(volume, start + seconds * 0.8)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds)
  osc.connect(gain).connect(out)
  osc.start(start)
  osc.stop(start + seconds)
}

const times = (n: number, fn: (i: number) => void) => Array.from({ length: n }, (_, i) => fn(i))

/** Short, scratchy sounds need turning up to seem as loud as long, smooth ones. */
const louder = (amount: number, sound: Cue): Cue => (v) => {
  const gain = v.ctx.createGain()
  gain.gain.value = amount
  gain.connect(v.out)
  sound({ ...v, out: gain })
}

export interface Mystery {
  name: string
  sound: Cue
}

/** Easiest first */
export const MYSTERIES: Mystery[] = [
  {
    name: 'Doorbell',
    sound: (v) => times(2, (n) => [659, 523].forEach((f, i) => [1, 2, 3].forEach((h) => note(v, { at: n * 2 + i * 0.6, seconds: 1.3, volume: 0.3 / h ** 1.6, from: f * h })))),
  },
  {
    name: 'Knock at the Door',
    sound: louder(1.1, (v) => [0, 0.22, 0.44, 1.5, 1.72, 1.94].forEach((at) => {
      note(v, { at, seconds: 0.13, volume: 0.7, from: 190, to: 95 })
      hiss(v, { at, seconds: 0.05, volume: 0.5, from: 900 })
    })),
  },
  {
    name: 'Sleigh Bells',
    sound: louder(2.8, (v) => times(14, (i) => {
      const loud = i % 2 ? 0.5 : 1
      hiss(v, { at: i * 0.22, seconds: 0.13, volume: 0.3 * loud, from: 8200, q: 2.5 })
      ;[4310, 5570, 6830, 7650].forEach((f) => note(v, { at: i * 0.22, seconds: 0.24, volume: 0.05 * loud, from: f }))
    })),
  },
  {
    name: 'Clock',
    sound: louder(2.6, (v) => times(8, (i) => {
      hiss(v, { at: i * 0.5, seconds: 0.035, volume: 0.8, from: i % 2 ? 1900 : 2900, q: 5 })
      note(v, { at: i * 0.5, seconds: 0.05, volume: 0.22, from: i % 2 ? 900 : 1350 })
    })),
  },
  {
    name: 'Bee',
    sound: louder(1.3, (v) => times(3, (i) => {
      const at = i * 1.15
      note(v, { at, seconds: 1.1, volume: 0.1, from: 190, to: 235, attack: 0.25, type: 'sawtooth', held: true })
      note(v, { at, seconds: 1.1, volume: 0.09, from: 197, to: 228, attack: 0.25, type: 'sawtooth', held: true })
    })),
  },
  {
    name: 'Owl',
    sound: louder(0.6, (v) => times(2, (n) => ([[0, 0.28], [0.42, 0.16], [0.66, 0.75]] as const).forEach(([at, seconds]) => {
      note(v, { at: n * 2.2 + at, seconds, volume: 0.36, from: 350, to: 320, attack: 0.06, held: true })
      note(v, { at: n * 2.2 + at, seconds, volume: 0.05, from: 700, to: 640, attack: 0.06, held: true })
      hiss(v, { at: n * 2.2 + at, seconds, volume: 0.06, from: 420, q: 3, attack: 0.06 })
    }))),
  },
  {
    name: 'Steam Train',
    sound: (v) => {
      times(10, (i) => hiss(v, { at: i * 0.27, seconds: 0.2, volume: i % 4 ? 0.3 : 0.5, from: 1100, to: 500, q: 0.7, attack: 0.02 }))
      ;[[2.8, 0.35], [3.3, 1]].forEach(([at, seconds]) => [622, 740, 932].forEach((f) => note(v, { at: at!, seconds: seconds!, volume: 0.13, from: f * 0.97, to: f, attack: 0.05, type: 'triangle', held: true })))
    },
  },
  {
    name: 'Footsteps in Snow',
    sound: louder(4.5, (v) => times(7, (i) => times(6, (n) => hiss(v, { at: i * 0.58 + n * 0.032, seconds: 0.07, volume: 0.42 - n * 0.045, from: 1500 + ((n * 7 + i * 3) % 5) * 420, q: 1.6 })))),
  },
  {
    name: 'Windy Night',
    sound: louder(6, (v) => {
      times(3, (i) => {
        const at = i * 1.35
        hiss(v, { at, seconds: 0.95, volume: 0.6, from: 330, to: 900, q: 9, attack: 0.7 })
        hiss(v, { at: at + 0.75, seconds: 1.2, volume: 0.6, from: 900, to: 300, q: 9, attack: 0.15 })
      })
    }),
  },
  {
    name: 'Crackling Fire',
    sound: louder(3, (v) => {
      times(4, (i) => hiss(v, { at: i * 0.95, seconds: 1.4, volume: 0.13, from: 260, q: 0.6, attack: 0.5 }))
      times(46, (i) => hiss(v, { at: ((i * 0.6180339) % 1) * 4, seconds: 0.012 + (i % 4) * 0.006, volume: 0.25 + (i % 5) * 0.16, from: 1300 + ((i * 7) % 9) * 520, q: 2 }))
    }),
  },
]
