import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck, tone } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

const IDLE_FLIPS = [0.8, 1.55, 1.77, 1.99]
const IDLE_LOOP = 4.8
const RIFFLE = [0.15, 0.4, 0.62, 0.81, 0.98, 1.13, 1.26, 1.38]

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    IDLE_FLIPS.forEach((at, i) => {
      air(v, at, 0.25, 0.045, 900, 3600)
      pluck(v, [3, 5, 7, 8][i]!, at + 0.2, 0.08)
    })
  },
  answer: (v) => {
    RIFFLE.forEach((at, i) => {
      air(v, at, 0.18, 0.035, 1200, 4200)
      pluck(v, i - 2, at, 0.06)
    })
    pluck(v, -5, 1.75, 0.14)
    air(v, 1.8, 0.55, 0.045, 200, 1600)
    ;[1.95, 2.07, 2.18].forEach((at, i) => pluck(v, -3 + i, at, 0.07))
    ;[146.8, 220].forEach((f) => tone(v, f, revealAt, 0.05, 0.55, 0.02, 'sawtooth'))
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, -2, 0], revealAt, 0.025, 2)
    ;[2.55, 2.85, 3.1].forEach((at, i) => pluck(v, -5 + i, at, 0.1))
    ;[10, 8, 7].forEach((d, i) => musicBox(v, d, 3.6 + i * 0.16, 0.07))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

function pagePath(p: number) {
  const a = smooth(p) * Math.PI
  const x = 800 + 372 * Math.cos(a)
  const lift = Math.sin(a) * 62
  const mid = 800 + 190 * Math.cos(a)
  const bulge = 16 + lift * 0.7
  return `M800 506Q${mid} ${506 - bulge - lift * 0.5} ${x} ${498 - lift}L${x} ${682 - lift}Q${mid} ${688 - bulge - lift * 0.5} 800 700Z`
}

function printPath(p: number) {
  const a = smooth(p) * Math.PI
  const reach = 372 * Math.cos(a)
  const lift = Math.sin(a) * 62
  return [536, 566, 596, 626]
    .map((y, i) => `M${800 + reach * 0.14} ${y - lift * 0.14}Q${800 + reach * 0.5} ${y - 12 - lift * 0.85} ${800 + reach * (i % 2 ? 0.66 : 0.86)} ${y - lift * (i % 2 ? 0.66 : 0.86)}`)
    .join('')
}

const RIGHT_PAGE = pagePath(0)
const LEFT_PAGE = pagePath(1)

const ENTRIES = [0, 1, 2].flatMap((i) => [
  { x: 0, y: 522 + i * 52, w: [62, 84, 50][i]!, head: true },
  { x: 0, y: 540 + i * 52, w: [132, 118, 138][i]!, head: false },
  { x: 0, y: 554 + i * 52, w: [96, 128, 80][i]!, head: false },
])
const COLUMNS = [466, 628, 836, 998]

const SCRAPS = [
  { char: 'q', x: 560, dx: -190, delay: 0 },
  { char: '&', x: 1010, dx: 230, delay: 0.9 },
  { char: 'z', x: 640, dx: -300, delay: 1.8 },
  { char: '?', x: 960, dx: 290, delay: 2.7 },
  { char: 'æ', x: 520, dx: -250, delay: 3.6 },
]

const LEAFLETS = [
  { x: 205, y: 632, rot: -13, at: 0.05 },
  { x: 1440, y: 630, rot: 11, at: 0.2 },
  { x: 345, y: 646, rot: 9, at: 0.38 },
  { x: 1318, y: 648, rot: -10, at: 0.55 },
  { x: 128, y: 520, rot: 8, at: 0.72 },
  { x: 1472, y: 492, rot: -7, at: 0.9 },
]

const MOUTH = { x: 1244, y: 494 }

const SPURTS = [
  { dx: 190, dy: 210, up: 75, r: 26 },
  { dx: 110, dy: 190, up: 90, r: 19 },
  { dx: 240, dy: 150, up: 55, r: 17 },
  { dx: 60, dy: 180, up: 60, r: 23 },
  { dx: 165, dy: 120, up: 95, r: 14 },
  { dx: 215, dy: 230, up: 30, r: 21 },
]

const FINGERS = [-50, -30, -10, 10, 30, 50]

function Leaflet() {
  return (
    <>
      <rect x={-66} y={-82} width={132} height={164} rx={12} fill="#fff4df" stroke="#1d1238" strokeWidth={5} />
      <rect x={-54} y={-70} width={108} height={22} rx={8} fill="#f0587c" />
      <g transform="translate(4 20)">
        {[1, 0].map((layer) => (
          <g key={layer} stroke={layer ? '#1d1238' : '#f2a07b'} fill={layer ? '#1d1238' : '#f2a07b'} strokeLinecap="round">
            {FINGERS.map((a) => (
              <path key={a} d={`M${a * 0.42} -2L${a * 0.98} ${-48 + Math.abs(a) * 0.36}`} strokeWidth={layer ? 17 : 10} />
            ))}
            <path d="M-20 18L-49 4" strokeWidth={layer ? 21 : 14} />
            <rect x={-26} y={-10} width={52} height={46} rx={20} strokeWidth={layer ? 8 : 1} />
          </g>
        ))}
      </g>
      <path d="M-38 68H38" stroke="#35245f" strokeWidth={8} strokeLinecap="round" />
    </>
  )
}

function Glove({ flip = false }) {
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <g stroke="#1d1238" strokeWidth={6} fill="#fff4df">
        <ellipse cx={-22} cy={-17} rx={13} ry={20} transform="rotate(-40 -22 -17)" />
        <ellipse rx={32} ry={27} />
      </g>
      <path d="M-4 -8Q10 -6 22 -10M-4 7Q10 9 22 6" fill="none" stroke="#e8d6b4" strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

export default function WordOfTheYearScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const root = useRef<SVGGElement>(null)
  const book = useRef<SVGGElement>(null)
  const pages = useRef<(SVGGElement | null)[]>([])
  const sheets = useRef<(SVGPathElement | null)[]>([])
  const prints = useRef<(SVGPathElement | null)[]>([])
  const arm = useRef<SVGPathElement>(null)
  const armEdge = useRef<SVGPathElement>(null)
  const hand = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const pupils = useRef<(SVGGElement | null)[]>([])
  const lids = useRef<(SVGRectElement | null)[]>([])
  const brows = useRef<(SVGPathElement | null)[]>([])
  const specs = useRef<SVGGElement>(null)
  const mouth = useRef<SVGPathElement>(null)
  const tongue = useRef<SVGPathElement>(null)
  const scraps = useRef<(SVGTextElement | null)[]>([])
  const horn = useRef<SVGGElement>(null)
  const leaflets = useRef<(SVGGElement | null)[]>([])
  const blobs = useRef<(SVGGElement | null)[]>([])
  const puddle = useRef<SVGGElement>(null)
  const drip = useRef<SVGGElement>(null)
  const waves = useRef<SVGGElement>(null)

  useFrame((t) => {
    const enter = answering ? 1 : back(span(t, 0, 0.85))
    const since = answering ? t - revealAt : -1
    const rumble = answering ? span(t, 1.75, revealAt) * (since < 0 ? 1 : 0) : 0
    const kick = since > 0 ? Math.exp(-since * 6) * Math.sin(since * 26) : 0
    root.current?.setAttribute('transform', `translate(0 ${(1 - enter) * 420})`)
    book.current?.setAttribute(
      'transform',
      `translate(${800 + Math.sin(t * 60) * 5 * rumble} 712) scale(${1 + kick * 0.04} ${1 - kick * 0.07 + Math.sin(t * 2) * 0.006}) translate(-800 -712)`,
    )

    const starts = answering ? RIFFLE : IDLE_FLIPS
    const local = answering || t < IDLE_LOOP ? t : t % IDLE_LOOP
    let grip = 0
    let gripX = 1172
    let gripY = 676
    pages.current.forEach((el) => el?.setAttribute('opacity', '0'))
    starts.forEach((at, i) => {
      const length = answering ? 0.34 : i ? 0.42 : 0.62
      const p = (local - at) / length
      if (p > 0 && p < 1) {
        const el = pages.current[i % 4]
        sheets.current[i % 4]?.setAttribute('d', pagePath(p))
        sheets.current[i % 4]?.setAttribute('fill', p > 0.5 ? '#efdfbd' : '#fff4df')
        prints.current[i % 4]?.setAttribute('d', printPath(p))
        el?.setAttribute('opacity', '1')
      }
      const hold = smooth(span(local, at - 0.18, at)) * (1 - smooth(span(local, at + length * 0.45, at + length * 0.85)))
      if (hold > grip) {
        const a = smooth(clamp(p * 1.4)) * Math.PI * 0.7
        grip = hold
        gripX = 800 + 372 * Math.cos(a)
        gripY = 682 - Math.sin(a) * 62
      }
    })

    const lick = !answering && t > 0.8 ? span(local, 0.2, 0.34) * (1 - span(local, 0.48, 0.62)) : 0
    const slam = answering ? smooth(span(t, 1.55, 1.75)) : 0
    const restY = 676 - slam * (1 - span(t, 1.75, 1.9)) * 60
    let hx = mix(1172, gripX, grip)
    let hy = mix(restY, gripY, grip)
    hx = mix(hx, 874, lick)
    hy = mix(hy, 498, lick)
    hand.current?.setAttribute('transform', `translate(${hx} ${hy}) rotate(${-lick * 35})`)
    const curve = `M1176 704Q${mix(1250, 1130, lick)} ${mix(Math.min(hy, 676) + 30, 560, lick)} ${hx} ${hy}`
    arm.current?.setAttribute('d', curve)
    armEdge.current?.setAttribute('d', curve)
    tongue.current?.setAttribute('opacity', lick > 0.5 ? '1' : '0')

    const shock = since > 0 ? 1 - smooth(span(since, 0.9, 1.3)) : 0
    const unimpressed = since > 0 ? smooth(span(since, 1.0, 1.4)) : 0
    const bob = since > 0 ? -shock * 6 : Math.sin(t * 2.1) * 3
    head.current?.setAttribute('transform', `translate(${-shock * 10} ${bob}) rotate(${-shock * 5} 800 520)`)

    let lookX = Math.sin(t * 1.9) * 9
    let lookY = 8 + Math.sin(t * 3.8) * 3
    if (answering && since < 0) lookX = Math.sin(t * (t < 1.65 ? 16 : 3)) * 10
    if (since > 0) {
      lookX = 11
      lookY = unimpressed * 4
      if (since > 2.6 && since % 5 > 2.6 && since % 5 < 4) lookX = 0
    }
    pupils.current.forEach((el) => {
      el?.setAttribute('transform', `translate(${lookX} ${lookY}) scale(${1 - shock * 0.4})`)
    })
    const blink = t % 3.7 > 3.55 ? 1 : 0
    const lid = Math.max(blink, unimpressed * 0.48)
    lids.current.forEach((el) => el?.setAttribute('height', String(lid * 68)))
    brows.current.forEach((el, i) => {
      const side = i ? 1 : -1
      el?.setAttribute('transform', `translate(0 ${-shock * 9 + unimpressed * 10}) rotate(${side * (-shock * 14 + unimpressed * 4)} ${800 + side * 44} 416)`)
    })
    specs.current?.setAttribute('transform', `translate(0 ${since > 0 ? 7 : 0}) rotate(${since > 0 ? -8 * back(span(since, 0, 0.5)) : 0} 800 474)`)
    mouth.current?.setAttribute('d', since > 0 ? (shock > 0.5 ? 'M788 501Q800 488 812 501Q800 512 788 501Z' : 'M780 503Q791 494 800 500Q809 506 820 497') : 'M784 497Q800 508 816 497')

    scraps.current.forEach((el, i) => {
      const s = SCRAPS[i]!
      const p = answering ? span(t, 0.2 + i * 0.22, 1.5 + i * 0.22) : t < 1 ? 0 : ((t - 1 + IDLE_LOOP - s.delay) % IDLE_LOOP) / 2.6
      const shown = p > 0 && p < 1
      el?.setAttribute('transform', `translate(${s.x + s.dx * p} ${520 - Math.sin(p * Math.PI * 0.8) * 110}) rotate(${Math.sin(p * 7 + i) * 24})`)
      el?.setAttribute('opacity', shown ? String(Math.min(1, p * 6, (1 - p) * 3)) : '0')
    })

    const pop = answering ? span(t, revealAt - 0.22, revealAt + 0.18) : 0
    const honk = since > 0 ? Math.max(0, Math.sin(since * 7)) * (since % 2.7 < 0.9 ? 1 : 0) : 0
    const size = pop > 0 ? back(pop) : 0
    horn.current?.setAttribute(
      'transform',
      `translate(1010 590) rotate(${-18 + (1 - size) * -40 + honk * 3}) scale(${size * (1 + honk * 0.07)} ${size * (1 - honk * 0.04)})`,
    )
    horn.current?.setAttribute('opacity', pop > 0 ? '1' : '0')
    waves.current?.setAttribute('opacity', String(honk))

    leaflets.current.forEach((el, i) => {
      const l = LEAFLETS[i]!
      const p = answering ? span(since, l.at, l.at + 0.75) : 0
      const q = 1 - (1 - p) ** 2
      const x = mix(MOUTH.x, l.x, q)
      const y = mix(MOUTH.y, l.y, p * p) - Math.sin(p * Math.PI) * 80
      const spin = l.rot + (1 - q) * (l.x < 800 ? -360 : 360)
      const sway = p === 1 ? Math.sin(t * 1.6 + i * 2) * 2 : 0
      el?.setAttribute('transform', `translate(${x} ${y}) rotate(${spin + sway}) scale(${0.2 + 0.8 * q})`)
      el?.setAttribute('opacity', p > 0 ? '1' : '0')
    })

    blobs.current.forEach((el, i) => {
      const s = SPURTS[i % SPURTS.length]!
      const age = since - (i % SPURTS.length) * 0.09 - Math.floor(i / SPURTS.length) * 0.45
      const p = age < 0 ? -1 : (age % 1.8) / 0.9
      if (p < 0 || p > 1) return el?.setAttribute('opacity', '0')
      const x = MOUTH.x + s.dx * p
      const y = MOUTH.y + s.dy * p * p - s.up * Math.sin(p * Math.PI)
      const tilt = (Math.atan2(2 * s.dy * p - s.up * Math.PI * Math.cos(p * Math.PI), s.dx) * 180) / Math.PI
      el?.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${0.5 + p * 0.5})`)
      el?.setAttribute('opacity', String(Math.min(1, (1 - p) * 4)))
    })

    const spread = since > 0 ? smooth(span(since, 0.15, 1.6)) : 0
    puddle.current?.setAttribute('transform', `translate(1045 640) scale(${spread} ${spread * (1 + Math.sin(t * 2) * 0.03)})`)
    const fall = since > 0 ? span(since, 0.55, 0.85) : 0
    const ooze = since > 0 ? smooth(span(since, 0.85, 3)) : 0
    drip.current?.setAttribute('transform', `translate(${mix(1100, 730, fall)} ${mix(470, 413, fall) - Math.sin(fall * Math.PI) * 30}) scale(${0.3 + 0.48 * fall} ${(0.3 + 0.48 * fall) * (1 + ooze * 0.25)})`)
    drip.current?.setAttribute('opacity', fall > 0 ? '1' : '0')
  }, answering ? revealAt + 3 : 3.4)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={root}>
        <ellipse cx={800} cy={718} rx={450} ry={13} fill="#1d1238" opacity={0.6} />

        <g ref={book}>
          <g ref={head}>
            <path d="M690 560V478C690 430 738 402 800 402S910 430 910 478V560Z" fill="#d13a60" stroke="#fff4df" strokeWidth={7} />
            {[-1, 1].map((side, i) => (
              <g key={side}>
                <clipPath id={`word-eye-${i}`}>
                  <circle cx={800 + side * 40} cy={448} r={31} />
                </clipPath>
                <circle cx={800 + side * 40} cy={448} r={31} fill="#fff4df" />
                <g clipPath={`url(#word-eye-${i})`}>
                  <g transform={`translate(${800 + side * 40} 448)`}>
                    <g ref={(el) => { pupils.current[i] = el }}>
                      <circle r={13} fill="#1d1238" />
                      <circle cx={-4} cy={-5} r={4} fill="#fff4df" />
                    </g>
                  </g>
                  <rect ref={(el) => { lids.current[i] = el }} x={800 + side * 40 - 34} y={415} width={68} height={0} fill="#a82c4d" />
                </g>
                <path ref={(el) => { brows.current[i] = el }} d={`M${800 + side * 68} 418Q${800 + side * 44} 405 ${800 + side * 18} 416`} fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" />
              </g>
            ))}
            <g ref={specs} fill="none" stroke="#ffb443" strokeWidth={7} strokeLinecap="round">
              <path d="M725 463H795Q792 489 760 489T725 463ZM805 463H875Q872 489 840 489T805 463ZM795 465Q800 458 805 465" />
            </g>
          </g>

          <path d="M410 510Q410 494 428 494L780 512H820L1172 494Q1190 494 1190 510V706Q1190 722 1172 720L830 726Q800 742 770 726L428 720Q410 722 410 706Z" fill="#f0587c" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
          <path d="M416 694L776 712Q800 730 824 712L1184 694V706Q1184 716 1172 714L828 721Q800 736 772 721L428 714Q416 716 416 706Z" fill="#d13a60" />
          {['#ffb443', '#4cc9b0', '#8fa8ff', '#ffb443'].map((fill, i) => (
            <rect key={i} x={1180} y={520 + i * 36} width={28} height={28} rx={9} fill={fill} stroke="#1d1238" strokeWidth={4} />
          ))}
          <path d="M428 684Q600 668 800 704Q1000 668 1172 684V698Q1000 684 800 718Q600 684 428 698Z" fill="#e8d6b4" />

          <path d={LEFT_PAGE} fill="#fff4df" />
          <path d={RIGHT_PAGE} fill="#fff4df" />
          <path d="M800 506Q778 501 750 500V692Q780 694 800 700Q820 694 850 692V500Q822 501 800 506Z" fill="#e8d6b4" opacity={0.7} />
          <path d="M800 508V698" stroke="#c9b48c" strokeWidth={4} />

          {COLUMNS.map((column, c) =>
            ENTRIES.map((e, i) => (
              <rect
                key={`${c}-${i}`}
                x={column}
                y={e.y - (c === 1 || c === 2 ? 4 : 8)}
                width={ENTRIES[(i + c * 3) % ENTRIES.length]!.w}
                height={e.head ? 11 : 6}
                rx={3}
                fill={e.head ? (c % 2 ? '#35245f' : '#d13a60') : '#b4a3b8'}
              />
            )),
          )}

          {Array.from({ length: 4 }, (_, i) => (
            <g key={i} ref={(el) => { pages.current[i] = el }} opacity={0}>
              <path ref={(el) => { sheets.current[i] = el }} stroke="#c9b48c" strokeWidth={5} strokeLinejoin="round" />
              <path ref={(el) => { prints.current[i] = el }} fill="none" stroke="#b4a3b8" strokeWidth={7} strokeLinecap="round" />
            </g>
          ))}

          <path ref={mouth} d="M784 497Q800 508 816 497" fill="none" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
          <path d="M786 704V738L800 728L814 738V704Z" fill="#4cc9b0" />
        </g>

        <path d="M424 704Q356 700 420 668" fill="none" stroke="#fff4df" strokeWidth={30} strokeLinecap="round" />
        <path d="M424 704Q356 700 420 668" fill="none" stroke="#d13a60" strokeWidth={18} strokeLinecap="round" />
        <g transform="translate(430 664)">
          <Glove flip />
        </g>

        <g ref={puddle} transform="scale(0)">
          <path d="M-90 4C-96 -30 -40 -24 -12 -34C26 -48 92 -32 90 -6C120 8 96 32 66 28C62 70 40 86 34 56C30 28 10 30 -6 34C-10 58 -34 58 -36 32C-70 38 -112 24 -90 4Z" fill="#b5d34b" />
          <path d="M-58 -6Q-30 -26 6 -24" fill="none" stroke="#e6f59a" strokeWidth={8} strokeLinecap="round" />
        </g>

        <g ref={horn} opacity={0}>
          <path d="M-22 24L-46 104Q-48 122 -28 122Q-10 122 -6 104L20 36Z" fill="#35245f" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <path d="M2 -44V-84" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />
          <circle cx={2} cy={-90} r={13} fill="#f0587c" stroke="#fff4df" strokeWidth={5} />
          <rect x={-88} y={-22} width={34} height={44} rx={10} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
          <rect x={-64} y={-46} width={106} height={92} rx={24} fill="#4cc9b0" stroke="#fff4df" strokeWidth={7} />
          <path d="M-60 16Q-10 34 38 16V24Q36 44 16 43H-40Q-58 42 -60 24Z" fill="#2f9c86" />
          {[-34, -10, 14].map((x) => (
            <circle key={x} cx={x} cy={-12} r={7} fill="#1d1238" />
          ))}
          <path d="M36 -38L222 -100V100L36 38Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
          <path d="M40 8L218 46V94L40 34Z" fill="#6c82d6" />
          <path d="M60 -34L196 -78" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
          <ellipse cx={222} cy={0} rx={34} ry={104} fill="#ffb443" stroke="#fff4df" strokeWidth={7} />
          <ellipse cx={226} cy={0} rx={20} ry={78} fill="#1d1238" />
          <path d="M214 34Q228 20 242 34Q250 58 236 70Q222 78 214 62Z" fill="#b5d34b" />
          <path d="M226 72Q232 90 228 112Q238 128 246 112Q240 90 244 68Z" fill="#b5d34b" />
          <g ref={waves} opacity={0} fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round">
            <path d="M280 -58Q306 0 280 58M314 -82Q354 0 314 82" />
          </g>
        </g>

        <path ref={armEdge} d="M1176 704Q1250 706 1172 676" fill="none" stroke="#fff4df" strokeWidth={30} strokeLinecap="round" />
        <path ref={arm} d="M1176 704Q1250 706 1172 676" fill="none" stroke="#d13a60" strokeWidth={18} strokeLinecap="round" />
        <g ref={hand} transform="translate(1172 676)">
          <Glove />
        </g>
        <path ref={tongue} d="M790 502Q800 528 816 512L812 498Z" fill="#f0587c" opacity={0} />

        {SCRAPS.map((s, i) => (
          <text key={s.char} ref={(el) => { scraps.current[i] = el }} opacity={0} textAnchor="middle" fontSize={62} fontWeight={800} fill={i % 2 ? '#ffb443' : '#4cc9b0'}>
            {s.char}
          </text>
        ))}
      </g>

      {LEAFLETS.map((_, i) => (
        <g key={i} ref={(el) => { leaflets.current[i] = el }} opacity={0}>
          <Leaflet />
        </g>
      ))}

      {Array.from({ length: SPURTS.length * 2 }, (_, i) => {
        const r = SPURTS[i % SPURTS.length]!.r
        return (
          <g key={i} ref={(el) => { blobs.current[i] = el }} opacity={0}>
            <path d={`M${-r * 2.2} 0Q${-r * 0.6} ${-r * 0.5} 0 ${-r}A${r} ${r} 0 0 1 0 ${r}Q${-r * 0.6} ${r * 0.5} ${-r * 2.2} 0Z`} fill="#b5d34b" />
            <circle cx={r * 0.25} cy={-r * 0.35} r={r * 0.25} fill="#e6f59a" />
          </g>
        )
      })}

      <g ref={drip} opacity={0}>
        <path d="M-52 12C-58 -14 -20 -12 0 -18C26 -24 62 -8 52 12C50 24 36 18 32 16C32 44 14 52 12 28C10 12 -6 12 -10 20C-12 66 -34 64 -32 24C-38 16 -50 26 -52 12Z" fill="#b5d34b" />
        <path d="M-30 -2Q-14 -12 8 -10" fill="none" stroke="#e6f59a" strokeWidth={6} strokeLinecap="round" />
      </g>
    </svg>
  )
}
