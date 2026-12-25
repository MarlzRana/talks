import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.5

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 1.1, 0.04, 400, 2000)
    pad(v, [-5, 0, 3], 0.2, 0.02, 1.4)
    ;[3, 7, 5, 10, 8].forEach((d, i) => musicBox(v, d, 0.6 + i * 0.22, 0.07))
  },
  answer: (v) => {
    air(v, 0.1, 0.9, 0.045, 1800, 400)
    pluck(v, -5, 1.0, 0.11)
    ;[3, 5, 7, 10].forEach((d, i) => {
      pluck(v, d, revealAt - 0.96 + i * 0.32, 0.1)
      musicBox(v, d, revealAt - 0.96 + i * 0.32, 0.05)
    })
    ;[0, 5, 8, 12].forEach((d) => bell(v, d, revealAt, 0.07))
    pad(v, [-5, 0, 3], revealAt, 0.025, 1.6)
    jingle(v, revealAt + 0.05, 6, 0.12, 0.03)
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

const MOON_Y = 564
const RX = 520
const RY = 74
const TILT = (-5 * Math.PI) / 180

function orbit(angle: number) {
  const x = RX * Math.cos(angle)
  const y = RY * Math.sin(angle)
  return { x: 800 + x * Math.cos(TILT) - y * Math.sin(TILT), y: MOON_Y + x * Math.sin(TILT) + y * Math.cos(TILT) }
}

const PARK = { x: 1372, y: 580 }

const CREW = [
  { x: 510, suit: '#ffb443', shade: '#e08f2a', skin: '#f1c27d', hair: '#5a3825' },
  { x: 725, suit: '#f0587c', shade: '#d13a60', skin: '#8d5524', hair: '#2b1a10' },
  { x: 940, suit: '#4cc9b0', shade: '#2f9c86', skin: '#ffdbac', hair: '#c2562f' },
  { x: 1155, suit: '#8fa8ff', shade: '#6c82d6', skin: '#c68642', hair: '#2b1a10' },
]

const STARS = [
  [95, 610, 0.8], [215, 455, 0.45], [330, 700, 0.55], [455, 440, 0.65], [590, 712, 0.4],
  [1010, 432, 0.5], [1120, 705, 0.7], [1270, 438, 0.6], [1395, 700, 0.45],
] as const

const SPARKS = [[405, 455], [618, 440], [832, 435], [1048, 445], [1262, 450], [618, 712], [1045, 715]] as const

const STAR = 'M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z'

function Capsule() {
  return (
    <>
      <g data-flame>
        <path d="M-108 -20Q-150 -20 -184 0Q-150 20 -108 20Z" fill="#ffb443" />
        <path d="M-108 -10Q-132 -10 -152 0Q-132 10 -108 10Z" fill="#fff4df" />
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(1 ${side})`}>
          <rect x={-70} y={30} width={10} height={20} fill="#fff4df" />
          <rect x={-90} y={44} width={50} height={36} rx={7} fill="#6c82d6" stroke="#fff4df" strokeWidth={5} />
          <path d="M-73 46V78M-57 46V78M-88 62H-42" stroke="#fff4df" strokeWidth={2.5} opacity={0.7} />
        </g>
      ))}
      <path d="M-96 -18L-112 -26V26L-96 18Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
      <rect x={-100} y={-36} width={76} height={72} rx={14} fill="#8fa8ff" />
      <path d="M-100 8H-24V22Q-24 36 -38 36H-86Q-100 36 -100 22Z" fill="#6c82d6" />
      <path d="M-28 -64Q-14 -70 0 -62L66 -34Q94 0 66 34L0 62Q-14 70 -28 64Z" fill="#fff4df" />
      <path d="M-28 20Q30 44 82 18Q78 28 66 34L0 62Q-14 70 -28 64Z" fill="#e3d0ac" />
      <rect x={-40} y={-68} width={22} height={136} rx={11} fill="#ffb443" />
      <path d="M58 -37L66 -34Q94 0 66 34L58 37Q70 0 58 -37Z" fill="#f0587c" />
      <circle cx={18} r={31} fill="#4cc9b0" />
      <circle cx={18} r={22} fill="#1d1238" />
      <g transform="translate(18 16)">
        <g data-mitten>
          <path d="M-7 4V-12Q-9 -27 3 -27Q12 -27 11 -15Q19 -18 18 -11Q17 -4 10 -1L8 4Z" fill="#f0587c" />
        </g>
      </g>
      <path d="M4 -10Q10 -18 20 -19" fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
    </>
  )
}

function Astronaut({ suit, shade, skin, hair }: (typeof CREW)[number]) {
  return (
    <>
      <rect x={-68} y={-4} width={136} height={84} rx={24} fill={shade} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1) rotate(-7 26 72)`}>
          <rect x={8} y={66} width={38} height={60} rx={16} fill="#e3d0ac" />
          <path d="M6 114Q6 104 18 104H38Q58 108 58 126Q58 136 46 136H16Q6 136 6 126Z" fill={suit} />
        </g>
      ))}
      <g transform="translate(-40 24) rotate(36)">
        <rect x={-17} y={-6} width={34} height={70} rx={17} fill="#fff4df" />
        <circle cy={64} r={19} fill={suit} />
      </g>
      <rect x={-52} y={-2} width={104} height={94} rx={34} fill="#fff4df" />
      <path d="M-52 58Q0 78 52 58V62Q50 92 20 92H-20Q-50 92 -52 62Z" fill="#e3d0ac" />
      <rect x={-29} y={24} width={58} height={34} rx={10} fill={suit} />
      <circle cx={-13} cy={41} r={6} fill="#fff4df" />
      <circle cx={5} cy={41} r={6} fill="#1d1238" />
      <rect x={14} y={33} width={7} height={16} rx={3.5} fill="#fff4df" />
      <g data-head>
        <rect x={-78} y={-70} width={24} height={40} rx={10} fill={suit} />
        <rect x={54} y={-70} width={24} height={40} rx={10} fill={suit} />
        <circle cy={-52} r={68} fill="#fff4df" />
        <ellipse cy={-50} rx={53} ry={48} fill="#35245f" stroke={shade} strokeWidth={7} />
        <ellipse cy={-42} rx={36} ry={35} fill={skin} />
        <path d="M-37 -46Q-40 -86 0 -84Q40 -86 37 -46Q26 -66 8 -66Q-8 -54 -37 -46Z" fill={hair} />
        <circle cx={-14} cy={-46} r={5.5} fill="#1d1238" />
        <circle cx={14} cy={-46} r={5.5} fill="#1d1238" />
        <path d="M-15 -30Q0 -12 15 -30Z" fill="#1d1238" stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={-24} cy={-33} rx={7} ry={4.5} fill="#f0587c" opacity={0.75} />
        <ellipse cx={24} cy={-33} rx={7} ry={4.5} fill="#f0587c" opacity={0.75} />
        <path d="M-40 -66Q-30 -88 -6 -92" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
      </g>
      <g transform="translate(40 24)">
        <g data-arm>
          <rect x={-17} y={-6} width={34} height={72} rx={17} fill="#fff4df" stroke="#e3d0ac" strokeWidth={4} />
          <circle cy={66} r={19} fill={suit} />
        </g>
      </g>
    </>
  )
}

export default function AroundTheMoonScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const moon = useRef<SVGGElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const open = useRef<SVGGElement>(null)
  const happy = useRef<SVGGElement>(null)
  const smile = useRef<SVGPathElement>(null)
  const gasp = useRef<SVGEllipseElement>(null)
  const blush = useRef<SVGGElement>(null)
  const ring = useRef<SVGGElement>(null)
  const behind = useRef<SVGGElement>(null)
  const ahead = useRef<SVGGElement>(null)
  const crew = useRef<(SVGGElement | null)[]>([])
  const tethers = useRef<(SVGPathElement | null)[]>([])
  const stars = useRef<(SVGPathElement | null)[]>([])
  const sparks = useRef<(SVGPathElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1

    const slide = answering ? smooth(span(t, 0.1, 1.0)) : 0
    const moonX = lerp(800, 252, slide)
    const moonY = MOON_Y + Math.sin(t * 1.3) * 3
    const grow = answering ? 1 : back(span(t, 0, 0.8))
    const hop = since > 0 ? Math.abs(Math.sin(since * 7)) * 14 * Math.exp(-since * 2.5) : 0
    moon.current?.setAttribute('transform', `translate(${moonX} ${moonY - hop}) rotate(${-360 * slide}) scale(${grow})`)
    ring.current?.setAttribute('opacity', String(answering ? 1 - span(t, 0, 0.5) : span(t, 0.5, 1.3)))

    const theta = 0.2 + t * 0.9
    let at = orbit(theta)
    const sin = Math.sin(theta)
    let layer = sin < 0 ? behind.current : ahead.current
    const face = Math.max(-1, Math.min(1, -sin * 2.5))
    let sx = (face < 0 ? -1 : 1) * Math.max(0.28, Math.abs(face))
    let size = 0.87 + 0.15 * sin
    let pitch = Math.max(-28, Math.min(28, (Math.atan2(RY * Math.cos(theta), RX * Math.abs(sin) + 90) * 180) / Math.PI))
    pitch *= face < 0 ? -1 : 1
    if (!answering) {
      const enter = smooth(span(t, 0, 1.2))
      at = { x: lerp(2100, at.x, enter), y: lerp(520, at.y, enter) }
    } else {
      const fly = smooth(span(t, 0, 1.0))
      at = { x: lerp(1080, PARK.x, fly), y: lerp(645, PARK.y, fly) - Math.sin(fly * Math.PI) * 90 + Math.sin(t * 1.8) * 5 * fly }
      layer = ahead.current
      sx = -1
      size = 1
      pitch = lerp(-4, 16, Math.sin(fly * Math.PI)) + Math.sin(t * 1.2) * 2
    }
    const recoil = answering
      ? CREW.reduce((sum, _, i) => sum + Math.sin(span(t, 1.0 + i * 0.32, 1.25 + i * 0.32) * Math.PI), 0)
      : 0

    for (const el of [behind.current, ahead.current]) {
      if (!el) continue
      el.setAttribute('opacity', el === layer ? '1' : '0')
      el.setAttribute(
        'transform',
        `translate(${at.x + recoil * 14} ${at.y}) rotate(${pitch}) scale(${sx * size * (1 - recoil * 0.07)} ${size * (1 + recoil * 0.07)})`,
      )
      el.querySelector('[data-flame]')?.setAttribute(
        'transform',
        `translate(-108 0) scale(${answering ? 1 - span(t, 0.8, 1.1) : 0.85 + 0.2 * Math.sin(t * 23)} 1) translate(108 0)`,
      )
      el.querySelector('[data-mitten]')?.setAttribute('transform', `rotate(${Math.sin(t * 6) * 24})`)
      el.querySelector('[data-mitten]')?.setAttribute('opacity', answering ? '0' : '1')
    }

    const latest = Math.max(0, Math.min(3, Math.floor((t - 1.0) / 0.32)))
    const target = answering ? { x: t < 1 ? at.x : CREW[latest]!.x, y: 540 } : at
    const dx = target.x - moonX
    const dy = target.y - moonY
    const far = Math.hypot(dx, dy) || 1
    const reach = Math.min(1, far / 200)
    pupils.current?.setAttribute('transform', `translate(${(dx / far) * 11 * reach} ${(dy / far) * 8 * reach})`)

    const delighted = since > 0
    const blink = t % 3.7 > 3.55 ? 0.12 : 1
    open.current?.setAttribute('transform', `translate(0 -20) scale(1 ${blink}) translate(0 20)`)
    open.current?.setAttribute('opacity', delighted ? '0' : '1')
    happy.current?.setAttribute('opacity', delighted ? '1' : '0')
    const amazed = answering ? t > 1.0 && !delighted : t > 1.2 && sin > 0 && Math.abs(at.x - 800) < 280
    gasp.current?.setAttribute('opacity', amazed ? '1' : '0')
    smile.current?.setAttribute('opacity', amazed ? '0' : '1')
    smile.current?.setAttribute('fill', delighted ? '#1d1238' : 'none')
    blush.current?.setAttribute('opacity', String(delighted ? 0.95 : 0.55))

    // Right to left, so each tether can read where its neighbour is this frame
    ;[...CREW.keys()].reverse().forEach((i) => {
      const c = CREW[i]!
      const el = crew.current[i]
      const tether = tethers.current[i]
      if (!el || !tether) return
      const leaves = 1.0 + i * 0.32
      const p = answering ? span(t, leaves, revealAt - (3 - i) * 0.32) : 0
      if (p <= 0) {
        el.setAttribute('opacity', '0')
        tether.setAttribute('opacity', '0')
        return
      }
      const glide = 1 - (1 - p) ** 3
      const float = Math.sin(t * 1.7 + i * 1.4) * 7 * p
      const x = lerp(PARK.x - 70, c.x, glide)
      const y = lerp(PARK.y, i % 2 ? 578 : 566, glide) - Math.sin(p * Math.PI) * 45 + float
      const scale = 0.2 + 0.8 * back(p)
      const lean = (1 - glide) * -70 + Math.sin(t * 1.1 + i * 2) * 4
      el.setAttribute('opacity', '1')
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${lean}) scale(${scale})`)

      const wave = -122 + Math.sin(t * 6 - i * 0.9) * 22 * (since > 0 ? 0.55 + 0.45 * Math.exp(-since) : 1)
      el.querySelector('[data-arm]')?.setAttribute('transform', `rotate(${wave})`)
      el.querySelector('[data-head]')?.setAttribute('transform', `rotate(${Math.sin(t * 1.5 + i) * 5})`)

      tether.setAttribute('opacity', '0.75')
      const next = crew.current[i + 1]?.transform.baseVal.consolidate()?.matrix
      const linked = next && answering && t > 1.0 + (i + 1) * 0.32
      const end = linked ? { x: next.e, y: next.f + 44 } : { x: PARK.x - 40, y: PARK.y + 30 }
      tether.setAttribute('d', `M${x} ${y + 44}Q${(x + end.x) / 2} ${Math.max(y, end.y) + 100} ${end.x} ${end.y}`)
    })

    stars.current.forEach((el, i) => {
      const [x, y, s] = STARS[i]!
      const twinkle = 0.75 + 0.25 * Math.sin(t * 2.2 + i * 1.9)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * twinkle * span(t, i * 0.06, 0.5 + i * 0.06)})`)
    })

    sparks.current.forEach((el, i) => {
      const [x, y] = SPARKS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.06, revealAt + 0.4 + i * 0.06)) : 0
      const s = shown * (0.75 + 0.2 * Math.sin(t * 3 + i * 1.7))
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t + i) * 15})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {STARS.map((_, i) => (
        <path key={i} ref={(el) => { stars.current[i] = el }} d={STAR} fill="#fff4df" opacity={0.6} transform="scale(0)" />
      ))}

      <g transform="translate(1488 438)">
        <circle r={32} fill="#8fa8ff" />
        <path d="M-27 -16Q-8 -30 6 -18Q10 -6 -4 -2Q-6 14 -16 12Q-20 -2 -30 -2ZM10 8Q26 2 29 10Q22 26 10 28Q4 18 10 8Z" fill="#4cc9b0" />
        <circle r={32} fill="none" stroke="#fff4df" strokeWidth={4} />
      </g>

      <g ref={ring} opacity={0}>
        <ellipse cx={800} cy={MOON_Y} rx={RX} ry={RY} fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" strokeDasharray="2 24" opacity={0.6} transform={`rotate(-5 800 ${MOON_Y})`} />
      </g>

      <g ref={behind} opacity={0}>
        <Capsule />
      </g>

      <g ref={moon} transform="scale(0)">
        <circle r={148} fill="#fff4df" />
        <path d="M96 -112A148 148 0 0 1 -112 96A175 175 0 0 0 96 -112Z" fill="#e3d0ac" />
        <g fill="#e3d0ac">
          <circle cx={-82} cy={-78} r={25} />
          <circle cx={-34} cy={-112} r={11} />
          <circle cx={-108} cy={28} r={15} />
          <circle cx={88} cy={66} r={22} fill="#d2bc94" />
          <circle cx={20} cy={106} r={15} />
          <circle cx={104} cy={-34} r={11} />
        </g>

        <g ref={open}>
          <ellipse cx={-42} cy={-20} rx={24} ry={28} fill="#fff" stroke="#1d1238" strokeWidth={6} />
          <ellipse cx={42} cy={-20} rx={24} ry={28} fill="#fff" stroke="#1d1238" strokeWidth={6} />
          <g ref={pupils}>
            <circle cx={-42} cy={-20} r={13} fill="#1d1238" />
            <circle cx={42} cy={-20} r={13} fill="#1d1238" />
            <circle cx={-37} cy={-26} r={4.5} fill="#fff" />
            <circle cx={47} cy={-26} r={4.5} fill="#fff" />
          </g>
        </g>
        <g ref={happy} opacity={0} fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round">
          <path d="M-64 -14Q-42 -44 -20 -14M20 -14Q42 -44 64 -14" />
        </g>
        <g ref={blush} fill="#f0587c" opacity={0.55}>
          <ellipse cx={-76} cy={24} rx={21} ry={13} />
          <ellipse cx={76} cy={24} rx={21} ry={13} />
        </g>
        <path ref={smile} d="M-32 32Q0 64 32 32Z" fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <ellipse ref={gasp} cy={44} rx={17} ry={21} fill="#1d1238" opacity={0} />
      </g>

      <g fill="none" stroke="#ffb443" strokeWidth={7} strokeLinecap="round">
        {CREW.map((_, i) => (
          <path key={i} ref={(el) => { tethers.current[i] = el }} opacity={0} />
        ))}
      </g>

      <g ref={ahead} opacity={0}>
        <Capsule />
      </g>

      {CREW.map((c, i) => (
        <g key={i} ref={(el) => { crew.current[i] = el }} opacity={0}>
          <Astronaut {...c} />
        </g>
      ))}

      {SPARKS.map((_, i) => (
        <path key={i} ref={(el) => { sparks.current[i] = el }} d={STAR} fill="#ffb443" transform="scale(0)" />
      ))}
    </svg>
  )
}
