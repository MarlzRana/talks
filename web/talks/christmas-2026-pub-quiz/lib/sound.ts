import { useSyncExternalStore } from 'react'

export interface Voice {
  ctx: BaseAudioContext
  out: AudioNode
  now: number
}

export type Cue = (voice: Voice) => void

const MUTE_KEY = 'quiz:christmas-2026-pub-quiz:muted'
const VOLUME = 0.55
/** A cue that couldn't start this soon has missed its moment */
const LATEST_START_MS = 400

let context: AudioContext | null = null
let input: AudioNode | null = null
let isSpeaker = false
let ready: Promise<void> = Promise.resolve()

/** Lets the music keep cues in time and dip underneath them. */
interface Conductor {
  onBeat: (time: number) => number
  makeRoom: (from: number) => void
}
let conductor: Conductor | null = null
export const setConductor = (next: Conductor) => {
  conductor = next
}

const readyListeners = new Set<() => void>()
export const onSoundReady = (listener: () => void) => {
  readyListeners.add(listener)
}

/** Null until this tab is allowed to make sound. */
export const getOutput = () => (context && input && isSpeaker ? { ctx: context, input } : null)

export function createMixer(ctx: BaseAudioContext) {
  const bus = ctx.createGain()
  bus.gain.value = VOLUME
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -14
  bus.connect(limiter).connect(ctx.destination)

  const length = ctx.sampleRate * 2.4
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate)
  for (const channel of [0, 1]) {
    const data = impulse.getChannelData(channel)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3.5
  }
  const reverb = ctx.createConvolver()
  reverb.buffer = impulse
  const send = ctx.createGain()
  send.gain.value = 0.28
  bus.connect(send).connect(reverb).connect(limiter)
  return bus
}

// With the audience and presenter tabs both open, whichever holds this lock makes all the sound
function becomeSpeaker() {
  return new Promise<void>((resolve) => {
    const claim = () => {
      isSpeaker = true
      resolve()
    }
    if (!navigator.locks) return claim()
    void navigator.locks.request('christmas-quiz-speaker', () => {
      claim()
      return new Promise(() => {})
    })
  })
}

/** Browsers only allow sound once someone has pressed a key or clicked in this tab. */
export function unlockSound() {
  if (typeof AudioContext === 'undefined') return
  if (!context) {
    context = new AudioContext()
    input = createMixer(context)
    ready = context.resume().then(becomeSpeaker)
    void ready.then(() => readyListeners.forEach((l) => l()))
  } else if (context.state === 'suspended') {
    void context.resume()
  }
}

/** Plays a cue and returns a function that fades it out early. Small `incidental` sounds ignore the beat and leave the music alone. */
export function play(cue: Cue, incidental = false): () => void {
  if (navigator.userActivation?.hasBeenActive) unlockSound()
  if (!context || !input || muted) return () => {}

  const ctx = context
  const mixer = input
  const requested = performance.now()
  let gain: GainNode | null = null
  let cancelled = false

  const begin = () => {
    if (cancelled || performance.now() - requested > LATEST_START_MS) return
    gain = ctx.createGain()
    gain.connect(mixer)
    const soon = ctx.currentTime + 0.02
    const now = incidental ? soon : (conductor?.onBeat(soon) ?? soon)
    if (!incidental) conductor?.makeRoom(now)
    cue({ ctx, out: gain, now })
  }
  if (isSpeaker && ctx.state === 'running') begin()
  else void ready.then(begin)

  return () => {
    cancelled = true
    gain?.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
  }
}

let muted = typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === 'true'
const listeners = new Set<() => void>()

function applyMute(next: boolean) {
  muted = next
  if (context && input) (input as GainNode).gain.setTargetAtTime(next ? 0 : VOLUME, context.currentTime, 0.05)
  listeners.forEach((l) => l())
}

export function toggleMute() {
  localStorage.setItem(MUTE_KEY, String(!muted))
  applyMute(!muted)
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === MUTE_KEY) applyMute(e.newValue === 'true')
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useMuted = () => useSyncExternalStore(subscribe, () => muted)
