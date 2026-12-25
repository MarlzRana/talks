import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.2, 0.7, 0.035, 500, 1800)
    pluck(v, 3, 0.9, 0.13)
    musicBox(v, 8, 0.98, 0.07)
    ;[5, 7].forEach((d, i) => pluck(v, d, 1.6 + i * 0.2, 0.06))
  },
  answer: (v) => {
    air(v, 0.25, 0.5, 0.045, 400, 2200)
    ;[0.7, 1.0, 1.3].forEach((at, i) => air(v, at, 0.28, 0.045, 900 + i * 300, 2600 + i * 300))
    ;[0, 2, 3, 5, 7, 8, 10].forEach((d, i) => pluck(v, d, 0.75 + i * 0.18, 0.07))
    ;[-5, 0, 3, 5, 8].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, -2, 0], revealAt, 0.03, 2)
    jingle(v, revealAt, 5, 0.12, 0.035)
    ;[0.55, 2.15].forEach((at) => air(v, revealAt + at, 0.45, 0.035, 900, 250))
    ;[10, 12, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.6 + i * 0.16, 0.06))
  },
}

const CX = 800
const CY = 574
const CYCLE = 2.4
const START = 0.2
const FLAP = 1.6

const PAINTS = ['#ffb443', '#f0587c', '#4cc9b0', '#8fa8ff']

const DIPS = [[196, 650], [262, 634], [334, 636], [400, 654]] as const

// Where the brush lands around the frame, leaning away from it
const SPOTS = [
  [585, 528, -68], [1015, 522, 68], [548, 668, -42], [1056, 664, 42], [498, 578, -60], [1104, 590, 60],
] as const

const STARS = [
  [235, 690, 0.9], [420, 715, 0.6], [560, 455, 0.7], [1040, 455, 0.8], [1180, 712, 0.65], [1385, 685, 1],
] as const

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

type Pose = { x: number; y: number; a: number; squash: number; size: number }

function hop(from: readonly [number, number, number], to: readonly [number, number, number], p: number, lift: number): Pose {
  const s = smooth(p)
  return {
    x: mix(from[0], to[0], s),
    y: mix(from[1], to[1], s) - Math.sin(p * Math.PI) * lift,
    a: mix(from[2], to[2], s),
    squash: -0.12 * Math.sin(p * Math.PI),
    size: 1,
  }
}

const SPLAT =
  'M-8 -46C10 -56 16 -30 30 -32C52 -40 60 -16 40 -6C62 4 60 30 36 24C40 50 14 58 6 36C-6 60 -36 52 -24 28C-50 40 -66 12 -40 4C-64 -10 -48 -38 -26 -24C-34 -44 -22 -54 -8 -46Z'

const WING =
  'M0 -30C110 -122 290 -138 472 -34Q412 -38 384 28Q330 -10 282 56Q224 14 172 76Q118 36 58 82Q34 58 0 56Z'

function Wing() {
  return (
    <g>
      <path d={WING} fill="#fff4df" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
      <path d="M0 14C120 -28 300 -54 472 -34Q412 -38 384 28Q330 -10 282 56Q224 14 172 76Q118 36 58 82Q34 58 0 56Z" fill="#e8d0a8" />
      <g fill="none" stroke="#a96b45" strokeWidth={9} strokeLinecap="round">
        <path d="M14 -10Q220 -74 384 28M14 -4Q160 -30 282 56M14 4Q100 6 172 76M12 12Q40 40 58 82" />
        <path d="M0 -30C110 -122 290 -138 472 -34" strokeWidth={20} />
      </g>
      <path d="M40 -60C130 -108 270 -118 400 -68" fill="none" stroke="#d69a6a" strokeWidth={6} strokeLinecap="round" />
      {[[200, -101], [384, 28], [282, 56], [172, 76]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={10} fill="#ffb443" stroke="#a96b45" strokeWidth={4} />
      ))}
    </g>
  )
}

export default function MonaLisaScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const easel = useRef<SVGGElement>(null)
  const flyer = useRef<SVGGElement>(null)
  const frame = useRef<SVGGElement>(null)
  const wings = useRef<(SVGGElement | null)[]>([])
  const canvas = useRef<SVGPathElement>(null)
  const sketch = useRef<SVGPathElement>(null)
  const palette = useRef<SVGGElement>(null)
  const jar = useRef<SVGGElement>(null)
  const brush = useRef<SVGGElement>(null)
  const tip = useRef<SVGPathElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const goggles = useRef<SVGGElement>(null)
  const scarf = useRef<SVGPathElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const splats = useRef<(SVGGElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    const enter = answering ? 1 : back(span(t, 0, 0.7))
    const takeoff = answering ? back(span(t, revealAt - 0.15, revealAt + 0.45)) : 0
    const flap = since > 0 ? Math.sin((since * Math.PI * 2) / FLAP) : 0
    const bob = since > 0 ? takeoff * (-20 - flap * 13) : 0
    const crouch = answering ? Math.sin(span(t, 1.75, revealAt) * Math.PI) : 0
    const shudder = answering ? Math.sin(t * 50) * 5 * span(t, 1.6, 2) * (1 - span(t, 2.1, revealAt)) : 0

    easel.current?.setAttribute('transform', `translate(${CX} 738) scale(${enter}) translate(${-CX} -738)`)
    flyer.current?.setAttribute('transform', `translate(${shudder} ${bob + crouch * 10})`)
    frame.current?.setAttribute(
      'transform',
      `translate(${CX} ${CY}) rotate(${since > 0 ? Math.sin(since * 1.7) * 2 : 0}) scale(${enter * (1 + crouch * 0.05)} ${enter * (1 - crouch * 0.07)})`,
    )

    const unfurl = answering ? back(span(t, revealAt - 0.2, revealAt + 0.25)) : 0
    wings.current.forEach((el, i) => {
      const side = i ? 1 : -1
      el?.setAttribute(
        'transform',
        `translate(${CX + side * 160} ${CY - 18}) scale(${side * unfurl} ${unfurl}) rotate(${-3 + flap * 11})`,
      )
      el?.setAttribute('opacity', unfurl > 0.01 ? '1' : '0')
    })

    const painted = answering ? span(t, 0.7, 1.55) : 0
    canvas.current?.setAttribute('stroke-dashoffset', String(1 - painted))
    canvas.current?.setAttribute('opacity', painted > 0 ? '1' : '0')
    const drawn = answering ? smooth(span(t, 1.35, 2.05)) : 0
    sketch.current?.setAttribute('stroke-dashoffset', String(1 - drawn))
    sketch.current?.setAttribute('opacity', drawn > 0 ? '1' : '0')

    const blown = answering ? span(t, revealAt - 0.25, revealAt + 0.45) : 0
    const slideIn = answering ? 1 : back(span(t, 0, 0.8))
    const gust = blown * blown * 900
    palette.current?.setAttribute('transform', `translate(${(slideIn - 1) * 700 - gust} 0) rotate(${-blown * 50} 300 670)`)
    jar.current?.setAttribute('transform', `translate(${(1 - slideIn) * 700 + gust} 0) rotate(${blown * 40} 1300 700)`)

    let pose: Pose
    let paint = PAINTS[0]!
    if (!answering) {
      const n = Math.max(0, Math.floor((t - START) / CYCLE))
      const u = Math.max(0, t - START - n * CYCLE)
      const spot = SPOTS[n % SPOTS.length]!
      const dip = [...DIPS[n % 4]!, 8] as const
      const next = [...DIPS[(n + 1) % 4]!, 8] as const
      paint = PAINTS[(u < 2.15 ? n : n + 1) % 4]!
      if (u < 0.7) pose = hop(n === 0 ? [-360, 620, 30] : dip, spot, u / 0.7, 35)
      else if (u < 1.3) {
        const w = u - 0.7
        pose = { x: spot[0], y: spot[1], a: spot[2] + Math.sin(w * 22) * 9 * Math.exp(-w * 4), squash: 0.22 * Math.exp(-w * 7) * Math.cos(w * 18), size: 1 }
      } else if (u < 2) pose = hop(spot, next, (u - 1.3) / 0.7, 35)
      else pose = { x: next[0], y: next[1] + Math.sin(span(u, 2, 2.4) * Math.PI) * 14, a: next[2], squash: Math.sin(span(u, 2, 2.4) * Math.PI) * 0.14, size: 1 }
    } else {
      const start = [...DIPS[0], 8] as const
      const seat = [CX, 684, 0] as const
      if (t < 0.25) pose = { x: start[0], y: start[1], a: start[2], squash: Math.sin(span(t, 0, 0.25) * Math.PI) * 0.18, size: 1 }
      else if (t < 0.7) pose = hop(start, [700, 540, -30], span(t, 0.25, 0.7), 80)
      else if (t < 1.75) {
        const p = span(t, 0.7, 1.75)
        const stroke = Math.sin(p * Math.PI * 7)
        pose = { x: 700 + p * 200 + stroke * 45, y: 545 + p * 110 + stroke * 20, a: stroke * 32, squash: 0, size: 0.9 }
        paint = PAINTS[Math.floor(p * 7) % 4]!
      } else {
        pose = hop([900, 655, 0], seat, span(t, 1.75, 2.1), 40)
        pose.size = 0.9
        pose.y += bob + crouch * 10
        pose.a += since > 0 ? Math.sin(since * 2.4) * 5 : 0
        pose.x += shudder
      }
    }
    brush.current?.setAttribute(
      'transform',
      `translate(${pose.x} ${pose.y}) rotate(${pose.a}) scale(${pose.size * (1 + pose.squash)} ${pose.size * (1 - pose.squash)})`,
    )
    tip.current?.setAttribute('fill', paint)
    const blink = t % 3.1 > 2.95 ? 0.15 : 1
    eyes.current?.setAttribute('transform', `translate(0 -196) scale(1 ${blink}) translate(0 196)`)

    const worn = answering ? back(span(t, revealAt - 0.1, revealAt + 0.25)) : 0
    goggles.current?.setAttribute('transform', `translate(0 ${-196 - (1 - worn) * 90}) scale(${worn})`)
    goggles.current?.setAttribute('opacity', worn > 0.01 ? '1' : '0')
    grin.current?.setAttribute('opacity', since > 0 ? '1' : '0')
    const wave = Math.sin(t * 9) * 14
    scarf.current?.setAttribute('d', `M0 -142Q55 ${-160 + wave} 105 ${-140 - wave}T190 ${-148 + wave}`)
    scarf.current?.setAttribute('opacity', String(clamp(worn)))

    splats.current.forEach((el, i) => {
      if (!el) return
      const [x, y] = SPOTS[i]!
      let n = i - SPOTS.length
      let age = answering ? 9 : t - 0.15 - i * 0.08
      let fade = 1
      if (!answering) {
        const landed = Math.floor((t - START - 0.7) / CYCLE)
        const latest = landed - ((((landed - i) % SPOTS.length) + SPOTS.length) % SPOTS.length)
        if (latest >= 0) {
          n = latest
          age = t - START - 0.7 - n * CYCLE
        }
        const until = START + 0.7 + (n + SPOTS.length) * CYCLE - t
        fade = smooth(clamp(until / 0.5))
      }
      const pop = age > 0 ? back(span(age, 0, 0.3)) : 0
      const away = blown * (1 + i * 0.08)
      const dx = (x - CX) * away * 1.4
      const dy = Math.sin(away * 2) * -30 + away * 50
      el.setAttribute('transform', `translate(${x + dx} ${y + dy}) scale(${pop * fade * (1 - blown * 0.45)}) rotate(${i * 67 + away * 200})`)
      el.setAttribute('fill', PAINTS[(n + 8) % 4]!)
    })

    stars.current.forEach((el, i) => {
      const [x, y, s] = STARS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.2 * Math.sin(t * 2.5 + i * 1.7)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })
  }, answering ? 4 : 1.15)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <clipPath id="mona-lisa-opening">
          <rect x={-140} y={-92} width={280} height={184} rx={8} />
        </clipPath>
      </defs>

      {SPOTS.map((_, i) => (
        <g key={i} ref={(el) => { splats.current[i] = el }} transform="scale(0)">
          <path d={SPLAT} />
          <circle cx={66} cy={-30} r={11} />
          <circle cx={-62} cy={36} r={8} />
          <circle cx={30} cy={64} r={7} />
          <path d="M-28 -12Q-20 -30 -2 -34" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
        </g>
      ))}

      <g ref={easel} strokeLinecap="round" fill="none">
        <path d="M800 470V732M712 620L656 736M888 620L944 736" stroke="#a96b45" strokeWidth={22} />
        <path d="M800 470V732M712 620L656 736M888 620L944 736" stroke="#c98a5c" strokeWidth={8} />
        <rect x={622} y={694} width={356} height={22} rx={11} fill="#a96b45" />
      </g>

      {[0, 1].map((i) => (
        <g key={i} ref={(el) => { wings.current[i] = el }} opacity={0}>
          <Wing />
        </g>
      ))}

      <g ref={flyer}>
        <g ref={frame} transform={`translate(${CX} ${CY})`}>
          <g clipPath="url(#mona-lisa-opening)">
            <path ref={canvas} d="M-175 -62L170 -76L-170 -6L170 -16L-170 52L170 46L-175 100L175 94" fill="none" stroke="#f6e6c4" strokeWidth={70} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" opacity={0} />
            <path ref={sketch} d="M-12 -30C-45 -76 -95 -72 -126 -34Q-104 -40 -94 -14Q-72 -34 -56 -4Q-38 -24 -12 2M12 -30C45 -76 95 -72 126 -34Q104 -40 94 -14Q72 -34 56 -4Q38 -24 12 2M-12 -30L-94 -14M-12 -28L-56 -4M12 -30L94 -14M12 -28L56 -4M-92 52H-40M92 52H40M-78 68H-48M78 68H48" fill="none" stroke="#8a5238" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" opacity={0} />
          </g>
          <path fillRule="evenodd" fill="#ffb443" stroke="#fff4df" strokeWidth={6} d="M-166 -120H166Q178 -120 178 -108V108Q178 120 166 120H-166Q-178 120 -178 108V-108Q-178 -120 -166 -120ZM-138 -90V90H138V-90Z" />
          <rect x={-152} y={-104} width={304} height={208} rx={8} fill="none" stroke="#e08f2a" strokeWidth={14} />
          <rect x={-139} y={-91} width={278} height={182} rx={4} fill="none" stroke="#ffd98a" strokeWidth={7} />
          {[-96, -48, 0, 48, 96].map((x) => (
            <g key={x} fill="#ffd98a">
              <circle cx={x} cy={-106} r={8} />
              <circle cx={x} cy={106} r={8} />
            </g>
          ))}
          {[-40, 10, 60].map((y) => (
            <g key={y} fill="#ffd98a">
              <circle cx={-161} cy={y - 10} r={8} />
              <circle cx={161} cy={y - 10} r={8} />
            </g>
          ))}
          {[[-160, -102], [160, -102], [-160, 102], [160, 102]].map(([x, y]) => (
            <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <circle key={a} cy={-18} r={13} fill="#ffb443" stroke="#e08f2a" strokeWidth={4} transform={`rotate(${a})`} />
              ))}
              <circle r={14} fill="#ffd98a" stroke="#e08f2a" strokeWidth={5} />
            </g>
          ))}
        </g>
      </g>

      <g ref={palette}>
        <path d="M150 668C150 620 232 596 320 602C420 608 470 640 456 680C444 712 396 696 374 712C348 732 300 734 248 726C186 716 150 700 150 668Z" fill="#c98a5c" stroke="#fff4df" strokeWidth={8} />
        <path d="M156 684C170 712 214 718 250 722C300 730 346 728 372 708C394 692 440 708 452 684C448 724 398 710 376 724C348 742 298 744 246 736C190 726 156 712 156 684Z" fill="#a96b45" />
        {DIPS.map(([x, y], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={29} ry={17} fill={PAINTS[i]} />
            <path d={`M${x - 16} ${y - 4}Q${x - 6} ${y - 12} ${x + 8} ${y - 10}`} fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          </g>
        ))}
        <ellipse cx={218} cy={694} rx={25} ry={15} fill="#271a4a" stroke="#a96b45" strokeWidth={6} />
      </g>

      <g ref={jar}>
        {[[-22, '#4cc9b0', '#ffb443'], [3, '#8fa8ff', '#f0587c'], [25, '#ffb443', '#8fa8ff']].map(([a, handle, dab]) => (
          <g key={a} transform={`translate(1300 704) rotate(${a})`}>
            <rect x={-8} y={-168} width={16} height={150} rx={8} fill={handle as string} />
            <rect x={-11} y={-182} width={22} height={30} rx={4} fill="#c9cfe8" />
            <path d="M-11 -180C-22 -204 -4 -212 2 -232C8 -212 22 -204 11 -180Z" fill={dab as string} />
          </g>
        ))}
        <path d="M1242 620H1358L1348 720Q1346 734 1330 734H1270Q1254 734 1252 720Z" fill="#8fa8ff" fillOpacity={0.55} stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <rect x={1232} y={608} width={136} height={22} rx={11} fill="#fff4df" />
        <path d="M1266 646L1272 712" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
      </g>

      <g ref={brush} transform="translate(-400 620)">
        <path ref={scarf} fill="none" stroke="#4cc9b0" strokeWidth={24} strokeLinecap="round" opacity={0} />
        <path d="M0 2C-10 -16 -36 -28 -32 -56L-27 -78H27L32 -56C36 -28 14 -20 0 2Z" fill="#8a5238" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <path ref={tip} d="M0 2C-10 -16 -36 -28 -32 -50Q-18 -38 -8 -48Q2 -32 14 -46Q24 -36 32 -52C35 -28 14 -20 0 2Z" fill="#ffb443" />
        <path d="M-12 -74L-14 -52M10 -74L13 -54" stroke="#a96b45" strokeWidth={5} strokeLinecap="round" />
        <path d="M-25 -136C-25 -160 -42 -180 -42 -212C-42 -246 -22 -262 0 -262C22 -262 42 -246 42 -212C42 -180 25 -160 25 -136Z" fill="#f0587c" stroke="#fff4df" strokeWidth={7} />
        <path d="M14 -250C32 -238 36 -222 35 -206C34 -178 20 -164 19 -138H8C14 -164 24 -184 24 -212C24 -230 22 -240 14 -250Z" fill="#d13a60" />
        <rect x={-30} y={-138} width={60} height={64} rx={8} fill="#c9cfe8" stroke="#fff4df" strokeWidth={6} />
        <path d="M-28 -120H28M-28 -92H28" stroke="#8a93bd" strokeWidth={7} />
        <path d="M-15 -130V-82" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />

        <g ref={eyes}>
          <ellipse cx={-15} cy={-196} rx={8} ry={11} fill="#1d1238" />
          <ellipse cx={15} cy={-196} rx={8} ry={11} fill="#1d1238" />
          <circle cx={-12} cy={-200} r={3} fill="#fff4df" />
          <circle cx={18} cy={-200} r={3} fill="#fff4df" />
        </g>
        <path d="M-13 -173Q0 -160 13 -173" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
        <path ref={grin} d="M-17 -175Q0 -146 17 -175Z" fill="#1d1238" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" opacity={0} />
        <ellipse cx={-31} cy={-171} rx={8} ry={5} fill="#ffb0c2" />
        <ellipse cx={31} cy={-171} rx={8} ry={5} fill="#ffb0c2" />

        <g transform="translate(-4 -256) rotate(-10)">
          <path d="M-44 4C-58 -20 -24 -38 6 -36C40 -34 60 -16 42 2C24 12 -28 14 -44 4Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <path d="M2 -36Q4 -50 14 -50" fill="none" stroke="#8fa8ff" strokeWidth={8} strokeLinecap="round" />
        </g>

        <g ref={goggles} opacity={0}>
          <path d="M-42 0H42" stroke="#8a5238" strokeWidth={10} />
          {[-19, 19].map((x) => (
            <g key={x}>
              <circle cx={x} r={18} fill="#8fa8ff" fillOpacity={0.3} stroke="#ffb443" strokeWidth={8} />
              <path d={`M${x - 8} -3Q${x - 6} -9 ${x} -10`} fill="none" stroke="#fff4df" strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
        </g>
      </g>

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
