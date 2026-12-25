import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.9, 0.035, 300, 1400)
    pluck(v, -3, 0.45, 0.07)
    pluck(v, 0, 0.75, 0.09)
    pluck(v, 2, 1.0, 0.09)
    musicBox(v, 7, 1.4, 0.07)
    musicBox(v, 9, 1.65, 0.07)
  },
  answer: (v) => {
    ;[0.6, 0.95, 1.3].forEach((at, i) => pluck(v, 3 + i * 2, at, 0.07))
    air(v, 1.8, 0.45, 0.045, 2400, 300)
    pluck(v, -5, revealAt, 0.14)
    ;[0, 3, 5, 8].forEach((d, i) => bell(v, d, revealAt + i * 0.03, 0.09))
    pad(v, [-5, -2, 0, 3], revealAt, 0.025, 2.4)
    ;[2.5, 2.68, 2.86, 3.04].forEach((at, i) => pluck(v, 5 + i, at, 0.06))
    musicBox(v, 12, 3.22, 0.08)
    ;[3.45, 3.65, 3.85].forEach((at, i) => pluck(v, 8 - i, at, 0.06))
    ;[7, 10].forEach((d, i) => musicBox(v, d, 4.1 + i * 0.16, 0.07))
  },
}

const DECK = 585
const WATER = 668

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

const BRIDGE = 'M420 585H1180V712H1124C1090 660 960 636 800 636C640 636 510 660 476 712H420Z'
// The third segment is the one the gull is holding
const SEGMENTS = [
  { from: 420, to: 572, at: 0.1 },
  { from: 572, to: 724, at: 0.4 },
  { from: 724, to: 876, at: 0 },
  { from: 876, to: 1028, at: 0.55 },
  { from: 1028, to: 1180, at: 0.25 },
]
const LAMPS = [[450, 0], [712, 1], [888, 3], [1155, 4]] as const

const STARS = [
  [95, 420, 0.8], [480, 438, 0.9], [620, 405, 0.6], [965, 385, 0.6], [1150, 420, 0.9], [1510, 415, 0.8],
] as const

const CITY = [
  { x: 120, kind: 'house', h: 92, w: 84, fill: '#f0587c' },
  { x: 186, kind: 'tower', h: 178, w: 34, fill: '#fff4df' },
  { x: 278, kind: 'dome', h: 92, w: 150, fill: '#ffb443' },
  { x: 374, kind: 'house', h: 74, w: 66, fill: '#8fa8ff' },
  { x: 1222, kind: 'house', h: 80, w: 70, fill: '#ffb443' },
  { x: 1318, kind: 'dome', h: 92, w: 150, fill: '#f0587c' },
  { x: 1412, kind: 'tower', h: 178, w: 34, fill: '#fff4df' },
  { x: 1478, kind: 'house', h: 96, w: 80, fill: '#4cc9b0' },
] as const

function Building({ kind, w, h, fill }: (typeof CITY)[number]) {
  const windows = (y: number, xs: number[]) =>
    xs.map((x) => <path key={x} d={`M${x - 9} ${y}v-18a9 9 0 0 1 18 0v18Z`} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />)
  if (kind === 'tower')
    return (
      <g>
        <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={fill} />
        <rect x={2} y={-h} width={w / 2 - 2} height={h} fill="#e8d6b4" />
        <rect x={-w / 2 - 8} y={-h * 0.74} width={w + 16} height={14} rx={6} fill="#ffb443" />
        <path d={`M${-w / 2 - 5} ${-h}Q0 ${-h - 22} 0 ${-h - 58}Q0 ${-h - 22} ${w / 2 + 5} ${-h}Z`} fill="#4cc9b0" stroke="#4cc9b0" strokeWidth={5} strokeLinejoin="round" />
      </g>
    )
  if (kind === 'dome')
    return (
      <g>
        <path d={`M${-w * 0.4} ${-h}C${-w * 0.46} ${-h - 70} ${-w * 0.12} ${-h - 64} 0 ${-h - 92}C${w * 0.12} ${-h - 64} ${w * 0.46} ${-h - 70} ${w * 0.4} ${-h}Z`} fill="#8fa8ff" />
        <path d={`M${-w * 0.27} ${-h - 12}Q${-w * 0.3} ${-h - 44} ${-w * 0.08} ${-h - 58}`} fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
        <circle cy={-h - 100} r={9} fill="#ffb443" />
        <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill={fill} />
        <rect x={-w / 2 - 6} y={-h - 6} width={w + 12} height={16} rx={8} fill="#fff4df" />
        {windows(-h / 2 + 12, [-w * 0.27, 0, w * 0.27])}
      </g>
    )
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={fill} />
      <path d={`M${-w / 2 - 10} ${-h + 4}L0 ${-h - 44}L${w / 2 + 10} ${-h + 4}Z`} fill="#fff4df" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
      {windows(-h / 2 + 8, [-w * 0.2, w * 0.2])}
    </g>
  )
}

function Tree({ x, s }: { x: number; s: number }) {
  return (
    <g transform={`translate(${x} ${DECK + 8}) scale(${s})`}>
      <rect x={-7} y={-30} width={14} height={32} rx={5} fill="#c98a4b" />
      <path d="M0 -126C30 -104 42 -66 36 -42Q30 -20 0 -20Q-30 -20 -36 -42C-42 -66 -30 -104 0 -126Z" fill="#4cc9b0" />
      <path d="M0 -126C30 -104 42 -66 36 -42Q30 -20 0 -20C18 -52 18 -90 0 -126Z" fill="#2f9c86" />
    </g>
  )
}

export default function TwoContinentsScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const segments = useRef<(SVGGElement | null)[]>([])
  const lamps = useRef<(SVGGElement | null)[]>([])
  const glows = useRef<(SVGCircleElement | null)[]>([])
  const city = useRef<(SVGGElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])
  const waves = useRef<SVGGElement>(null)
  const cart = useRef<SVGGElement>(null)
  const ropes = useRef<SVGPathElement>(null)
  const gull = useRef<SVGGElement>(null)
  const wingNear = useRef<SVGGElement>(null)
  const wingFar = useRef<SVGGElement>(null)
  const sitter = useRef<SVGGElement>(null)
  const sitTail = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const happy = useRef<SVGPathElement>(null)
  const trotter = useRef<SVGGElement>(null)
  const legs = useRef<(SVGGElement | null)[]>([])
  const fish = useRef<SVGGElement>(null)
  const dust = useRef<SVGGElement>(null)
  const hearts = useRef<(SVGPathElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const thud = since > 0 ? Math.sin(since * 22) * 9 * Math.exp(-since * 5) : 0

    SEGMENTS.forEach((s, i) => {
      if (i === 2) return
      const up = answering ? 1 : back(span(t, s.at, s.at + 0.6))
      segments.current[i]?.setAttribute('transform', `translate(0 ${(1 - up) * 170 + thud})`)
    })

    const lift = answering ? smooth(span(t, 0.5, 1.5)) * 18 : 0
    const bob = Math.sin(t * 2.4) * 7 * (answering ? 1 - span(t, 1.4, 1.8) : 1)
    const arrive = answering ? 1 : smooth(span(t, 0.2, 1.2))
    const hoverY = -74 - lift + bob - (1 - arrive) * 60
    const hoverX = (1 - arrive) * 1300
    const fall = answering ? span(t, 1.9, revealAt) : 0
    const stoneY = fall < 1 ? lerp(hoverY, 0, fall * fall) : thud * 1.5
    const stoneX = fall > 0 ? 0 : hoverX
    const sway = fall > 0 ? 0 : Math.sin(t * 1.7) * 3
    segments.current[2]?.setAttribute('transform', `translate(${stoneX} ${stoneY}) rotate(${sway} 800 ${DECK})`)

    const leave = answering ? smooth(span(t, 1.95, 3.1)) : 0
    const gx = lerp(800 + hoverX, 575, leave)
    const gy = lerp(DECK + hoverY - 58, 452 + Math.sin(t * 2.4) * 8, leave) - Math.sin(leave * Math.PI) * 30
    gull.current?.setAttribute('transform', `translate(${gx} ${gy})`)
    const flap = Math.sin(t * (answering && fall === 0 && t > 0.5 ? 16 : 9)) * 32
    wingNear.current?.setAttribute('transform', `rotate(${flap})`)
    wingFar.current?.setAttribute('transform', `rotate(${-flap * 0.8})`)
    const top = DECK + hoverY + 2
    ropes.current?.setAttribute('d', `M${gx} ${gy + 30}L${742 + hoverX} ${top}M${gx} ${gy + 30}L${858 + hoverX} ${top}`)
    ropes.current?.setAttribute('opacity', fall > 0 ? '0' : '1')

    const drop = answering ? 1 : span(t, 0.8, 1.35)
    cart.current?.setAttribute('transform', `translate(1052 ${DECK - (1 - smooth(drop)) * 500 + thud}) scale(1 ${1 - Math.sin(span(t, 1.3, 1.6) * Math.PI) * (answering ? 0 : 0.1)})`)
    cart.current?.setAttribute('opacity', drop > 0 ? '1' : '0')

    const go = answering ? span(t, 2.45, 3.15) : 0
    const home = answering ? span(t, 3.4, 4.1) : 0
    const running = go > 0 && home < 1
    const returning = t > 3.3
    const x = returning ? lerp(960, 800, smooth(home)) : lerp(655, 960, smooth(go))
    const stride = returning ? home : go
    const hop = running ? Math.abs(Math.sin(stride * Math.PI * 3)) * 22 : 0
    const popIn = answering ? 1 : back(span(t, 0.7, 1.15))
    const crouch = answering ? Math.sin(span(t, 2.2, 2.45) * Math.PI) * 0.16 : 0
    const settle = home >= 1 ? Math.sin((t - 4.1) * 18) * 0.12 * Math.exp(-(t - 4.1) * 6) : 0
    const breathe = Math.sin(t * 2.6) * 0.015
    sitter.current?.setAttribute('opacity', running ? '0' : '1')
    sitter.current?.setAttribute(
      'transform',
      `translate(${home >= 1 ? 800 : 655} ${DECK + (answering ? 0 : thud)}) scale(${popIn * (1 + crouch + settle)} ${popIn * (1 - crouch - settle + breathe)})`,
    )
    sitTail.current?.setAttribute('transform', `rotate(${Math.sin(t * (home >= 1 ? 3 : 2)) * 12} -34 -14)`)
    const blink = t % 3.4 > 3.25
    eyes.current?.setAttribute('transform', `translate(0 -112) scale(1 ${blink ? 0.15 : 1}) translate(0 112)`)
    eyes.current?.setAttribute('opacity', home >= 1 ? '0' : '1')
    happy.current?.setAttribute('opacity', home >= 1 ? '1' : '0')

    const face = returning ? -1 : 1
    trotter.current?.setAttribute('opacity', running ? '1' : '0')
    trotter.current?.setAttribute('transform', `translate(${x} ${DECK - hop}) scale(${face} 1) rotate(${running ? Math.sin(stride * Math.PI * 6) * -5 : 0})`)
    legs.current.forEach((el, i) => el?.setAttribute('transform', `rotate(${Math.sin(t * 20 + (i % 2) * Math.PI) * 34})`))

    const caught = answering && t >= 3.15
    let fx = 1048
    let fy = DECK - 92 + thud + Math.max(0, Math.sin(t * 3)) ** 8 * -7
    let fs = 1
    if (caught && home >= 1) [fx, fy, fs] = [800, DECK - 70, 0.82]
    else if (caught) {
      const grab = smooth(span(t, 3.15, 3.4))
      ;[fx, fy, fs] = [lerp(1048, x + face * 66, grab), lerp(DECK - 92, DECK - hop - 74, grab), lerp(1, 0.7, grab)]
    }
    fish.current?.setAttribute('transform', `translate(${fx} ${fy}) scale(${fs})`)
    fish.current?.setAttribute('opacity', drop > 0 ? '1' : '0')
    if (!caught && drop < 1) fish.current?.setAttribute('transform', `translate(1048 ${DECK - 92 - (1 - smooth(drop)) * 500})`)

    const puff = since > 0 ? span(since, 0, 0.6) : 0
    dust.current?.setAttribute('opacity', String(puff > 0 ? 1 - puff : 0))
    dust.current?.setAttribute('transform', `translate(800 ${DECK + 8}) scale(${1 + puff * 0.9} ${1 + puff * 0.4})`)

    CITY.forEach((c, i) => {
      const order = Math.abs(c.x - 800) / 700
      const p = answering ? span(t, revealAt - 0.1 + order * 0.35, revealAt + 0.4 + order * 0.35) : 0
      const h = p > 0 ? back(p) : 0
      city.current[i]?.setAttribute('transform', `translate(${c.x} ${DECK + 10}) scale(${p > 0 ? 0.7 + 0.3 * h : 0} ${h})`)
    })

    LAMPS.forEach(([, seg], i) => {
      const up = answering ? 1 : back(span(t, SEGMENTS[seg]!.at, SEGMENTS[seg]!.at + 0.6))
      lamps.current[i]?.setAttribute('transform', `translate(0 ${(1 - up) * 240 + thud})`)
      const lit = since > 0 ? smooth(span(since, i * 0.08, 0.3 + i * 0.08)) : 0
      glows.current[i]?.setAttribute('opacity', String(lit * (0.3 + 0.06 * Math.sin(t * 3 + i))))
    })

    stars.current.forEach((el, i) => {
      const [sx, sy, s] = STARS[i]!
      const shown = since > 0 ? back(span(since, i * 0.07, 0.4 + i * 0.07)) : 0
      el?.setAttribute('transform', `translate(${sx} ${sy}) scale(${s * shown * (1 + 0.2 * Math.sin(t * 2.5 + i * 1.7))})`)
    })

    hearts.current.forEach((el, i) => {
      const age = t - 4.2 - i * 0.7
      const p = answering && age > 0 ? (age % 2.1) / 2.1 : -1
      el?.setAttribute('opacity', String(p < 0 ? 0 : Math.sin(p * Math.PI)))
      el?.setAttribute('transform', `translate(${800 + (i - 1) * 62 + Math.sin(p * 6 + i) * 10} ${398 - p * 50}) scale(${0.7 + p * 0.5})`)
    })

    waves.current?.setAttribute('transform', `translate(${Math.sin(t * 0.8) * 30} 0)`)
  }, answering ? 5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        {SEGMENTS.map((s, i) => (
          <clipPath key={i} id={`two-continents-${i}`}>
            <rect x={s.from} y={DECK - 40} width={s.to - s.from} height={180} />
          </clipPath>
        ))}
      </defs>

      {CITY.map((c, i) => (
        <g key={c.x} ref={(el) => { city.current[i] = el }} transform="scale(0)">
          <Building {...c} />
        </g>
      ))}

      {[1, -1].map((side) => (
        <g key={side} transform={side > 0 ? undefined : 'translate(1600 0) scale(-1 1)'}>
          <path d="M-500 590H418Q452 590 450 624L432 720H-500Z" fill="#493379" />
          <path d="M340 624Q380 640 440 632L432 720H360Z" fill="#35245f" />
          <path d="M-500 588H420Q456 588 450 618Q420 604 390 618Q360 604 330 614H-500Z" fill="#4cc9b0" />
          {[[90, 640, 26], [210, 652, 18], [330, 645, 22]].map(([cx, cy, r]) => (
            <ellipse key={cx} cx={cx} cy={cy} rx={r} ry={r! * 0.55} fill="#35245f" />
          ))}
        </g>
      ))}
      <Tree x={70} s={0.8} />
      <Tree x={335} s={0.65} />
      <Tree x={1265} s={0.6} />
      <Tree x={1540} s={0.85} />

      {LAMPS.map(([x], i) => (
        <g key={x} ref={(el) => { lamps.current[i] = el }}>
          <circle ref={(el) => { glows.current[i] = el }} cx={x} cy={DECK - 74} r={36} fill="#ffb443" opacity={0} />
          <rect x={x - 5} y={DECK - 66} width={10} height={68} rx={5} fill="#8fa8ff" />
          <circle cx={x} cy={DECK - 74} r={14} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
        </g>
      ))}

      {SEGMENTS.map((s, i) => (
        <g key={i} ref={(el) => { segments.current[i] = el }}>
          <g clipPath={`url(#two-continents-${i})`}>
            <path d={BRIDGE} fill="#e8d6b4" />
            <path d="M476 712C510 660 640 636 800 636C960 636 1090 660 1124 712" fill="none" stroke="#c9a87a" strokeWidth={26} />
            <rect x={420} y={DECK} width={760} height={18} fill="#fff4df" />
            <rect x={420} y={DECK + 18} width={760} height={7} fill="#c9a87a" />
            <rect x={s.from} y={DECK} width={5} height={130} fill="#8a6f52" />
            <rect x={s.to - 5} y={DECK} width={5} height={130} fill="#8a6f52" />
          </g>
          <circle cx={(s.from + s.to) / 2} cy={DECK + 36} r={9} fill="#ffb443" />
        </g>
      ))}

      <g ref={cart}>
        <rect x={-70} y={-160} width={10} height={112} rx={5} fill="#c98a4b" />
        <rect x={60} y={-160} width={10} height={112} rx={5} fill="#c98a4b" />
        <path d="M-86 -150Q-76 -182 -52 -182H52Q76 -182 86 -150Z" fill="#f0587c" />
        <path d="M-52 -182H-18L-29 -150H-58ZM18 -182H52L58 -150H29Z" fill="#fff4df" />
        {[-72, -43, -14, 14, 43, 72].map((x, i) => (
          <circle key={x} cx={x} cy={-150} r={14.5} fill={i % 2 ? '#fff4df' : '#f0587c'} />
        ))}
        <rect x={-78} y={-70} width={156} height={48} rx={10} fill="#4cc9b0" />
        <rect x={-78} y={-42} width={156} height={20} rx={9} fill="#2f9c86" />
        <rect x={-84} y={-78} width={168} height={16} rx={8} fill="#fff4df" />
        {[-48, 48].map((x) => (
          <g key={x} transform={`translate(${x} -20)`}>
            <circle r={20} fill="#1d1238" stroke="#fff4df" strokeWidth={6} />
            <circle r={6} fill="#ffb443" />
          </g>
        ))}
      </g>

      <g ref={sitter}>
        <g ref={sitTail}>
          <path d="M-30 -14C-82 -4 -98 -46 -76 -74" fill="none" stroke="#ffb443" strokeWidth={20} strokeLinecap="round" />
          <path d="M-84 -62Q-82 -68 -76 -74" fill="none" stroke="#fff4df" strokeWidth={20} strokeLinecap="round" />
        </g>
        <path d="M-46 -6C-52 -54 -30 -90 0 -90C30 -90 52 -54 46 -6Q44 2 30 2H-30Q-44 2 -46 -6Z" fill="#ffb443" />
        <path d="M-22 -4C-28 -40 -14 -68 0 -68C14 -68 28 -40 22 -4Z" fill="#fff4df" />
        <ellipse cx={-17} cy={-4} rx={15} ry={10} fill="#fff4df" stroke="#e08f2a" strokeWidth={4} />
        <ellipse cx={17} cy={-4} rx={15} ry={10} fill="#fff4df" stroke="#e08f2a" strokeWidth={4} />
        <path d="M-46 -124L-44 -168Q-42 -176 -34 -170L-10 -148ZM46 -124L44 -168Q42 -176 34 -170L10 -148Z" fill="#ffb443" stroke="#ffb443" strokeWidth={6} strokeLinejoin="round" />
        <path d="M-37 -144L-36 -160L-23 -149ZM37 -144L36 -160L23 -149Z" fill="#f0587c" />
        <ellipse cy={-110} rx={52} ry={44} fill="#ffb443" />
        <path d="M-12 -153L-7 -134M0 -154V-132M12 -153L7 -134" stroke="#e08f2a" strokeWidth={6} strokeLinecap="round" />
        <ellipse cy={-94} rx={25} ry={17} fill="#fff4df" />
        <g ref={eyes}>
          {[-20, 20].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={-112} rx={11} ry={13} fill="#fff4df" />
              <circle cx={x + 4} cy={-111} r={8} fill="#1d1238" />
              <circle cx={x + 7} cy={-115} r={3} fill="#fff4df" />
            </g>
          ))}
        </g>
        <path ref={happy} opacity={0} d="M-31 -110Q-20 -125 -9 -110M9 -110Q20 -125 31 -110" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
        <path d="M-6 -101H6L0 -94Z" fill="#f0587c" stroke="#f0587c" strokeWidth={4} strokeLinejoin="round" />
        <path d="M-9 -87Q-3 -82 0 -90Q3 -82 9 -87" fill="none" stroke="#1d1238" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M-32 -98L-68 -104M-32 -90L-66 -84M32 -98L68 -104M32 -90L66 -84" stroke="#fff4df" strokeWidth={3} strokeLinecap="round" />
      </g>

      <g ref={trotter} opacity={0}>
        <path d="M-52 -52C-86 -60 -88 -96 -68 -112" fill="none" stroke="#ffb443" strokeWidth={18} strokeLinecap="round" />
        {[-40, -18, 22, 44].map((x, i) => (
          <g key={x} transform={`translate(${x} -34)`}>
            <g ref={(el) => { legs.current[i] = el }}>
              <rect x={-8} y={-6} width={16} height={40} rx={8} fill={i % 2 ? '#e08f2a' : '#ffb443'} />
            </g>
          </g>
        ))}
        <ellipse cy={-46} rx={62} ry={32} fill="#ffb443" />
        <path d="M-20 -76L-14 -56M2 -78L6 -58" stroke="#e08f2a" strokeWidth={7} strokeLinecap="round" />
        <path d="M26 -96L30 -128L52 -108ZM60 -110L82 -126L84 -92Z" fill="#ffb443" stroke="#ffb443" strokeWidth={6} strokeLinejoin="round" />
        <circle cx={56} cy={-82} r={34} fill="#ffb443" />
        <ellipse cx={72} cy={-72} rx={18} ry={13} fill="#fff4df" />
        <circle cx={66} cy={-90} r={6} fill="#1d1238" />
        <circle cx={88} cy={-78} r={5} fill="#f0587c" />
      </g>

      <g ref={fish}>
        <path d="M34 0L66 -22Q60 0 66 22Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-58 0C-34 -32 20 -30 44 0C20 30 -34 32 -58 0Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-48 6C-28 24 14 24 34 7C6 12 -22 12 -48 6Z" fill="#cdd8ff" />
        <path d="M-22 -18Q-12 0 -22 18" fill="none" stroke="#5f78cc" strokeWidth={5} strokeLinecap="round" />
        <circle cx={-37} cy={-5} r={8} fill="#fff4df" />
        <circle cx={-37} cy={-5} r={4.5} fill="#1d1238" />
      </g>

      <path ref={ropes} fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
      <g ref={gull}>
        <g transform="translate(-4 -2)">
          <g ref={wingFar}>
            <path d="M0 0C-10 -34 -42 -48 -78 -40C-60 -30 -48 -6 -14 12Z" fill="#b9c4ee" />
          </g>
        </g>
        <path d="M-10 26L-14 36M10 26L12 36" stroke="#ffb443" strokeWidth={7} strokeLinecap="round" />
        <path d="M-66 -2L-36 -12C-20 -26 20 -18 36 -10Q44 24 0 30Q-34 30 -44 10Z" fill="#fff4df" />
        <circle cx={34} cy={-18} r={23} fill="#fff4df" />
        <path d="M52 -22L84 -12Q70 -4 52 -8Z" fill="#ffb443" stroke="#ffb443" strokeWidth={5} strokeLinejoin="round" />
        <circle cx={40} cy={-22} r={5.5} fill="#1d1238" />
        <g transform="translate(4 0)">
          <g ref={wingNear}>
            <path d="M8 -4C-4 -44 -40 -60 -82 -50C-60 -38 -46 -4 -10 14Q6 14 8 -4Z" fill="#cdd8ff" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
          </g>
        </g>
      </g>

      <g ref={dust} opacity={0} fill="#fff4df">
        {[[-86, 8, 13], [-106, -10, 8], [86, 8, 13], [106, -10, 8], [-70, -26, 6], [70, -26, 6]].map(([cx, cy, r]) => (
          <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>

      <path d={`M-500 ${WATER}Q-450 ${WATER - 10} -400 ${WATER}${' t100 0'.repeat(25)}V900H-500Z`} fill="#2c3b80" />
      <g ref={waves} fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" opacity={0.55}>
        {[[60, 692], [260, 716], [500, 694], [690, 720], [880, 690], [1060, 718], [1290, 696], [1480, 722]].map(([x, y]) => (
          <path key={x} d={`M${x} ${y}q18 -9 36 0t36 0`} />
        ))}
      </g>

      {[0, 1, 2].map((i) => (
        <path key={i} ref={(el) => { hearts.current[i] = el }} opacity={0} d="M0 12C-28 -6 -18 -26 -6 -22Q0 -20 0 -13Q0 -20 6 -22C18 -26 28 -6 0 12Z" fill="#f0587c" />
      ))}
      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
