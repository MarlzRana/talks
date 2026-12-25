import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    for (let i = 0; i < 14; i++) air(v, 0.1 + i * 0.11, 0.05, 0.035, 1800, 2400, 2)
    pad(v, [0, 3, 5], 0.2, 0.022, 1.5)
    ;[5, 8, 7, 10, 8, 12].forEach((d, i) => pluck(v, d, 0.45 + i * 0.2 + (i % 2) * 0.06, 0.08))
  },
  answer: (v) => {
    ;[0.15, 0.55, 0.88, 1.15, 1.37, 1.55, 1.7, 1.83, 1.94, 2.03].forEach((at, i) => pluck(v, -2 + i, at, 0.05 + i * 0.006))
    air(v, 0.9, 1.3, 0.045, 300, 2600)
    air(v, revealAt, 0.35, 0.05, 2600, 500)
    pluck(v, -5, revealAt, 0.14)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.08))
    pad(v, [-5, 0, 3], revealAt, 0.028, 1.8)
    jingle(v, revealAt + 0.1, 6, 0.12, 0.03)
    ;[10, 12, 15].forEach((d, i) => musicBox(v, d, revealAt + 0.8 + i * 0.12, 0.08))
  },
}

const HERO_X = 810
const FLOOR = 722
const BUCKET_X = 1230
const LENS_X = 466
const LENS_Y = 610

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const out = (p: number) => 1 - (1 - p) ** 3
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

const PUFF = [[0, 3, 23], [-21, 8, 17], [21, 9, 16], [-13, -14, 18], [13, -13, 20]] as const

function Puff() {
  return (
    <>
      {PUFF.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r + 4} fill="#d9a04e" />)}
      {PUFF.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff4df" />)}
      <circle cx={8} cy={8} r={11} fill="#ffd47a" />
      <circle cx={-15} cy={-6} r={7} fill="#ffd47a" />
      <path d="M-9 14Q0 2 11 15Q1 24 -9 14Z" fill="#e08f2a" />
    </>
  )
}

const rows = (list: [number, number[]][]) => list.flatMap(([y, xs]) => xs.map((x) => ({ x, y })))

const LEFT = rows([
  [704, [452, 498, 546, 594, 642]],
  [670, [474, 522, 570, 618]],
  [637, [498, 546, 594]],
  [606, [545]],
])
const RIGHT = rows([
  [704, [1024, 1068, 1112, 1350, 1396, 1442]],
  [670, [1048, 1094, 1372, 1420]],
  [638, [1076, 1396]],
])
const HEAP = [...LEFT.map((p) => ({ ...p, right: false })), ...RIGHT.map((p) => ({ ...p, right: true }))]
  .sort((a, b) => b.y - a.y || rand(a.x) - rand(b.x))
  .map((p, i) => ({ ...p, at: i < 14 ? 0.3 + i * 0.08 : 1.7 + (i - 14) * 1.1, turn: rand(i) * 70 - 35 }))

const FRONT = [-90, -38, 42, 92]

const MOUND = [
  [-112, -6], [-66, -16], [-20, -8], [28, -18], [74, -8], [114, -4],
  [-84, -40], [-40, -48], [8, -44], [54, -50], [92, -36],
  [-48, -76], [-4, -72], [42, -78], [-6, -98],
] as const

const CONFETTI = ['#ffb443', '#f0587c', '#4cc9b0', '#8fa8ff', '#fff4df']

const star = (r: number, inner: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2
    const d = i % 2 ? inner : r
    return `${i ? 'L' : 'M'}${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}`
  }).join('') + 'Z'

const GIANT = [
  [0, 8, 98], [-92, 40, 58], [94, 42, 56], [-78, -46, 64], [78, -48, 66], [0, -82, 66], [-36, 78, 62], [46, 76, 60],
] as const

function Reel({ r, fill }: { r: number; fill: string }) {
  return (
    <>
      <circle r={r} fill={fill} stroke="#fff4df" strokeWidth={7} />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cy={-r * 0.56} r={r * 0.23} fill="#1d1238" transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.2} fill="#ffb443" />
      <circle r={r * 0.07} fill="#1d1238" />
    </>
  )
}

export default function TopFilmScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const projector = useRef<SVGGElement>(null)
  const reels = useRef<(SVGGElement | null)[]>([])
  const beam = useRef<SVGGElement>(null)
  const motes = useRef<(SVGCircleElement | null)[]>([])
  const heap = useRef<(SVGGElement | null)[]>([])
  const bucket = useRef<SVGGElement>(null)
  const flyers = useRef<(SVGGElement | null)[]>([])
  const kernel = useRef<SVGGElement>(null)
  const heat = useRef<SVGPathElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const squeeze = useRef<SVGPathElement>(null)
  const sweat = useRef<SVGPathElement>(null)
  const steam = useRef<SVGGElement>(null)
  const giant = useRef<SVGGElement>(null)
  const shades = useRef<SVGGElement>(null)
  const shadow = useRef<SVGEllipseElement>(null)
  const rays = useRef<SVGGElement>(null)
  const confetti = useRef<(SVGRectElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const popped = since >= 0

    const enter = answering ? 1 : back(span(t, 0, 0.8))
    const rattle = Math.sin(t * 38) * 1.2
    projector.current?.setAttribute('transform', `translate(${(1 - enter) * -800} ${rattle})`)
    reels.current[0]?.setAttribute('transform', `translate(212 500) rotate(${t * 110})`)
    reels.current[1]?.setAttribute('transform', `translate(358 512) rotate(${t * 140})`)

    const light = answering ? 1 - span(t, revealAt, revealAt + 0.25) + 0.6 * span(t, revealAt + 1.4, revealAt + 2.6) : span(t, 0.6, 1.1)
    beam.current?.setAttribute('opacity', String(light * (0.95 + 0.05 * Math.sin(t * 9))))
    motes.current.forEach((el, i) => {
      const p = (rand(i + 40) + t * (0.025 + rand(i + 60) * 0.03)) % 1
      const x = LENS_X + p * 1030
      const half = 18 + p * 130
      el?.setAttribute('cx', String(x))
      el?.setAttribute('cy', String(LENS_Y - p * 37 + Math.sin(t * 0.7 + i * 2) * half * 0.7))
      el?.setAttribute('opacity', String(Math.sin(p * Math.PI) * 0.7 * clamp(light)))
    })

    HEAP.forEach((h, i) => {
      const el = heap.current[i]
      if (!el) return
      const p = answering ? 1 : span(t, h.at, h.at + 0.6)
      const landed = answering ? 1 : span(t, h.at + 0.6, h.at + 0.95)
      const squash = Math.sin(landed * Math.PI) * 0.22
      const fromX = h.right ? BUCKET_X : h.x - 40
      const x = fromX + (h.x - fromX) * p
      const fromY = h.right ? 500 : 455
      const y = fromY + (h.y - fromY) * p * p - Math.sin(p * Math.PI) * (h.right ? 80 : 25)
      // the blast nudges the heap outward
      const hop = popped ? Math.sin(span(since, 0, 0.5) * Math.PI) * (20 + rand(i) * 34) : 0
      el.setAttribute('transform', `translate(${x} ${y - hop}) rotate(${h.turn + (1 - p) * 260}) scale(${1 + squash} ${1 - squash})`)
      el.setAttribute('opacity', p > 0 ? '1' : '0')
    })

    const beat = t % 1.8
    const thump = !answering && t > 1 ? Math.sin(span(beat, 0, 0.3) * Math.PI) * 0.05 : 0
    const jump = popped ? Math.sin(span(since, 0, 0.45) * Math.PI) * 34 : 0
    bucket.current?.setAttribute(
      'transform',
      `translate(${BUCKET_X + (1 - enter) * 800} ${FLOOR - jump}) scale(${1 + thump} ${1 - thump})`,
    )

    flyers.current.forEach((el, i) => {
      const age = (t - 1 - i * 0.6) % 1.8
      const p = age / 0.95
      if (!el) return
      if (answering || t < 1 + i * 0.6 || p > 1) return el.setAttribute('opacity', '0')
      const x = BUCKET_X + [-170, 150, -80][i]! * p
      const y = 500 - Math.sin(p * Math.PI * 0.8) * 105 + p * p * 90
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${p * 300 * (i % 2 ? 1 : -1)}) scale(${0.4 + 0.45 * out(span(p, 0, 0.25))})`)
      el.setAttribute('opacity', String(1 - span(p, 0.75, 1)))
    })

    // the hero kernel
    const drop = answering ? 1 : span(t, 0.2, 0.75)
    const landing = answering ? 0 : Math.sin(span(t, 0.75, 1.1) * Math.PI) * 0.22
    const cook = answering ? span(t, 0.2, revealAt) : 0
    const fidget = !answering && t > 1.6 && t % 3.6 < 0.55 ? 1 - (t % 3.6) / 0.55 : 0
    const startle = !answering && t > 1.6 ? Math.sin(span(t % 3.6, 0, 0.35) * Math.PI) * 24 : 0
    const shake = Math.sin(t * 52) * (fidget * 4 + cook * cook * 13)
    const swell = 1 + 0.42 * cook * cook + Math.sin(t * 19) * 0.05 * cook
    const breathe = Math.sin(t * 2.6) * 0.02
    kernel.current?.setAttribute(
      'transform',
      `translate(${HERO_X + shake} ${FLOOR - (1 - drop * drop) * 330 - startle}) rotate(${shake * 0.6}) scale(${swell * (1 + landing - breathe)} ${swell * (1 - landing + breathe)})`,
    )
    kernel.current?.setAttribute('opacity', popped || (!answering && t < 0.2) ? '0' : '1')
    heat.current?.setAttribute('opacity', String(smooth(cook) * 0.8))
    const glance = answering ? 0 : Math.tanh(Math.sin(t * 1.5) * 4) * 5
    pupils.current?.setAttribute('transform', `translate(${glance} ${answering ? -2 : 0})`)
    const shut = cook > 0.55
    eyes.current?.setAttribute('opacity', shut ? '0' : '1')
    squeeze.current?.setAttribute('opacity', shut ? '1' : '0')
    const drip = (t % 2.2) / 1.4
    sweat.current?.setAttribute('transform', `translate(50 ${-102 + smooth(clamp(drip)) * 34})`)
    sweat.current?.setAttribute('opacity', String(!answering && t > 1.4 && drip < 1 ? 1 - span(drip, 0.7, 1) : 0))
    steam.current?.childNodes.forEach((node, i) => {
      const el = node as SVGPathElement
      const p = (t * 1.3 + i / 6) % 1
      const side = i % 2 ? 1 : -1
      const x = HERO_X + side * (92 + p * 40 + (i % 3) * 22)
      el.setAttribute('transform', `translate(${x} ${690 - p * 110 - (i % 3) * 30}) rotate(${side * 24})`)
      el.setAttribute('opacity', String(popped ? 0 : smooth(span(cook, 0.25, 0.7)) * Math.sin(p * Math.PI)))
    })

    const burst = popped ? back(span(since, 0, 0.4)) : 0
    const size = popped ? 0.4 + 0.6 * burst : 0
    const bob = Math.sin(since * 3.4)
    const settle = popped ? Math.sin(since * 16) * 0.08 * Math.exp(-since * 4) : 0
    giant.current?.setAttribute(
      'transform',
      `translate(${HERO_X} ${FLOOR - 4}) rotate(${popped ? Math.sin(since * 1.7) * 4 * span(since, 0.5, 1.5) : 0}) scale(${size * (1 + settle + bob * 0.012)} ${size * (1 - settle - bob * 0.012)}) translate(0 -138)`,
    )
    giant.current?.setAttribute('opacity', popped ? '1' : '0')
    const fall = span(since, 0.45, 0.85)
    shades.current?.setAttribute('transform', `translate(0 ${-22 - (1 - back(fall)) * 150}) rotate(${(1 - fall) * -25})`)
    shades.current?.setAttribute('opacity', String(span(since, 0.45, 0.55)))
    shadow.current?.setAttribute('rx', String(popped ? 70 + 90 * burst : 64 * drop * swell))
    rays.current?.setAttribute('transform', `translate(${HERO_X} 580) scale(${0.6 + 0.4 * out(span(since, 0, 0.6))}) rotate(${since * 8})`)
    rays.current?.setAttribute('opacity', String(popped ? 0.22 * span(since, 0, 0.3) : 0))

    confetti.current.forEach((el, i) => {
      if (!el) return
      const age = since - rand(i + 7) * 0.18
      if (age < 0) return el.setAttribute('opacity', '0')
      let fromX = HERO_X
      let fromY = 575
      let toX: number
      let toY: number
      if (i % 2) {
        fromX = LENS_X
        fromY = LENS_Y
        toX = 560 + rand(i) * 960
        const p = (toX - LENS_X) / 1030
        toY = LENS_Y - p * 37 + (rand(i + 3) - 0.5) * (40 + p * 260)
      } else {
        const a = rand(i) * Math.PI * 2
        const d = 190 + rand(i + 3) * 420
        toX = HERO_X + Math.cos(a) * d * 1.25
        toY = 565 + Math.sin(a) * d * 0.36
      }
      const p = out(span(age, 0, 0.65))
      const drift = Math.max(0, age - 0.35)
      const x = fromX + (toX - fromX) * p + Math.sin(t * 2 + i) * 14 * p
      const raw = fromY + (toY - fromY) * p + drift * (34 + rand(i + 5) * 40)
      const y = raw < 400 ? raw : 400 + ((raw - 400) % 340)
      const flip = Math.cos(t * (3 + rand(i + 9) * 4) + i)
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${i * 47 + t * 60}) scale(1 ${flip})`)
      const edge = drift > 0.8 ? span(y, 400, 440) * (1 - span(y, 700, 740)) : 1
      el.setAttribute('opacity', String(edge * (1 - 0.2 * span(since, 2, 3))))
    })
  }, answering ? 4.5 : 8)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={beam} opacity={0}>
        <path d={`M${LENS_X} ${LENS_Y - 24}L1960 359L1960 760L${LENS_X} ${LENS_Y + 24}Z`} fill="#fff4df" opacity={0.11} />
        <path d={`M${LENS_X} ${LENS_Y - 14}L1960 473L1960 678L${LENS_X} ${LENS_Y + 14}Z`} fill="#fff4df" opacity={0.08} />
      </g>
      {Array.from({ length: 22 }, (_, i) => (
        <circle key={i} ref={(el) => { motes.current[i] = el }} r={3 + (i % 3)} fill="#fff4df" opacity={0} />
      ))}

      <g ref={rays} opacity={0}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M-9 -110L-22 -215H22L9 -110Z" fill="#ffb443" transform={`rotate(${i * 30})`} />
        ))}
      </g>

      {HEAP.map((_, i) => (
        <g key={i} ref={(el) => { heap.current[i] = el }} opacity={0}><Puff /></g>
      ))}

      <ellipse ref={shadow} cx={HERO_X} cy={FLOOR} rx={0} ry={11} fill="#1d1238" opacity={0.6} />
      <g ref={steam} fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round">
        {Array.from({ length: 6 }, (_, i) => <path key={i} d="M0 0q-13 -13 0 -26t0 -26" opacity={0} />)}
      </g>

      <g ref={kernel} opacity={0}>
        <path d="M0 -142C16 -124 66 -88 66 -46C66 -10 40 0 0 0C-40 0 -66 -10 -66 -46C-66 -88 -16 -124 0 -142Z" fill="#ffb443" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M22 -112C46 -90 62 -70 62 -46C62 -14 40 -5 6 -4C40 -26 48 -72 22 -112Z" fill="#e08f2a" />
        <path ref={heat} d="M0 -138C16 -120 62 -86 62 -46C62 -12 38 -4 0 -4C-38 -4 -62 -12 -62 -46C-62 -86 -16 -120 0 -138Z" fill="#f0587c" opacity={0} />
        <path d="M-46 -60Q-40 -88 -16 -108" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.8} />
        <g ref={eyes}>
          <circle cx={-23} cy={-60} r={17} fill="#fff4df" />
          <circle cx={23} cy={-60} r={17} fill="#fff4df" />
          <g ref={pupils} fill="#1d1238">
            <circle cx={-23} cy={-59} r={8} />
            <circle cx={23} cy={-59} r={8} />
          </g>
        </g>
        <path ref={squeeze} d="M-36 -72L-14 -60L-36 -50M36 -72L14 -60L36 -50" fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={0} />
        <path d="M-16 -24Q-8 -33 0 -26Q8 -19 16 -28" fill="none" stroke="#1d1238" strokeWidth={7} strokeLinecap="round" />
        <path ref={sweat} d="M0 -16C5 -6 13 2 13 10A13 13 0 0 1 -13 10C-13 2 -5 -6 0 -16Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={4} opacity={0} />
      </g>

      <g ref={giant} opacity={0}>
        {GIANT.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r + 8} fill="#d9a04e" />)}
        {GIANT.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff4df" />)}
        <g fill="#ffd47a">
          <circle cx={-96} cy={50} r={32} />
          <circle cx={92} cy={-58} r={30} />
          <circle cx={-22} cy={-108} r={23} />
          <circle cx={66} cy={94} r={26} />
        </g>
        <g fill="none" stroke="#e8c98f" strokeWidth={7} strokeLinecap="round">
          <path d="M-86 -12Q-60 -28 -46 -52M40 -70Q70 -56 78 -26M-72 62Q-50 80 -24 76" />
        </g>
        <circle cx={-30} cy={-20} r={11} fill="#1d1238" />
        <circle cx={30} cy={-20} r={11} fill="#1d1238" />
        <path d="M-42 18Q0 28 42 18Q34 68 0 68Q-34 68 -42 18Z" fill="#1d1238" stroke="#1d1238" strokeWidth={6} strokeLinejoin="round" />
        <path d="M-22 54Q0 40 22 54Q12 66 0 66Q-12 66 -22 54Z" fill="#f0587c" />
        <ellipse cx={-68} cy={20} rx={19} ry={12} fill="#f0587c" opacity={0.85} />
        <ellipse cx={68} cy={20} rx={19} ry={12} fill="#f0587c" opacity={0.85} />
        <g ref={shades} opacity={0}>
          <path d="M-18 0Q0 -12 18 0M-78 -6L-106 -16M78 -6L106 -16" fill="none" stroke="#f0587c" strokeWidth={10} strokeLinecap="round" />
          {[-48, 48].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d={star(46, 25)} fill="#1d1238" stroke="#f0587c" strokeWidth={10} strokeLinejoin="round" />
              <path d="M-12 8L8 -14" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" />
            </g>
          ))}
        </g>
      </g>

      <g ref={projector}>
        <path d="M230 660L178 720M300 660V720M356 660L410 720" stroke="#8fa8ff" strokeWidth={18} strokeLinecap="round" />
        <path d="M212 436C270 420 330 440 358 456M212 564L358 568" fill="none" stroke="#e08f2a" strokeWidth={10} />
        <path d="M212 500L250 580M358 512L330 580" stroke="#2f9c86" strokeWidth={20} strokeLinecap="round" />
        <g ref={(el) => { reels.current[0] = el }} transform="translate(212 500)"><Reel r={70} fill="#8fa8ff" /></g>
        <g ref={(el) => { reels.current[1] = el }} transform="translate(358 512)"><Reel r={56} fill="#8fa8ff" /></g>
        <rect x={160} y={560} width={240} height={108} rx={28} fill="#4cc9b0" stroke="#fff4df" strokeWidth={7} />
        <path d="M164 632H396Q392 665 370 665H188Q166 665 164 632Z" fill="#2f9c86" />
        <path d="M184 580H262" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
        <path d="M188 610H250M188 630H250" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" opacity={0.55} />
        <circle cx={342} cy={614} r={22} fill="#ffb443" stroke="#fff4df" strokeWidth={6} />
        <path d="M396 588H430L466 576V644L430 632H396Z" fill="#ffb443" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
        <ellipse cx={LENS_X} cy={LENS_Y} rx={9} ry={28} fill="#fff4df" />
      </g>

      <g ref={bucket} transform={`translate(${BUCKET_X} ${FLOOR})`}>
        <g transform="translate(0 -166)">
          {MOUND.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${rand(i + 20) * 60 - 30})`}><Puff /></g>
          ))}
        </g>
        <path d="M-134 -166H134L104 -6Q102 2 92 2H-92Q-102 2 -104 -6Z" fill="#fff4df" />
        <path d="M-134 -166H-84L-64 2H-92Q-102 2 -104 -6ZM-32 -166H32L24 2H-24ZM84 -166H134L104 -6Q102 2 92 2H64Z" fill="#f0587c" />
        <path d="M96 -160H134L104 -6Q102 2 92 2H70Z" fill="#1d1238" opacity={0.18} />
        <rect x={-146} y={-180} width={292} height={30} rx={15} fill="#f0587c" stroke="#fff4df" strokeWidth={7} />
        <circle cy={-76} r={43} fill="#ffb443" stroke="#fff4df" strokeWidth={8} />
        <path d={star(30, 13)} transform="translate(0 -76)" fill="#fff4df" />
        {FRONT.map((x, i) => (
          <g key={x} transform={`translate(${x} ${-12 + (i % 2) * 6}) rotate(${rand(i + 80) * 60 - 30}) scale(0.72)`}>
            <Puff />
          </g>
        ))}
      </g>

      {[0, 1, 2].map((i) => (
        <g key={i} ref={(el) => { flyers.current[i] = el }} opacity={0}><Puff /></g>
      ))}

      {Array.from({ length: 110 }, (_, i) => (
        <rect key={i} ref={(el) => { confetti.current[i] = el }} x={i % 3 ? -14 : -9} y={i % 3 ? -8 : -9} width={i % 3 ? 28 : 18} height={i % 3 ? 15 : 18} rx={i % 3 ? 4 : 9} fill={CONFETTI[i % CONFETTI.length]} opacity={0} />
      ))}
    </svg>
  )
}
