import { air, bell, jingle, musicBox, pad, pluck } from '@talks/christmas-2026-pub-quiz/lib/cues'
import type { Cue } from '@talks/christmas-2026-pub-quiz/lib/sound'

export const hello: Cue = (v) => {
  jingle(v, 0.1, 8)
  ;[5, 7, 8, 10, 8, 12].forEach((d, i) => musicBox(v, d, 0.4 + i * 0.17, 0.11))
}
export const gameIntro: Cue = (v) => {
  ;[0, 3, 5, 3, 7].forEach((d, i) => pluck(v, d, 0.25 + i * 0.14, 0.14))
  ;[5, 8, 10].forEach((d) => bell(v, d, 1, 0.09))
}
export const boing: Cue = (v) => [3, 8].forEach((d, i) => pluck(v, d, i * 0.08, 0.15))
export const letsGo: Cue = (v) => [5, 7, 10].forEach((d, i) => pluck(v, d, i * 0.08, 0.15))
export const freeze: Cue = (v) => {
  ;[15, 13, 12, 10, 8].forEach((d, i) => musicBox(v, d, i * 0.05, 0.13))
  bell(v, 10, 0.27, 0.16)
}
export const peek = (step: number): Cue => (v) => [step, step + 2].forEach((d, i) => pluck(v, d + 1, i * 0.12, 0.13))
export const tada: Cue = (v) => {
  ;[3, 5, 7].forEach((d, i) => pluck(v, d, i * 0.09, 0.14))
  ;[5, 7, 8, 10].forEach((d) => bell(v, d, 0.3, 0.1))
}
export const lightsOut: Cue = (v) => {
  air(v, 0, 1.5, 0.12, 2600, 400)
  ;[7, 5, 3, 0].forEach((d, i) => musicBox(v, d, 0.1 + i * 0.2, 0.09))
}
export const star: Cue = (v) => [10, 12].forEach((d, i) => musicBox(v, d, i * 0.09, 0.12))
export const hooray: Cue = (v) => {
  ;[0, 3, 5, 7, 8, 10, 12].forEach((d, i) => musicBox(v, d, 0.3 + i * 0.08, 0.11))
  ;[5, 7, 8, 10].forEach((d) => bell(v, d, 0.95, 0.1))
  jingle(v, 0.95, 8, 0.14, 0.04)
}
export const treats: Cue = (v) => {
  ;[12, 10, 13, 8, 12, 10, 15, 8, 10, 12].forEach((d, i) => pluck(v, d, 0.1 + i * 0.11, 0.1))
  pad(v, [0, 3, 5], 0.2, 0.035, 2.5)
}
export const hangBaubles = (count: number): Cue => (v) => {
  for (let i = 0; i < count; i++) bell(v, [5, 7, 8, 10, 12][i % 5]!, 0.3 + i * 0.35, 0.09)
}
export const lightUp: Cue = (v) => {
  air(v, 0, 0.9, 0.08, 400, 3000)
  ;[0, 2, 3, 5, 7, 8, 10, 12, 13, 15].forEach((d, i) => musicBox(v, d, 0.1 + i * 0.07, 0.1))
  ;[0, 3, 5, 7, 10].forEach((d) => bell(v, d, 0.9, 0.12))
  jingle(v, 0.9, 14, 0.15, 0.045)
  pad(v, [0, 3, 5, 7], 0.9, 0.045, 4.5)
}
