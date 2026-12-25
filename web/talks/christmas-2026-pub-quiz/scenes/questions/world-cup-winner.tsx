import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

const WHIP = 0.55
const LATE_SHOT = 3.0
const BONK = 3.7

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.035, 400, 1600)
    ;[0, 3, 5].forEach((d, i) => pluck(v, d, 0.55 + i * 0.18, 0.09))
    musicBox(v, 8, 1.35, 0.07)
    musicBox(v, 7, 1.6, 0.07)
  },
  answer: (v) => {
    air(v, WHIP, 0.6, 0.045, 500, 3200)
    for (let i = 0; i < 10; i++) pluck(v, -5 + i, 1.1 + i * 0.1, 0.05 + i * 0.005)
    air(v, revealAt, 0.5, 0.05, 1800, 500)
    ;[0, 3, 5, 7, 10].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, 0, 3], revealAt, 0.035, 2.2)
    jingle(v, revealAt, 6, 0.12, 0.035)
    pluck(v, -5, LATE_SHOT, 0.14)
    air(v, LATE_SHOT, 0.65, 0.035, 600, 2000)
    pluck(v, -3, BONK, 0.14)
    ;[8, 10, 12].forEach((d, i) => musicBox(v, d, BONK + 0.15 + i * 0.12, 0.08))
  },
}

const CX = 800
const FLOOR = 724
const LIFT = 68
const RIM = 206

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const noise = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}
const wobble = (since: number, speed: number, decay: number) => (since > 0 ? Math.sin(since * speed) * Math.exp(-since * decay) : 0)

const NEUTRAL = ['#4cc9b0', '#8fa8ff', '#fff4df', '#f0587c', '#ffb443']
const VICTORY = ['#ff4d5e', '#ffc93c', '#ff4d5e', '#ffc93c', '#fff4df']

const CANNONS = [
  { x: 320, dir: 1 },
  { x: 1280, dir: -1 },
]
const ANGLE = 44
const MUZZLE = 182
const PIVOT_Y = 652
const mouthOf = (c: (typeof CANNONS)[number]) => ({
  x: c.x + c.dir * MUZZLE * Math.cos((ANGLE * Math.PI) / 180),
  y: PIVOT_Y - MUZZLE * Math.sin((ANGLE * Math.PI) / 180),
})

const STARS = [
  [525, 460, 1], [575, 650, 0.6], [1075, 450, 0.8], [1030, 660, 0.65], [110, 480, 0.7], [1490, 500, 0.9],
] as const

function Ball({ r }: { r: number }) {
  return (
    <g>
      <circle r={r} fill="#fff4df" />
      <path d={`M0 ${r}A${r} ${r} 0 0 0 ${r} 0A${r * 1.25} ${r * 1.25} 0 0 1 0 ${r}Z`} fill="#d9c9ec" />
      <g fill="#35245f" stroke="#35245f" strokeLinejoin="round" strokeWidth={r * 0.08}>
        <path transform={`scale(${r / 44})`} d="M0 -15L14 -5L9 12H-9L-14 -5Z" />
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} transform={`rotate(${a}) scale(${r / 44})`} d="M-11 -41Q0 -45 11 -41L8 -33L0 -29L-8 -33Z" />
        ))}
      </g>
      <g stroke="#35245f" strokeWidth={r * 0.06}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} transform={`rotate(${a})`} d={`M0 ${-r * 0.3}V${-r * 0.68}`} />
        ))}
      </g>
    </g>
  )
}

export default function WorldCupWinnerScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const carts = useRef<(SVGGElement | null)[]>([])
  const barrels = useRef<(SVGGElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])
  const puffs = useRef<(SVGGElement | null)[]>([])
  const drift = useRef<(SVGRectElement | null)[]>([])
  const burst = useRef<(SVGRectElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])
  const rays = useRef<SVGGElement>(null)
  const plinth = useRef<SVGRectElement>(null)
  const plinthTop = useRef<SVGGElement>(null)
  const trophy = useRef<SVGGElement>(null)
  const sheet = useRef<SVGGElement>(null)
  const open = useRef<SVGGElement>(null)
  const shut = useRef<SVGGElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const smile = useRef<SVGPathElement>(null)
  const gasp = useRef<SVGEllipseElement>(null)
  const ball = useRef<SVGGElement>(null)

  useFrame((clock) => {
    const t = clock + (answering ? 9 : 0)
    const since = t - revealAt
    const bonked = t - BONK

    CANNONS.forEach((c, i) => {
      const enter = answering ? 1 : back(span(t, 0.05, 0.9))
      const x = c.x - c.dir * 800 * (1 - enter)
      carts.current[i]?.setAttribute('transform', `translate(${x} ${PIVOT_Y}) scale(${c.dir} 1)`)

      const hiccup = (t - 1.8 - i * 2.6) % 5.2
      const hic = !answering && t > 1.8 + i * 2.6 ? wobble(hiccup, 16, 6) : 0
      const fired = answering ? wobble(since, 14, 4) + (i === 1 ? wobble(t - LATE_SHOT, 14, 4) : 0) : 0
      const aim = answering ? Math.sin(span(t, 1.1, revealAt) * Math.PI) * 6 : Math.sin(t * 1.6 + i * 2) * 3
      const recoil = Math.abs(fired) * 34 + Math.abs(hic) * 12
      const swell = 1 + hic * 0.09 + (answering ? 0.1 * smooth(span(t, 1.4, revealAt)) * (since < 0 ? 1 : 0) : 0)
      barrels.current[i]?.setAttribute('transform', `rotate(${-ANGLE - aim}) translate(${-recoil} 0) scale(1 ${swell})`)

      const lit = answering && ((t > 1.1 && t < revealAt) || (i === 1 && t > 2.6 && t < LATE_SHOT))
      sparks.current[i]?.setAttribute('opacity', lit ? '1' : '0')
      sparks.current[i]?.setAttribute('transform', `translate(-78 -62) rotate(${t * 400}) scale(${1 + 0.3 * Math.sin(t * 30)})`)

      const m = mouthOf(c)
      const age = answering ? (i === 1 && t >= LATE_SHOT ? t - LATE_SHOT : since) : t > 1.8 + i * 2.6 ? hiccup : -1
      const puff = puffs.current[i]
      const p = age / 0.9
      puff?.setAttribute('opacity', p > 0 && p < 1 ? String((1 - p) * 0.9) : '0')
      puff?.setAttribute('transform', `translate(${m.x + c.dir * p * 30} ${m.y - p * 34}) scale(${(answering ? 1.2 : 0.55) * (0.4 + back(clamp(p)))})`)
    })

    drift.current.forEach((el, i) => {
      if (!el) return
      const speed = 34 + noise(i, 1) * 40
      const y = -30 + ((noise(i, 2) * 790 + t * speed) % 790)
      const x = noise(i, 3) * 1600 + Math.sin(t * 0.9 + i) * 34
      const show = answering ? smooth(span(t, revealAt + 1.2, revealAt + 2.6)) : smooth(span(t, 0.2, 1.4))
      const dim = y < 420 ? 0.3 : 0.85
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${t * 40 + i * 47}) scale(1 ${Math.cos(t * 2.2 + i)})`)
      el.setAttribute('opacity', String(show * dim))
    })

    burst.current.forEach((el, i) => {
      if (!el) return
      const c = CANNONS[i % 2]!
      const age = since - noise(i, 4) * 0.18
      if (!answering || age < 0 || age > 4.5) return el.setAttribute('opacity', '0')
      const m = mouthOf(c)
      const a = ((24 + noise(i, 5) * 56) * Math.PI) / 180
      const power = 420 + noise(i, 6) * 900
      const reach = (1 - Math.exp(-age * 2.4)) / 2.4
      const fall = 90 + noise(i, 7) * 80
      const x = m.x + c.dir * Math.cos(a) * power * reach + Math.sin(age * 4 + i) * 14 * Math.min(1, age)
      const y = m.y - (Math.sin(a) * power + fall) * reach + fall * age
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${age * 260 + i * 31}) scale(1 ${Math.cos(age * 7 + i)})`)
      el.setAttribute('opacity', String((y < 420 && age > 0.9 ? 0.45 : 1) * (1 - span(y, 690, 735)) * (1 - span(age, 3.5, 4.5))))
    })

    const rise = answering ? smooth(span(t, 1.1, revealAt - 0.1)) : 0
    const lift = LIFT * (answering ? rise + wobble(since + 0.1, 14, 5) * 0.12 : 0)
    const shake = answering && t > 1.1 && since < 0 ? Math.sin(t * 48) * 3 : 0
    plinth.current?.setAttribute('y', String(FLOOR - lift))
    plinth.current?.setAttribute('height', String(Math.max(0, lift)))
    plinthTop.current?.setAttribute('transform', `translate(${CX + shake} ${FLOOR - lift})`)

    const hop = answering && since > 0 && since < 0.55 ? Math.sin((since / 0.55) * Math.PI) * 30 : 0
    const squash =
      (answering ? wobble(since - 0.55, 17, 5) * 0.1 + wobble(bonked, 19, 4.5) * 0.16 : 0) +
      (answering && since > 1.6 ? Math.sin(t * 3) * 0.012 : 0)
    trophy.current?.setAttribute('transform', `translate(${CX + shake} ${FLOOR - lift - hop}) scale(${1 + squash} ${1 - squash})`)

    const enter = answering ? 1 : back(span(t, 0, 0.8))
    const beat = (t - 1.3) % 3.6
    const jump = !answering && t > 1.3 && beat < 0.9 ? Math.abs(Math.sin((beat / 0.45) * Math.PI)) * (beat < 0.45 ? 22 : 10) : 0
    const landing = !answering && t > 1.3 ? wobble(beat - 0.9, 18, 5) * 0.09 : 0
    const tremble = answering ? Math.sin(t * 40) * 4 * span(t, 0, WHIP) : 0
    const whip = answering ? span(t, WHIP, WHIP + 0.6) : 0
    const pull = whip ** 2
    sheet.current?.setAttribute(
      'transform',
      `translate(${CX + pull * 1500} ${FLOOR - jump - Math.sin(whip * Math.PI) * 70}) rotate(${tremble * 0.6 + pull * 28 + (jump ? Math.sin(t * 14) * 3 : 0)}) scale(${enter * (1 + landing)} ${enter * (1 - landing)}) skewX(${-Math.sin(whip * Math.PI) * 24})`,
    )
    sheet.current?.setAttribute('opacity', whip < 1 ? '1' : '0')

    const delighted = answering && since >= 0
    const dazed = delighted && bonked > 0 && bonked < 1.1
    const glance = delighted && bonked >= 1.1 && (bonked - 1.1) % 3.4 < 1.4
    const happy = delighted && bonked >= 1.1 && !glance
    open.current?.setAttribute('opacity', delighted && !happy ? '1' : '0')
    shut.current?.setAttribute('opacity', happy ? '1' : '0')
    const cross = dazed ? 7 : 0
    const up = dazed || glance ? -8 : 0
    pupils.current?.children[0]?.setAttribute('transform', `translate(${cross} ${up})`)
    pupils.current?.children[1]?.setAttribute('transform', `translate(${-cross} ${up})`)
    grin.current?.setAttribute('opacity', delighted && !dazed ? '1' : '0')
    gasp.current?.setAttribute('opacity', dazed ? '1' : '0')
    smile.current?.setAttribute('opacity', delighted ? '0' : '1')

    const m = mouthOf(CANNONS[1]!)
    const fly = span(t, LATE_SHOT, BONK)
    const perch = FLOOR - LIFT - RIM - 6
    const bx = fly < 1 ? m.x + (CX - m.x) * fly : CX
    const by = fly < 1 ? m.y + (perch - m.y) * fly - 340 * fly * (1 - fly) : perch - Math.abs(wobble(bonked, 9, 3.5)) * 34
    ball.current?.setAttribute('transform', `translate(${bx} ${by}) rotate(${(1 - fly) * 540 + wobble(bonked, 8, 3) * 25})`)
    ball.current?.setAttribute('opacity', answering && t >= LATE_SHOT ? '1' : '0')

    const glow = answering ? smooth(span(t, revealAt, revealAt + 0.5)) : 0
    rays.current?.setAttribute('opacity', String(glow * 0.2))
    rays.current?.setAttribute('transform', `translate(${CX} 604) scale(${0.6 + 0.4 * back(glow)} ${(0.6 + 0.4 * back(glow)) * 0.46}) rotate(${t * 9})`)

    stars.current.forEach((el, i) => {
      const [x, y, s] = STARS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.08, revealAt + 0.45 + i * 0.08)) : back(span(t, 0.5 + i * 0.1, 1 + i * 0.1)) * 0.6
      const twinkle = 1 + 0.22 * Math.sin(t * 2.4 + i * 1.7)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle})`)
    })
  }, answering ? 6 : 1.2)

  const under = answering ? 1 : 0

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {Array.from({ length: 40 }, (_, i) => (
        <rect key={i} ref={(el) => { drift.current[i] = el }} x={-7} y={-11} width={14} height={22} rx={4} fill={(answering ? VICTORY : NEUTRAL)[i % 5]} opacity={0} />
      ))}

      <clipPath id="world-cup-winner-floor">
        <rect x={-400} y={400} width={2400} height={FLOOR - 400} />
      </clipPath>
      <g clipPath="url(#world-cup-winner-floor)">
        <g ref={rays} opacity={0} fill="#ffc93c">
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d="M0 0L-52 -430L52 -430Z" transform={`rotate(${(i * 360) / 14})`} />
          ))}
        </g>
      </g>

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -32Q7 -7 32 0Q7 7 0 32Q-7 7 -32 0Q-7 -7 0 -32Z" fill="#fff4df" />
        </g>
      ))}

      {Array.from({ length: 120 }, (_, i) => (
        <rect key={i} ref={(el) => { burst.current[i] = el }} x={-8} y={-12} width={i % 3 ? 16 : 11} height={i % 3 ? 24 : 34} rx={4} fill={VICTORY[(i >> 1) % 5]} opacity={0} />
      ))}
      <g opacity={under}>
        <rect ref={plinth} x={CX - 160} width={320} y={FLOOR} height={0} rx={12} fill="#4cc9b0" />
        <g ref={plinthTop} transform={`translate(${CX} ${FLOOR})`}>
          <rect x={-178} y={-4} width={356} height={18} rx={9} fill="#fff4df" />
        </g>
      </g>

      <g ref={trophy} opacity={under}>
        <g fill="none" strokeLinecap="round">
          <path d="M-96 -188C-184 -206 -180 -108 -62 -108M96 -188C184 -206 180 -108 62 -108" stroke="#fff4df" strokeWidth={36} />
          <path d="M-96 -188C-184 -206 -180 -108 -62 -108M96 -188C184 -206 180 -108 62 -108" stroke="#ffb443" strokeWidth={22} />
        </g>
        <path d="M-30 -92Q-12 -60 -42 -34H42Q12 -60 30 -92Z" fill="#e08f2a" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
        <rect x={-88} y={-38} width={176} height={38} rx={14} fill="#ffb443" stroke="#fff4df" strokeWidth={7} />
        <rect x={-52} y={-27} width={104} height={15} rx={7} fill="#e08f2a" />
        <path d="M-112 -200H112C110 -116 70 -74 0 -74C-70 -74 -110 -116 -112 -200Z" fill="#ffb443" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M108 -196C104 -118 66 -80 0 -79C50 -96 76 -136 78 -196Z" fill="#e08f2a" />
        <path d="M-90 -178C-88 -146 -78 -124 -64 -110" fill="none" stroke="#fff4df" strokeWidth={12} strokeLinecap="round" opacity={0.8} />
        <rect x={-126} y={-218} width={252} height={28} rx={14} fill="#ffc96b" stroke="#fff4df" strokeWidth={7} />

        <g ref={open} opacity={0}>
          <ellipse cx={-38} cy={-154} rx={21} ry={24} fill="#fff4df" />
          <ellipse cx={38} cy={-154} rx={21} ry={24} fill="#fff4df" />
          <g ref={pupils} fill="#1d1238">
            <circle cx={-36} cy={-152} r={11} />
            <circle cx={36} cy={-152} r={11} />
          </g>
        </g>
        <g ref={shut} opacity={0} fill="none" stroke="#1d1238" strokeWidth={9} strokeLinecap="round">
          <path d="M-58 -148Q-38 -174 -18 -148M18 -148Q38 -174 58 -148" />
        </g>
        <ellipse cx={-70} cy={-124} rx={15} ry={9} fill="#f0587c" />
        <ellipse cx={70} cy={-124} rx={15} ry={9} fill="#f0587c" />
        <path ref={smile} d="M-20 -122Q0 -108 20 -122" fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" />
        <path ref={grin} d="M-30 -126H30Q26 -92 0 -92Q-26 -92 -30 -126Z" fill="#1d1238" stroke="#1d1238" strokeWidth={6} strokeLinejoin="round" opacity={0} />
        <ellipse ref={gasp} cy={-112} rx={13} ry={15} fill="#1d1238" opacity={0} />
      </g>

      <g ref={ball} opacity={0}>
        <Ball r={46} />
      </g>

      <g ref={sheet} transform={`translate(${CX} ${FLOOR})`}>
        <path d="M-196 0C-172 -44 -166 -92 -176 -150C-184 -204 -146 -226 -112 -224C-76 -262 76 -262 112 -224C146 -226 184 -204 176 -150C166 -92 172 -44 196 0Q163 -22 131 0Q98 -22 65 0Q33 -22 0 0Q-33 -22 -65 0Q-98 -22 -131 0Q-163 -22 -196 0Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <g fill="none" stroke="#6c82d6" strokeWidth={14} strokeLinecap="round">
          <path d="M-126 -190Q-112 -110 -134 -30M128 -188Q112 -112 134 -30M-78 -76Q-72 -46 -70 -26M76 -80Q70 -50 68 -26" />
        </g>
        <path d="M-150 -180Q-132 -218 -84 -224" fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        <path d="M-38 -148C-36 -196 46 -196 42 -150C40 -122 2 -126 2 -92" fill="none" stroke="#fff4df" strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={2} cy={-48} r={18} fill="#fff4df" />
      </g>

      {CANNONS.map((c, i) => (
        <g key={i} ref={(el) => { carts.current[i] = el }} transform={`translate(${c.x} ${PIVOT_Y}) scale(${c.dir} 1)`}>
          <g transform="translate(-140 36)">
            <g transform="translate(-34 0)"><Ball r={34} /></g>
            <g transform="translate(30 4)"><Ball r={30} /></g>
          </g>
          <g ref={(el) => { barrels.current[i] = el }} transform={`rotate(${-ANGLE})`}>
            <path d="M-58 -26Q-92 -40 -88 -66" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
            <circle cx={-74} r={17} fill="#2f9c86" stroke="#fff4df" strokeWidth={7} />
            <path d="M-40 -46L164 -62V62L-40 46Q-72 34 -72 0Q-72 -34 -40 -46Z" fill="#4cc9b0" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
            <path d="M-40 16L160 24V58L-40 42Q-60 34 -66 16Z" fill="#2f9c86" />
            <path d="M24 -48L60 -51V51L24 48Z M96 -54L124 -56V56L96 54Z" fill="#fff4df" />
            <rect x={156} y={-74} width={30} height={148} rx={14} fill="#8fa8ff" stroke="#fff4df" strokeWidth={8} />
          </g>
          <circle cy={12} r={56} fill="#35245f" stroke="#fff4df" strokeWidth={14} />
          {[0, 45, 90, 135].map((a) => (
            <path key={a} d="M-46 12H46" stroke="#fff4df" strokeWidth={9} transform={`rotate(${a} 0 12)`} />
          ))}
          <circle cy={12} r={17} fill="#ffb443" />
          <g ref={(el) => { sparks.current[i] = el }} opacity={0}>
            <path d="M0 -28L7 -7L28 0L7 7L0 28L-7 7L-28 0L-7 -7Z" fill="#ffc93c" />
          </g>
        </g>
      ))}

      {CANNONS.map((_, i) => (
        <g key={i} ref={(el) => { puffs.current[i] = el }} opacity={0} fill="#fff4df">
          <circle r={32} />
          <circle cx={-30} cy={14} r={21} />
          <circle cx={30} cy={12} r={23} />
          <circle cx={6} cy={-26} r={20} />
        </g>
      ))}
    </svg>
  )
}
