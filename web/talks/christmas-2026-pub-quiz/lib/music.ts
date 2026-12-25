import { useSyncExternalStore } from 'react'
import { note, tone } from './cues'
import { getOutput, onSoundReady, setConductor } from './sound'

const BPM = 104
export const STEP = 60 / BPM / 4
const STEPS_PER_BAR = 16
const BARS = 16
const MUSIC_VOLUME = 0.95
const DUCKED = 0.35
/** Long enough to survive the once-a-second timers browsers give background tabs */
const LOOKAHEAD = 1.5
const OFF_KEY = 'quiz:christmas-2026-pub-quiz:music-off'

export type Mood = 'lobby' | 'thinking' | 'calm' | 'race'
type Layer = 'drums' | 'bass' | 'keys' | 'lead' | 'pulse'
export type Layers = Record<Layer, GainNode>

// One piece throughout: moods only change how loud each layer is
export const MOODS: Record<Mood, Record<Layer, number>> = {
  lobby: { drums: 0.8, bass: 1, keys: 1, lead: 1, pulse: 0 },
  thinking: { drums: 0.45, bass: 0.9, keys: 0.35, lead: 0, pulse: 1 },
  calm: { drums: 0.2, bass: 0.6, keys: 1, lead: 0, pulse: 0 },
  race: { drums: 1.2, bass: 1.1, keys: 0.8, lead: 0.5, pulse: 1 },
}

// Bass note in Hz, then a chord voicing in semitones from D4
const CHORDS = {
  D: [73.42, [-8, -5, 0, 2]],
  Bm: [123.47, [-8, -5, -3, 0]],
  G: [98, [-8, -3, 0, 4]],
  Em: [82.41, [-7, -3, 0, 2]],
  A: [110, [-10, -5, 0, 2]],
} as const
const PROGRESSION = ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'Em', 'A', 'G', 'A', 'Bm', 'D', 'G', 'Em', 'A', 'A'] as const

// Per bar: [step, scale degree]
const MELODY: [number, number][][] = [
  [[0, 5], [3, 4], [6, 3], [10, 4], [14, 2]],
  [[2, 3], [6, 2], [8, 1], [11, 2]],
  [[0, 4], [3, 3], [6, 4], [10, 6]],
  [[2, 5], [6, 6], [10, 3]],
  [[0, 5], [3, 4], [6, 3], [10, 4], [14, 6]],
  [[2, 7], [6, 6], [8, 4], [11, 5]],
  [[0, 6], [4, 4], [6, 3], [10, 2]],
  [[0, 1], [6, 3]],
  [[4, 7], [6, 8], [10, 7]],
  [[4, 6], [6, 7], [10, 6]],
  [[4, 5], [6, 7], [10, 4], [14, 3]],
  [[4, 5]],
  [[4, 7], [6, 8], [10, 9]],
  [[2, 8], [6, 6], [10, 4]],
  [[0, 3], [3, 4], [6, 6], [9, 8]],
  [[0, 6]],
]
const PULSE = [0, 3, 5, 3, 4, 3, 5, 3]

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>()

function hiss(ctx: BaseAudioContext, out: AudioNode, at: number, volume: number, frequency: number, seconds: number) {
  let buffer = noiseBuffers.get(ctx)
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    noiseBuffers.set(ctx, buffer)
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = frequency
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(volume, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds)
  source.connect(filter).connect(gain).connect(out)
  source.start(at, 0, seconds)
}

function kick(ctx: BaseAudioContext, out: AudioNode, at: number) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.frequency.setValueAtTime(130, at)
  osc.frequency.exponentialRampToValueAtTime(48, at + 0.11)
  gain.gain.setValueAtTime(0.28, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22)
  osc.connect(gain).connect(out)
  osc.start(at)
  osc.stop(at + 0.22)
}

export function createLayers(ctx: BaseAudioContext, out: AudioNode, mood: Mood): Layers {
  const layer = (name: Layer) => {
    const gain = ctx.createGain()
    gain.gain.value = MOODS[mood][name]
    gain.connect(out)
    return gain
  }
  return { drums: layer('drums'), bass: layer('bass'), keys: layer('keys'), lead: layer('lead'), pulse: layer('pulse') }
}

export function playStep(ctx: BaseAudioContext, layers: Layers, index: number, gridTime: number) {
  const step = index % STEPS_PER_BAR
  const bar = Math.floor(index / STEPS_PER_BAR) % BARS
  const pass = Math.floor(index / STEPS_PER_BAR / BARS)
  const at = gridTime + (step % 2 ? STEP * 0.16 : 0)
  const [root, voicing] = CHORDS[PROGRESSION[bar]!]
  const voice = (layer: Layer) => ({ ctx, out: layers[layer], now: at })

  if (step === 0 || step === 7 || step === 10) kick(ctx, layers.drums, at)
  if (step === 4 || step === 12) hiss(ctx, layers.drums, at, 0.16, 1900, 0.1)
  hiss(ctx, layers.drums, at, step % 4 === 2 ? 0.05 : 0.02, 7200, 0.05)

  const bass = ({ 0: 1, 6: 1, 10: 1.5, 14: 1 } as Record<number, number>)[step]
  if (bass) tone(voice('bass'), root * bass, 0, 0.2, step === 0 ? 0.55 : 0.3, 0.008, 'triangle')

  if (step === 2 || step === 6 || step === 11) {
    voicing.forEach((semitone) => {
      const f = 293.66 * 2 ** (semitone / 12)
      tone(voice('keys'), f, 0, 0.034, 0.42, 0.006, 'triangle')
      tone(voice('keys'), f * 2, 0, 0.01, 0.2, 0.004)
    })
  }

  // The tune rests every other time round, so it doesn't wear out its welcome
  if (pass % 2 === 0) {
    MELODY[bar]!.filter(([s]) => s === step).forEach(([, degree]) => {
      tone(voice('lead'), note(degree), 0, 0.085, 0.45, 0.004, 'triangle')
      tone(voice('lead'), note(degree) * 4, 0, 0.018, 0.12, 0.002)
    })
  }

  if (step % 2 === 0) {
    const degree = PULSE[step / 2]!
    tone(voice('pulse'), note(degree), 0, step % 8 === 0 ? 0.06 : 0.04, 0.16, 0.003)
    tone(voice('pulse'), note(degree) * 4, 0, 0.008, 0.05, 0.002)
  }
}

let mood: Mood | null = null
let stages = 0
let off = typeof localStorage !== 'undefined' && localStorage.getItem(OFF_KEY) === 'true'
let band: { ctx: AudioContext; master: GainNode; duck: GainNode; layers: Layers; startedAt: number; next: number; timer: number } | null = null
const listeners = new Set<() => void>()

function start() {
  const output = getOutput()
  if (band || off || !mood || stages === 0 || !output) return
  const { ctx, input } = output
  const master = ctx.createGain()
  master.gain.setValueAtTime(0, ctx.currentTime)
  master.gain.linearRampToValueAtTime(MUSIC_VOLUME, ctx.currentTime + 1.5)
  const duck = ctx.createGain()
  duck.connect(master).connect(input)
  const layers = createLayers(ctx, duck, mood)
  const current = { ctx, master, duck, layers, startedAt: ctx.currentTime + 0.1, next: 0, timer: 0 }
  const fill = () => {
    // After the computer sleeps, skip what was missed instead of playing it all at once
    current.next = Math.max(current.next, Math.ceil((ctx.currentTime - current.startedAt) / STEP))
    while (current.startedAt + current.next * STEP < ctx.currentTime + LOOKAHEAD) {
      playStep(ctx, layers, current.next, current.startedAt + current.next * STEP)
      current.next++
    }
  }
  fill()
  current.timer = window.setInterval(fill, 200)
  band = current
}

function stop() {
  if (!band) return
  const { ctx, master, timer } = band
  window.clearInterval(timer)
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.2)
  window.setTimeout(() => master.disconnect(), LOOKAHEAD * 1000)
  band = null
}

export function setMood(next: Mood) {
  mood = next
  if (!band) return start()
  for (const [name, gain] of Object.entries(band.layers)) {
    gain.gain.setTargetAtTime(MOODS[next][name as Layer], band.ctx.currentTime, 0.35)
  }
}

/** Cuts the music dead, or brings it straight back, without losing its place. */
export function holdMusic(held: boolean) {
  if (!band) return
  const { gain } = band.master
  gain.cancelScheduledValues(band.ctx.currentTime)
  gain.setTargetAtTime(held ? 0 : MUSIC_VOLUME, band.ctx.currentTime, 0.015)
}

/** Call while a quiz slide is showing. The music stops once the last one has gone. */
export function joinStage(next: Mood) {
  stages++
  setMood(next)
  return () => {
    stages--
    window.setTimeout(() => stages === 0 && stop(), 400)
  }
}

function applyOff(next: boolean) {
  off = next
  if (off) stop()
  else start()
  listeners.forEach((l) => l())
}

export function toggleMusic() {
  localStorage.setItem(OFF_KEY, String(!off))
  applyOff(!off)
}

onSoundReady(start)
setConductor({
  onBeat: (time) => {
    if (!band) return time
    return band.startedAt + Math.ceil((time - band.startedAt) / STEP) * STEP
  },
  makeRoom: (from) => {
    if (!band) return
    const { gain } = band.duck
    gain.cancelScheduledValues(from)
    gain.setTargetAtTime(DUCKED, from, 0.06)
    gain.setTargetAtTime(1, from + 1.1, 0.45)
  },
})

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === OFF_KEY) applyOff(e.newValue === 'true')
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useMusicOff = () => useSyncExternalStore(subscribe, () => off)
