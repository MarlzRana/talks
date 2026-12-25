# Build one quiz scene

You are making the animation and sounds for ONE question in a Christmas pub quiz shown on a big screen. Your message gives you the question, its answer and an idea. Improve on the idea if you can. Aim for charming, witty and instantly readable from the back of a room.

`scenes/questions/big-ben.tsx` and `island-state.tsx` set the quality bar: real character, a small story with a comic payoff, and polished shapes. Read one for technique, but invent your own idea, cast and composition. Not everything needs a face.

## Rules
- Create exactly one file: `scenes/questions/<question-id>.tsx`. Edit nothing else.
- Do not start other agents or ask questions. The only commands you need are the check command and `hc send`. Never run git, install anything, or touch files outside your own scene. To see the helpers, read `lib/cues.ts` and `lib/useFrame.ts`.
- **The question phase must not give away the answer**: no answer text, no flag, map, count or colour that reveals it. The answer phase pays it off.
- **All artwork is original.** Never draw, or make a lightly changed version of, recognisable characters, real people, brand logos, badges, or copies of famous artworks, posters, games or film scenes. Use plain objects of your own design. Never quote lyrics or play a known tune.
- Do not write the answer as text. The slide already shows it.
- No emoji. No gradients needed. Few comments.

## The file
```tsx
import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2   // seconds into the answer slide when the answer pops up, 1.2 to 3.5

export const cues: QuestionScene['cues'] = {
  question: (v) => { air(v, 0.2, 1.2, 0.04, 600, 2400); [3, 5, 7].forEach((d, i) => pluck(v, d, 0.3 + i * 0.15, 0.1)) },
  answer: (v) => { [0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.1)) },
}

export default function BigBenScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const hand = useRef<SVGGElement>(null)
  useFrame((t) => hand.current?.setAttribute('transform', `translate(800 560) rotate(${t * 40})`))
  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={hand}>…</g>
    </svg>
  )
}
```
Allowed imports: `react`, `d3`, `motion/react`, `../../lib/cues`, `../../lib/useFrame`, `../index` (types only), `../scenes.module.css`.

## Layout, in the 1600 x 900 viewBox
- Text covers y 120 to 400 across the middle. Bottom strip y 740 to 900 holds the options, answer and candle timer.
- **Your main action goes in x 80 to 1520, y 420 to 725.** Keep it big: fill that band, do not float something tiny in it.
- In the question phase a tall candle timer covers x 1460 to 1560, y 570 to 880. Keep characters and key objects left of x 1430 there.
- Faint or fast-moving things may cross the text area, but the question must stay easy to read. Nothing solid behind the text.
- Things entering from the sides should start beyond x -300 or 1900, since wide screens show past the edges.

## Look
- Flat, chunky, rounded vector shapes, like a modern picture book. Build real objects from several shapes with a highlight or shadow tone, not bare rectangles and circles.
- Background is night purple `#271a4a`. Palette: amber `#ffb443`, berry `#f0587c`, mint `#4cc9b0`, ice `#8fa8ff`, cream `#fff4df`, night `#1d1238`, hill purples `#35245f` and `#493379`. Darker tones for shading are fine, such as `#d13a60` and `#2f9c86`. Use natural colours only where the object needs them.
- Dark shapes vanish on the background, so give them a cream outline or a lighter tone.

## Motion
- `useFrame((t) => …)` runs every frame with seconds since the slide appeared. Change SVG attributes through refs. Do not set React state every frame.
- Question phase: enter within about 1 second, then loop gently for up to 50 seconds without getting irritating.
- Answer phase: start from a similar picture so it feels like the same scene, build to a payoff exactly at `revealAt`, then settle into a calm loop.
- Ease everything. Use overshoot, squash and stretch, and stagger. Avoid flashing.
- Use fixed or index-based values, not `Math.random()` during render.

## Sound
- All helpers take `(v, …)` and times in seconds from the slide's start. `bell`, `pluck`, `musicBox`: `(v, degree, at, volume)`. Degrees are steps of a pentatonic scale from -5 to 15, so any mix sounds good.
- `pad(v, degrees, at, volume, seconds)`: soft chord. `air(v, at, seconds, volume, fromHz, toHz)`: whoosh. `jingle(v, at, shakes)`: sleigh bells.
- Quiet and elegant: note volumes 0.04 to 0.14, pads and air 0.02 to 0.05. Question sounds last under 2.5 seconds, answer sounds under 5. Sync key notes with key movements, and land a warm chord at `revealAt`.

## Check your work
From the `web` folder run: `node talks/christmas-2026-pub-quiz/tools/check-scene.mjs <question-id>`

It type-checks, measures the sound (peak should be -30dB to -12dB) and saves four screenshots. **Open all four with the Read tool and be critical.** Is it big, clear and attractive? Is anything overlapping the text, cut off, or giving away the answer? Does the object look like what it is? Fix and re-check, usually two or three rounds.

When it passes and you are proud of it, run `hc send <parent> "<question-id> done: <one short sentence>"` with the parent id from your message, then stop. If stuck, send `"<question-id> stuck: <why>"`.
