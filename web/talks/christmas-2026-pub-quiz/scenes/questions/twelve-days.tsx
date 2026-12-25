import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.03, 1800, 500)
    ;[-2, 0, 2, 3, 5, 7].forEach((d, i) => pluck(v, d, 0.45 + i * 0.09, 0.08))
    ;[10, 8].forEach((d, i) => musicBox(v, d, 1.6 + i * 0.18, 0.06))
  },
  answer: (v) => {
    ;[0, 2, 3, 5, 7, 8].forEach((d, i) => {
      air(v, 0.1 + i * 0.17, 0.3, 0.025, 600, 2200)
      pluck(v, d, 0.5 + i * 0.17, 0.1)
    })
    musicBox(v, 13, 1.7, 0.1)
    ;[-3, -4, -5].forEach((d, i) => pluck(v, d, 1.9 + i * 0.13, 0.08))
    air(v, 1.9, 0.55, 0.045, 2400, 250)
    ;[-5, -3].forEach((d) => pluck(v, d, revealAt, 0.12))
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.08))
    jingle(v, revealAt, 5, 0.11, 0.04)
    pad(v, [-5, 0, 3], revealAt, 0.025, 2)
    ;[12, 13, 12, 15].forEach((d, i) => musicBox(v, d, revealAt + 1.45 + i * 0.11, 0.07))
  },
}

const GROUND = 722
const TOWER_X = 800
const CAT_X = 1220

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const BERRY = ['#f0587c', '#d13a60', '#fff4df'] as const
const MINT = ['#4cc9b0', '#2f9c86', '#fff4df'] as const
const ICE = ['#8fa8ff', '#6c82d6', '#ffb443'] as const
const AMBER = ['#ffb443', '#e08f2a', '#f0587c'] as const
const CREAM = ['#fff4df', '#e8d6b4', '#4cc9b0'] as const

type Paint = readonly [string, string, string]
interface Box { w: number; h: number; paint: Paint; dots?: boolean }

// Last entry is the tiny present that tips it over
const TOWER: (Box & { dx: number; heap: [number, number, number] })[] = [
  { w: 200, h: 64, paint: BERRY, dots: true, dx: 0, heap: [1060, GROUND, -3] },
  { w: 166, h: 52, paint: MINT, dx: 14, heap: [1238, GROUND, 2] },
  { w: 178, h: 48, paint: AMBER, dx: -12, heap: [1082, 660, 9] },
  { w: 136, h: 52, paint: ICE, dots: true, dx: 18, heap: [1402, GROUND, 7] },
  { w: 150, h: 40, paint: CREAM, dx: -8, heap: [1372, 668, -12] },
  { w: 108, h: 42, paint: BERRY, dx: 16, heap: [912, GROUND - 6, -17] },
  { w: 62, h: 38, paint: MINT, dx: -4, heap: [1500, GROUND, 24] },
]

const SIDE: (Box & { x: number; y: number; arrives?: number })[] = [
  { x: 190, y: GROUND, w: 172, h: 76, paint: ICE, dots: true },
  { x: 202, y: GROUND - 76, w: 118, h: 56, paint: AMBER },
  { x: 414, y: GROUND, w: 190, h: 62, paint: MINT },
  { x: 400, y: GROUND - 62, w: 142, h: 66, paint: CREAM, dots: true },
  { x: 420, y: GROUND - 128, w: 102, h: 48, paint: BERRY },
  { x: 605, y: GROUND, w: 112, h: 82, paint: AMBER, dots: true },
  { x: 184, y: GROUND - 132, w: 130, h: 54, paint: BERRY, arrives: 0 },
  { x: 594, y: GROUND - 82, w: 96, h: 58, paint: ICE, arrives: 1 },
  { x: 406, y: GROUND - 176, w: 126, h: 50, paint: AMBER, arrives: 2 },
  { x: 198, y: GROUND - 186, w: 90, h: 58, paint: MINT, arrives: 3 },
  { x: 608, y: GROUND - 140, w: 80, h: 50, paint: CREAM, arrives: 4 },
  { x: 418, y: GROUND - 226, w: 80, h: 48, paint: ICE, arrives: 5 },
]

const COVER = SIDE.map((box) => SIDE.findIndex((o) => Math.abs(o.x - box.x) < 30 && o.y < box.y && o.y >= box.y - box.h))

function Present({ w, h, paint: [fill, shade, ribbon], dots }: Box) {
  const lid = Math.min(20, h * 0.34)
  return (
    <>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={9} fill={fill} />
      <rect x={w / 2 - w * 0.2} y={-h + lid} width={w * 0.2} height={h - lid} rx={7} fill={shade} />
      {dots && [-0.36, -0.22, 0.2].map((f, i) => (
        <circle key={f} cx={f * w} cy={-(h - lid) * (i === 1 ? 0.3 : 0.65)} r={5} fill={ribbon} opacity={0.75} />
      ))}
      <rect x={-w / 2 + 6} y={-h + lid} width={w - 12} height={6} fill={shade} />
      <rect x={-11} y={-h} width={22} height={h} fill={ribbon} />
      <rect x={-w / 2 - 6} y={-h} width={w + 12} height={lid} rx={7} fill={fill} stroke={shade} strokeWidth={3} />
      <rect x={-11} y={-h} width={22} height={lid} fill={ribbon} />
      <rect x={-w / 2 + 6} y={-h + 4} width={w * 0.22} height={5} rx={2.5} fill="#fff4df" opacity={0.7} />
      <g transform={`translate(0 ${-h})`} fill={ribbon} stroke={shade} strokeWidth={3} strokeLinejoin="round">
        <path d="M-3 -2C-20 -32 -48 -22 -34 -6Q-24 2 -3 -2ZM3 -2C20 -32 48 -22 34 -6Q24 2 3 -2Z" />
        <rect x={-9} y={-11} width={18} height={13} rx={6} />
      </g>
    </>
  )
}

export default function TwelveDaysScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const tower = useRef<(SVGGElement | null)[]>([])
  const side = useRef<(SVGGElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])
  const cat = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const tail = useRef<SVGGElement>(null)
  const ears = useRef<(SVGGElement | null)[]>([])
  const pupils = useRef<SVGGElement>(null)
  const open = useRef<SVGGElement>(null)
  const dizzy = useRef<SVGGElement>(null)
  const happy = useRef<SVGPathElement>(null)
  const swirls = useRef<(SVGPathElement | null)[]>([])
  const gasp = useRef<SVGEllipseElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const sweat = useRef<SVGPathElement>(null)
  const bird = useRef<SVGGElement>(null)
  const wing = useRef<SVGGElement>(null)
  const burst = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const beat = (t + 2.6) % 4.5
    const hop = !answering && t > 1.5 && beat < 0.45 ? Math.sin((beat / 0.45) * Math.PI) : 0
    const scare = !answering && t > 1.5 && beat < 1.8 ? Math.exp(-beat * 1.6) : 0
    const tap = answering && t > 1.7 ? Math.exp(-(t - 1.7) * 6) : 0
    const fall = answering ? span(t, 1.85, revealAt) ** 2.4 : 0
    const land = span(since, 0, 0.45)

    const gather = answering ? smooth(span(t, 0.3, 1.7)) : 0
    const wobble = Math.sin(t * (2.1 + gather * 5)) * (10 + scare * 30 + gather * 22) * (1 - fall)

    let top = 0
    TOWER.forEach((box, i) => {
      const el = tower.current[i]
      if (!el) return
      const tiny = i === TOWER.length - 1
      const lift = top
      top += box.h
      const rise = (lift / 292) ** 1.6
      let x = TOWER_X + box.dx + wobble * rise
      let y = GROUND - lift + tap * 8 * (i / 6)
      let r = (wobble * rise) / 7
      if (!answering) {
        const drop = span(t, 0.1 + i * 0.09, 0.55 + i * 0.09)
        y -= (1 - drop * drop) * 750
        if (i === TOWER.length - 2) y -= hop * 34
        r += i === TOWER.length - 2 ? hop * -7 : 0
      }
      if (tiny) {
        const float = span(t, 1.1, 1.7)
        el.setAttribute('opacity', answering && float > 0 ? '1' : '0')
        x += Math.sin(float * 9) * 60 * (1 - float)
        y -= (1 - float) * 330
        r += Math.sin(float * 9) * 18 * (1 - float)
      }
      if (fall > 0) {
        const a = fall * 1.25
        const px = TOWER_X + 100
        const ox = x - px
        const oy = y - GROUND
        x = px + ox * Math.cos(a) - oy * Math.sin(a) * (1 + fall * 0.12 * (i / 6))
        y = Math.min(GROUND, GROUND + ox * Math.sin(a) * 0.3 + oy * Math.cos(a))
        r += fall * 72
      }
      if (since > 0) {
        const [hx, hy, hr] = box.heap
        const p = smooth(land)
        x = mix(x, hx, p)
        y = mix(y, hy, p) - Math.sin(land * Math.PI) * (40 + i * 14) - Math.abs(Math.sin(span(since, 0.45, 0.75) * Math.PI)) * 10
        r = mix(r, hr, p)
      }
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${r})`)
      const covered = since <= 0.05 && (i < TOWER.length - 2 || (i === TOWER.length - 2 && answering && t > 1.7))
      el.lastElementChild?.setAttribute('opacity', covered ? '0' : '1')
    })

    SIDE.forEach((box, i) => {
      const el = side.current[i]
      if (!el) return
      const jump = since > 0 ? Math.abs(Math.sin(since * 11)) * 26 * Math.exp(-since * 4) * (1 + (GROUND - box.y) / 120) : 0
      let x = box.x
      let y = box.y - jump
      let r = 0
      let squash = 0
      if (box.arrives === undefined) {
        const drop = answering ? 1 : span(t, 0.05 + i * 0.07, 0.5 + i * 0.07)
        y -= (1 - drop * drop) * 750
        const thud = answering ? 9 : t - (0.5 + i * 0.07)
        squash = thud > 0 ? Math.sin(thud * 20) * 0.08 * Math.exp(-thud * 7) : 0
      } else {
        const start = 0.1 + box.arrives * 0.17
        const p = span(t, start, start + 0.45)
        el.setAttribute('opacity', answering && p > 0 ? '1' : '0')
        x = mix(-380, box.x, p)
        y = mix(560, box.y, p) - Math.sin(p * Math.PI) * 190 - jump
        r = (1 - p) * -200
        const thud = t - start - 0.45
        squash = thud > 0 ? Math.sin(thud * 20) * 0.14 * Math.exp(-thud * 7) : 0
      }
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${1 + squash} ${1 - squash})`)
      const above = SIDE[COVER[i]!]
      const hidden = above && (above.arrives === undefined || (answering && t > 0.55 + above.arrives * 0.17))
      el.lastElementChild?.setAttribute('opacity', hidden ? '0' : '1')
    })

    const enter = answering ? 1 : back(span(t, 0.3, 1))
    const bonk = since > 0 ? Math.sin(since * 16) * 0.16 * Math.exp(-since * 4) : 0
    const cower = answering ? smooth(span(t, 1.85, 2.25)) * (1 - span(since, 0, 0.2)) : 0
    const breathe = Math.sin(t * 2.4) * 0.012
    cat.current?.setAttribute(
      'transform',
      `translate(${CAT_X} ${GROUND}) scale(${enter * (1 + bonk + cower * 0.08)} ${enter * (1 - bonk - cower * 0.14 + breathe)})`,
    )
    head.current?.setAttribute('transform', `rotate(${since > 0 ? Math.sin(since * 7) * 9 * Math.exp(-since * 1.4) : -scare * 6 - cower * 8})`)
    tail.current?.setAttribute('transform', `translate(62 -26) rotate(${Math.sin(t * 1.8) * 8 + scare * 14})`)
    const flat = Math.max(scare, cower)
    ears.current.forEach((el, i) => el?.setAttribute('transform', `translate(${i ? 52 : -52} -204) rotate(${(i ? 1 : -1) * (12 + flat * 48)})`))

    const isDizzy = since > 0 && since < 1.5
    const isHappy = since >= 1.5
    open.current?.setAttribute('opacity', isDizzy || isHappy ? '0' : '1')
    dizzy.current?.setAttribute('opacity', isDizzy ? '1' : '0')
    happy.current?.setAttribute('opacity', isHappy ? '1' : '0')
    swirls.current.forEach((el, i) => el?.setAttribute('transform', `translate(${i ? 32 : -32} -168) rotate(${(i ? -1 : 1) * t * 420})`))
    const glance = answering && t > 0.1 && t < 1.1 ? 1 : 0
    pupils.current?.setAttribute('transform', `translate(${mix(-7, -10, flat) + wobble * 0.08} ${glance ? 1 : -5})`)
    gasp.current?.setAttribute('opacity', flat > 0.3 || isDizzy ? '1' : '0')
    grin.current?.setAttribute('opacity', flat > 0.3 || isDizzy ? '0' : '1')
    const drip = (t % 2.25) / 2.25
    sweat.current?.setAttribute('transform', `translate(-96 ${-196 + drip * 36})`)
    sweat.current?.setAttribute('opacity', String(since > 0 ? 0 : Math.sin(drip * Math.PI)))

    stars.current.forEach((el, i) => {
      const a = t * 3.4 + (i * Math.PI * 2) / 3
      const show = back(span(since, 0.2 + i * 0.08, 0.5 + i * 0.08)) * (1 - span(since, 1.25, 1.45))
      el?.setAttribute('transform', `translate(${CAT_X + Math.cos(a) * 112} ${GROUND - 232 + Math.sin(a) * 24}) scale(${Math.max(0, show)})`)
    })

    const fly = span(since, 0.6, 1.5)
    const settle = since - 1.5
    const flutter = settle < 0 ? Math.sin(t * 34) * 46 : -Math.abs(Math.sin(t * 20)) * 30 * Math.exp(-settle * 3)
    const bob = settle > 0 ? Math.sin(settle * 18) * 0.14 * Math.exp(-settle * 5) : 0
    bird.current?.setAttribute(
      'transform',
      `translate(${mix(1780, CAT_X + 4, smooth(fly))} ${mix(330, GROUND - 222, fly * fly) - Math.sin(fly * Math.PI) * 70}) rotate(${settle > 0 ? Math.sin(t * 1.6) * 4 : 0}) scale(${1 + bob} ${1 - bob})`,
    )
    bird.current?.setAttribute('opacity', fly > 0 ? '1' : '0')
    wing.current?.setAttribute('transform', `translate(12 -40) rotate(${flutter})`)

    const boom = span(since, 0, 0.55)
    burst.current?.setAttribute('opacity', boom > 0 && boom < 1 ? String(1 - boom) : '0')
    burst.current?.setAttribute('transform', `translate(1220 640) scale(${0.6 + smooth(boom) * 0.6})`)
  }, answering ? 6 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <rect x={60} y={GROUND - 4} width={1480} height={18} rx={9} fill="#493379" />

      {SIDE.map((box, i) => (
        <g key={i} ref={(el) => { side.current[i] = el }} opacity={box.arrives === undefined ? 1 : 0}>
          <Present {...box} />
        </g>
      ))}

      <g ref={cat} transform="scale(0)">
        <g ref={tail}>
          <path d="M0 0C70 14 96 -30 70 -78" fill="none" stroke="#e08f2a" strokeWidth={34} strokeLinecap="round" />
          <circle cx={70} cy={-78} r={17} fill="#fff4df" />
        </g>
        <path d="M-84 -6C-94 -84 -54 -130 0 -130C54 -130 94 -84 84 -6Q80 2 66 2H-66Q-80 2 -84 -6Z" fill="#ffb443" />
        <ellipse cy={-48} rx={46} ry={48} fill="#fff4df" />
        <path d="M-84 -50l28 6M-82 -26l24 2M84 -50l-28 6M82 -26l-24 2" stroke="#e08f2a" strokeWidth={10} strokeLinecap="round" />
        <g fill="#ffb443" stroke="#e08f2a" strokeWidth={5}>
          <ellipse cx={-30} cy={-6} rx={25} ry={14} />
          <ellipse cx={30} cy={-6} rx={25} ry={14} />
        </g>

        <g transform="translate(0 -100)">
          <g ref={head} transform="rotate(0)">
            <g transform="translate(0 100)">
              {[0, 1].map((i) => (
                <g key={i} ref={(el) => { ears.current[i] = el }}>
                  <path d="M-34 8Q-12 -52 0 -52Q12 -52 34 8Z" fill="#ffb443" stroke="#ffb443" strokeWidth={10} strokeLinejoin="round" />
                  <path d="M-16 2Q-4 -32 0 -32Q4 -32 16 2Z" fill="#f0587c" />
                </g>
              ))}
              <ellipse cy={-156} rx={84} ry={68} fill="#ffb443" />
              <path d="M0 -222v22M-24 -219l5 18M24 -219l-5 18" stroke="#e08f2a" strokeWidth={9} strokeLinecap="round" />
              <ellipse cy={-130} rx={40} ry={27} fill="#fff4df" />

              <g ref={open}>
                <circle cx={-32} cy={-168} r={23} fill="#fff4df" />
                <circle cx={32} cy={-168} r={23} fill="#fff4df" />
                <g ref={pupils}>
                  {[-32, 32].map((x) => (
                    <g key={x}>
                      <circle cx={x} cy={-168} r={12} fill="#1d1238" />
                      <circle cx={x - 4} cy={-172} r={4} fill="#fff4df" />
                    </g>
                  ))}
                </g>
              </g>
              <g ref={dizzy} opacity={0}>
                <circle cx={-32} cy={-168} r={23} fill="#fff4df" />
                <circle cx={32} cy={-168} r={23} fill="#fff4df" />
                {[0, 1].map((i) => (
                  <path key={i} ref={(el) => { swirls.current[i] = el }} d="M0 0a4 4 0 0 1 8 0a8 8 0 0 1 -16 0a12 12 0 0 1 24 0a16 16 0 0 1 -32 0" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
                ))}
              </g>
              <path ref={happy} opacity={0} d="M-50 -163Q-32 -188 -14 -163M14 -163Q32 -188 50 -163" fill="none" stroke="#1d1238" strokeWidth={9} strokeLinecap="round" />

              <path d="M-10 -143H10L0 -132Z" fill="#f0587c" stroke="#f0587c" strokeWidth={6} strokeLinejoin="round" />
              <path ref={grin} d="M-20 -122Q-10 -112 0 -124Q10 -112 20 -122" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
              <ellipse ref={gasp} cy={-115} rx={10} ry={13} fill="#1d1238" opacity={0} />
              <path d="M-56 -136l-52 -8M-56 -123l-50 8M56 -136l52 -8M56 -123l50 8" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
              <path ref={sweat} d="M0 -18Q14 4 12 10A12 12 0 0 1 -12 10Q-14 4 0 -18Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={3} />
            </g>
          </g>
        </g>

        <path d="M-58 -102Q0 -78 58 -102" fill="none" stroke="#4cc9b0" strokeWidth={22} strokeLinecap="round" />
        <path d="M28 -88l12 40" stroke="#4cc9b0" strokeWidth={22} strokeLinecap="round" />
      </g>

      {TOWER.map((box, i) => (
        <g key={i} ref={(el) => { tower.current[i] = el }} opacity={i === TOWER.length - 1 ? 0 : 1} transform="translate(0 -900)">
          <Present {...box} />
        </g>
      ))}

      <g ref={burst} opacity={0} stroke="#fff4df" strokeWidth={13} strokeLinecap="round">
        <path d="M-280 -20L-350 -42M-240 -110L-296 -162M240 -110L296 -162M280 -20L350 -42M-120 -170L-146 -232M120 -170L146 -232" />
      </g>

      {[0, 1, 2].map((i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -22Q5 -5 22 0Q5 5 0 22Q-5 5 -22 0Q-5 -5 0 -22Z" fill="#fff4df" />
        </g>
      ))}

      <g ref={bird} opacity={0}>
        <path d="M-12 -8v14M14 -8v14" stroke="#ffb443" strokeWidth={7} strokeLinecap="round" />
        <path d="M30 -48Q68 -74 76 -58Q70 -34 38 -24Z" fill="#c4603f" />
        <ellipse cx={4} cy={-35} rx={47} ry={35} fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} />
        <circle cx={-27} cy={-63} r={27} fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} />
        <ellipse cx={-20} cy={-33} rx={24} ry={24} fill="#fff4df" />
        <path d="M-27 -90Q-30 -112 -12 -112" fill="none" stroke="#c4603f" strokeWidth={8} strokeLinecap="round" />
        <circle cx={-34} cy={-68} r={6} fill="#1d1238" />
        <ellipse cx={-22} cy={-55} rx={9} ry={6} fill="#f0587c" />
        <path d="M-50 -66L-74 -57L-49 -52Z" fill="#ffb443" stroke="#ffb443" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-68 -55q-2 10 -6 14" fill="none" stroke="#2f9c86" strokeWidth={5} strokeLinecap="round" />
        <path d="M-75 -43C-66 -41 -68 -30 -63 -23C-55 -12 -63 1 -76 1C-89 1 -95 -12 -87 -23C-82 -30 -84 -41 -75 -43Z" fill="#c9dc5a" stroke="#fff4df" strokeWidth={3} />
        <ellipse cx={-70} cy={-38} rx={10} ry={5} fill="#4cc9b0" transform="rotate(-30 -70 -38)" />
        <g ref={wing}>
          <path d="M-10 -8Q34 -22 46 6Q20 30 -6 12Q-18 2 -10 -8Z" fill="#c4603f" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  )
}
