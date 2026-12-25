import { useRef, type ReactNode, type Ref } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.15, 1.1, 0.045, 500, 2600)
    air(v, 1.1, 1.1, 0.035, 2400, 600)
    ;[7, 8, 10, 12, 13].forEach((d, i) => musicBox(v, d, 0.55 + i * 0.17, 0.065))
  },
  answer: (v) => {
    air(v, 0.15, 1.1, 0.05, 400, 2800)
    pluck(v, -5, 1.2, 0.14)
    pluck(v, -2, 1.26, 0.1)
    ;[3, 5, 7, 8, 10, 12, 13].forEach((d, i) => musicBox(v, d, 1.4 + i * 0.12, 0.06))
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.085))
    pad(v, [-5, 0, 3], revealAt, 0.025, 1.8)
    air(v, revealAt - 0.1, 0.6, 0.045, 1800, 500)
    jingle(v, revealAt + 0.1, 6, 0.13, 0.03)
    ;[10, 12, 10, 13].forEach((d, i) => pluck(v, d, revealAt + 0.55 + i * 0.16, 0.07))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

const STRINGS = [290, 450, 610, 770, 930, 1090, 1250]
const DEPTHS = [601, 651, 701]
const ORBS = STRINGS.flatMap((x, s) => DEPTHS.map((y, d) => ({ x, y: y + (s % 2) * 7 - 3, s, d })))
const TARGET = ORBS[10]!

// Each passing ghost loops along a straight line that starts and ends far off screen
const PASSES = [
  { from: [-330, 590], to: [1930, 690], start: 0, dur: 3.9, every: 5.6, size: 1 },
  { from: [1930, 610], to: [-330, 660], start: 1.1, dur: 4.6, every: 6.7, size: 0.85 },
  { from: [-330, 710], to: [1930, 560], start: 3.1, dur: 3.6, every: 7.9, size: 0.72 },
] as const

const PENGUINS = [
  { x: 770, size: 1, delay: 0, hat: '#f0587c', trim: '#d13a60' },
  { x: 500, size: 0.8, delay: 0.14, hat: '#4cc9b0', trim: '#2f9c86' },
  { x: 1040, size: 0.8, delay: 0.26, hat: '#ffb443', trim: '#e08f2a' },
]

const SPARKLES = [
  [355, 470, 0.8], [630, 440, 0.6], [915, 448, 0.75], [1180, 470, 0.65], [110, 420, 0.5], [1420, 440, 0.6],
] as const

const SPRAY = Array.from({ length: 9 }, (_, i) => ({
  vx: (i - 4) * 52 + ((i * 37) % 23),
  vy: -150 - ((i * 53) % 130),
  r: 6 + ((i * 29) % 8),
}))

export default function IceDetectorScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const world = useRef<SVGGElement>(null)
  const glows = useRef<(SVGCircleElement | null)[]>([])
  const lamps = useRef<(SVGGElement | null)[]>([])
  const strings = useRef<(SVGGElement | null)[]>([])
  const passers = useRef<(SVGGElement | null)[]>([])
  const hero = useRef<SVGGElement>(null)
  const trail = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const dizzy = useRef<SVGGElement>(null)
  const happy = useRef<SVGGElement>(null)
  const impact = useRef<SVGGElement>(null)
  const rings = useRef<(SVGCircleElement | null)[]>([])
  const penguins = useRef<(SVGGElement | null)[]>([])
  const flippers = useRef<(SVGGElement | null)[]>([])
  const holes = useRef<(SVGEllipseElement | null)[]>([])
  const spray = useRef<(SVGCircleElement | null)[]>([])
  const sparkles = useRef<(SVGGElement | null)[]>([])
  const beacon = useRef<SVGCircleElement>(null)
  const dish = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = t - revealAt
    const rise = answering ? 1 : back(span(t, 0, 0.7))
    const thud = answering && t > 1.2 ? Math.sin((t - 1.2) * 45) * 6 * Math.exp(-(t - 1.2) * 7) : 0
    const rumble = answering ? Math.sin(t * 60) * 4 * span(t, 1.85, 2.1) * (1 - span(t, revealAt, revealAt + 0.15)) : 0
    world.current?.setAttribute('transform', `translate(${thud + rumble} ${(1 - rise) * 420})`)

    const light = ORBS.map(() => 0)

    PASSES.forEach((pass, i) => {
      const el = passers.current[i]
      if (!el) return
      const local = t - pass.start
      const age = answering || local < 0 ? -1 : local % pass.every
      const [x0, y0] = pass.from
      const [x1, y1] = pass.to
      const dx = x1 - x0
      const dy = y1 - y0
      const len = Math.hypot(dx, dy)

      if (age >= 0) {
        ORBS.forEach((orb, n) => {
          const u = ((orb.x - x0) * dx + (orb.y - y0) * dy) / (len * len)
          const off = Math.abs((orb.x - x0) * dy - (orb.y - y0) * dx) / len
          const after = age - u * pass.dur
          if (after < -0.08) return
          const strength = clamp(1.5 - off / 60) * (after < 0 ? 1 + after / 0.08 : Math.exp(-after * 2.4))
          light[n] = Math.max(light[n]!, strength)
        })
      }

      if (age < 0 || age > pass.dur) return el.setAttribute('opacity', '0')
      const p = age / pass.dur
      const wobble = Math.sin(age * 9 + i) * 10
      const angle = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI + Math.cos(age * 9 + i) * 4
      el.setAttribute('opacity', '1')
      el.setAttribute(
        'transform',
        `translate(${x0 + dx * p} ${y0 + dy * p + wobble}) scale(${Math.sign(dx) * pass.size} ${pass.size}) rotate(${angle})`,
      )
    })

    if (answering) {
      const fly = span(t, 0.15, 1.2)
      const recoil = back(span(t, 1.2, 1.75))
      const hit = t - 1.2
      const squash = hit > 0 ? Math.exp(-hit * 6) * Math.cos(hit * 22) * 0.45 : 0
      const float = Math.sin(t * 2.2) * 8 * span(t, 1.7, 2.4)
      const x = hit < 0 ? -340 + (TARGET.x - 55 + 340) * fly ** 1.6 : TARGET.x - 55 - 75 * recoil
      const y = hit < 0 ? 610 + (TARGET.y - 610) * fly + Math.sin(fly * Math.PI * 3) * 22 * (1 - fly) : TARGET.y - 6 * recoil + float
      const tilt = hit < 0 ? 0 : Math.sin(hit * 8) * 16 * Math.exp(-hit * 1.6) - 8 * recoil
      hero.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${1.15 * (1 - squash)} ${1.15 * (1 + squash)})`)
      trail.current?.setAttribute('opacity', String(0.6 * (1 - span(t, 1.15, 1.3))))
      eyes.current?.setAttribute('opacity', hit < 0 ? '1' : '0')
      dizzy.current?.setAttribute('opacity', hit >= 0 && since < 0.5 ? '1' : '0')
      happy.current?.setAttribute('opacity', since >= 0.5 ? '1' : '0')

      const burst = span(t, 1.2, 1.65)
      impact.current?.setAttribute('transform', `translate(${TARGET.x} ${TARGET.y}) scale(${0.4 + 0.9 * back(burst)})`)
      impact.current?.setAttribute('opacity', String(t < 1.2 ? 0 : 1 - span(t, 1.45, 1.8)))

      rings.current.forEach((el, i) => {
        const p = span(t, 1.25 + i * 0.25, 2.25 + i * 0.25)
        el?.setAttribute('r', String(20 + 190 * smooth(p)))
        el?.setAttribute('opacity', String(p > 0 && p < 1 ? (1 - p) * 0.8 : 0))
      })

      ORBS.forEach((orb, n) => {
        const reach = 1.2 + Math.hypot(orb.x - TARGET.x, orb.y - TARGET.y) / 520
        const on = back(span(t, reach, reach + 0.3))
        const shimmer = 0.8 + 0.2 * Math.sin(t * 3 - orb.s * 0.8 - orb.d * 0.5)
        const settle = smooth(span(t, revealAt, revealAt + 0.8))
        light[n] = Math.max(light[n]!, on * (1 - settle * (1 - shimmer)))
      })
    }

    ORBS.forEach((_, n) => {
      const g = light[n]!
      glows.current[n]?.setAttribute('r', String(16 + 24 * g))
      glows.current[n]?.setAttribute('opacity', String(clamp(g) * 0.45))
      lamps.current[n]?.setAttribute('opacity', String(clamp(g * 1.35)))
    })

    strings.current.forEach((el, i) => {
      const drop = answering ? 1 : back(span(t, 0.3 + i * 0.06, 0.9 + i * 0.06))
      el?.setAttribute('transform', `translate(${Math.sin(t * 1.3 + i) * 1.5} ${(drop - 1) * 180})`)
      el?.setAttribute('opacity', String(answering ? 1 : span(t, 0.3 + i * 0.06, 0.5 + i * 0.06)))
    })

    PENGUINS.forEach((p, i) => {
      const local = answering ? since - p.delay : -1
      const up = back(span(local, -0.15, 0.35))
      const leap = Math.sin(span(local, 0, 0.55) * Math.PI) * 14
      const beat = (local - 1.2 - i * 0.3) % 3.2
      const hop = local > 1.2 && beat > 0 && beat < 0.4 ? Math.sin((beat / 0.4) * Math.PI) * 14 : 0
      const landing = Math.exp(-Math.max(0, local - 0.55) * 7) * Math.sin(Math.max(0, local - 0.55) * 20) * 0.1
      const sway = local > 0.6 ? Math.sin((local - 0.6) * 3.2) * 4 : 0
      const el = penguins.current[i]
      el?.setAttribute('opacity', local > -0.15 ? '1' : '0')
      el?.setAttribute(
        'transform',
        `translate(${p.x} ${560 + (1 - up) * 190 - leap - hop}) rotate(${sway}) scale(${p.size * (1 + landing)} ${p.size * (1 - landing)})`,
      )
      const flap = local > 0 ? 75 + Math.sin(local * (local < 1.6 ? 18 : 5)) * (local < 1.6 ? 35 : 20) : 0
      flippers.current[i * 2]?.setAttribute('transform', `translate(-43 -76) rotate(${flap})`)
      flippers.current[i * 2 + 1]?.setAttribute('transform', `translate(43 -76) scale(-1 1) rotate(${flap})`)
      holes.current[i]?.setAttribute('rx', String(70 * p.size * back(span(local, -0.3, 0.05))))
      holes.current[i]?.setAttribute('opacity', local > -0.3 ? '1' : '0')

      SPRAY.forEach((s, n) => {
        const dot = spray.current[i * SPRAY.length + n]
        const live = local > -0.08 && local < 0.9
        const a = Math.max(0, local + 0.08)
        dot?.setAttribute('cx', String(p.x + s.vx * a * 1.6))
        dot?.setAttribute('cy', String(548 + s.vy * a * 1.5 + 420 * a * a))
        dot?.setAttribute('opacity', String(live ? 1 - span(local, 0.45, 0.9) : 0))
      })
    })

    sparkles.current.forEach((el, i) => {
      const [x, y, s] = SPARKLES[i]!
      const shown = answering ? back(span(since, 0.05 + i * 0.07, 0.45 + i * 0.07)) : 0
      const twinkle = 1 + 0.22 * Math.sin(t * 2.6 + i * 1.9)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 14})`)
    })

    beacon.current?.setAttribute('opacity', String(0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4))))
    dish.current?.setAttribute('transform', `translate(1340 470) rotate(${Math.sin(t * 0.7) * 14})`)
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <clipPath id="ice-detector-surface">
          <rect x={-400} y={0} width={2400} height={562} />
        </clipPath>
      </defs>

      <g ref={world}>
        <rect x={80} y={548} width={1360} height={184} rx={44} fill="#5872cc" />
        <path d="M80 622Q260 600 450 624T830 618T1220 628T1440 612V688Q1440 732 1396 732H124Q80 732 80 688Z" fill="#465cb0" />
        <path d="M80 678Q300 660 520 682T960 674T1440 678V688Q1440 732 1396 732H124Q80 732 80 688Z" fill="#374892" />
        <g stroke="#8fa8ff" strokeWidth={7} strokeLinecap="round" opacity={0.55} fill="none">
          <path d="M122 598l34 34M126 640l14 14M1372 592l30 30M1340 690l20 -20M520 716l22 -16M1010 578l18 18" />
        </g>
        <g fill="#8fa8ff" opacity={0.5}>
          {[[190, 690, 7], [208, 672, 4], [370, 640, 5], [690, 580, 4], [850, 715, 6], [1170, 600, 5], [1390, 650, 7], [1374, 632, 4]].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} />
          ))}
        </g>

        {STRINGS.map((x, s) => (
          <g key={x} ref={(el) => { strings.current[s] = el }}>
            <path d={`M${x} 556V${DEPTHS[2]! + (s % 2) * 7 - 3}`} stroke="#1d1238" strokeWidth={6} />
            {ORBS.map((orb, n) => orb.s === s && (
              <g key={orb.d} transform={`translate(${orb.x} ${orb.y})`}>
                <circle ref={(el) => { glows.current[n] = el }} r={16} fill="#ffb443" opacity={0} />
                <circle r={19} fill="#1d1238" stroke="#fff4df" strokeWidth={4} />
                <path d="M-15 1A15 15 0 0 0 15 1Z" fill="#8a6a8f" />
                <g ref={(el) => { lamps.current[n] = el }} opacity={0}>
                  <circle r={19} fill="#ffb443" stroke="#fff4df" strokeWidth={4} />
                  <circle r={9} fill="#fff4df" />
                </g>
                <rect x={-20} y={-3} width={40} height={6} rx={3} fill="#4cc9b0" />
                <path d="M-11 -8Q-7 -13 -1 -13" fill="none" stroke="#fff4df" strokeWidth={4} strokeLinecap="round" />
              </g>
            ))}
          </g>
        ))}

        <path d="M80 566Q78 540 120 540Q200 528 300 544Q420 556 560 540Q700 530 820 546Q960 556 1100 540Q1240 528 1340 542Q1442 536 1440 566Q1420 584 1380 572Q1340 562 1300 574Q1250 586 1190 570Q1090 562 1010 576Q940 584 870 570Q760 560 680 576Q600 586 520 570Q420 562 340 576Q260 584 200 570Q140 562 110 580Q82 588 80 566Z" fill="#fff4df" />
        <path d="M130 566Q190 556 240 564M380 566Q450 558 510 564M720 562Q770 556 840 564M1130 562Q1190 556 1250 566" fill="none" stroke="#c9d4ff" strokeWidth={6} strokeLinecap="round" />
        {STRINGS.map((x) => (
          <g key={x}>
            <rect x={x - 17} y={536} width={34} height={20} rx={8} fill="#4cc9b0" />
            <rect x={x - 22} y={551} width={44} height={9} rx={4.5} fill="#2f9c86" />
          </g>
        ))}

        <g transform="translate(182 542)">
          <path d="M-52 -6V14M52 -6V14M-14 -6V14M24 -6V14" stroke="#8fa8ff" strokeWidth={10} strokeLinecap="round" />
          <rect x={-72} y={-80} width={144} height={76} rx={14} fill="#f0587c" />
          <path d="M-72 -30H72V-18Q72 -4 58 -4H-58Q-72 -4 -72 -18Z" fill="#d13a60" />
          <rect x={-52} y={-62} width={40} height={32} rx={8} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
          <path d="M-32 -62V-30" stroke="#fff4df" strokeWidth={4} />
          <rect x={14} y={-60} width={34} height={56} rx={8} fill="#35245f" stroke="#fff4df" strokeWidth={5} />
          <circle cx={39} cy={-32} r={4} fill="#ffb443" />
          <path d="M-86 -76Q-80 -96 -50 -100Q0 -116 52 -100Q84 -96 86 -76Q70 -68 56 -76Q40 -66 22 -76Q0 -68 -20 -76Q-42 -66 -60 -76Q-74 -68 -86 -76Z" fill="#fff4df" />
          <path d="M44 -100V-128" stroke="#8fa8ff" strokeWidth={7} strokeLinecap="round" />
          <circle ref={beacon} cx={44} cy={-132} r={9} fill="#ffb443" />
        </g>

        <path d="M1318 546L1340 476L1362 546M1328 520H1352" fill="none" stroke="#8fa8ff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <g ref={dish}>
          <path d="M-46 -26Q-40 30 14 34Q34 34 42 26Z" fill="#fff4df" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
          <path d="M-30 -8Q-20 22 14 27" fill="none" stroke="#c9d4ff" strokeWidth={8} strokeLinecap="round" />
          <path d="M0 0L22 -24" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
          <circle cx={24} cy={-26} r={8} fill="#f0587c" />
        </g>
      </g>

      {PENGUINS.map((p, i) => (
        <ellipse key={i} ref={(el) => { holes.current[i] = el }} cx={p.x} cy={558} rx={0} ry={13 * p.size} fill="#1d1238" stroke="#c9d4ff" strokeWidth={5} opacity={0} />
      ))}

      <g clipPath="url(#ice-detector-surface)">
        {PENGUINS.map((p, i) => (
          <g key={i} ref={(el) => { penguins.current[i] = el }} opacity={0}>
            <path d="M0 -140C38 -140 54 -112 54 -82C66 -52 66 -8 38 4Q0 14 -38 4C-66 -8 -66 -52 -54 -82C-54 -112 -38 -140 0 -140Z" fill="#1d1238" stroke="#fff4df" strokeWidth={6} />
            <path d="M0 -92C14 -114 42 -108 40 -84C54 -54 52 -4 26 0Q0 6 -26 0C-52 -4 -54 -54 -40 -84C-42 -108 -14 -114 0 -92Z" fill="#fff4df" />
            <g fill="#1d1238">
              <circle cx={-18} cy={-91} r={8} />
              <circle cx={18} cy={-91} r={8} />
            </g>
            <g fill="#fff4df">
              <circle cx={-15} cy={-94} r={3} />
              <circle cx={21} cy={-94} r={3} />
            </g>
            <ellipse cx={-30} cy={-74} rx={10} ry={6} fill="#f0587c" opacity={0.75} />
            <ellipse cx={30} cy={-74} rx={10} ry={6} fill="#f0587c" opacity={0.75} />
            <path d="M-17 -77Q0 -88 17 -77Q8 -60 0 -58Q-8 -60 -17 -77Z" fill="#ffb443" />
            <path d="M-12 -73Q0 -68 12 -73" fill="none" stroke="#e08f2a" strokeWidth={4} strokeLinecap="round" />
            {[0, 1].map((side) => (
              <g key={side} ref={(el) => { flippers.current[i * 2 + side] = el }}>
                <path d="M2 -6C-20 6 -30 40 -22 62Q-12 70 -2 52Q10 24 14 8Z" fill="#1d1238" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
              </g>
            ))}
            <path d="M-42 -122C-36 -164 36 -164 42 -122Z" fill={p.hat} />
            <rect x={-48} y={-128} width={96} height={18} rx={9} fill={p.trim} />
            <circle cy={-157} r={13} fill="#fff4df" />
            <path d="M-46 -52Q0 -34 46 -52" fill="none" stroke={p.hat} strokeWidth={15} strokeLinecap="round" />
            <path d="M24 -44L34 -14" stroke={p.trim} strokeWidth={15} strokeLinecap="round" />
          </g>
        ))}
      </g>

      {PENGUINS.flatMap((_, i) => SPRAY.map((s, n) => (
        <circle key={`${i}-${n}`} ref={(el) => { spray.current[i * SPRAY.length + n] = el }} r={s.r} fill="#fff4df" opacity={0} />
      )))}

      {answering && [0, 1].map((i) => (
        <circle key={i} ref={(el) => { rings.current[i] = el }} cx={TARGET.x} cy={TARGET.y} r={20} fill="none" stroke="#ffb443" strokeWidth={8} opacity={0} />
      ))}

      {PASSES.map((_, i) => (
        <g key={i} ref={(el) => { passers.current[i] = el }} opacity={0}>
          <Ghost>
            <Eyes />
            <path d="M5 12Q20 28 34 10" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
          </Ghost>
        </g>
      ))}

      {answering && (
        <>
          <g ref={impact} opacity={0} stroke="#fff4df" strokeWidth={10} strokeLinecap="round">
            <path d="M0 -38V-70M34 -20L62 -38M34 20L62 38M0 38V66M-28 -30L-46 -54M-28 30L-46 54" />
          </g>
          <g ref={hero} transform="translate(-400 0)">
            <Ghost trailRef={trail}>
              <g ref={eyes}>
                <Eyes />
                <path d="M5 12Q20 28 34 10" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
              </g>
              <g ref={dizzy} opacity={0} stroke="#1d1238" strokeWidth={6} strokeLinecap="round" fill="none">
                <path d="M-4 -17L12 -1M12 -17L-4 -1M24 -17L40 -1M40 -17L24 -1" />
                <ellipse cx={19} cy={19} rx={8} ry={10} fill="#1d1238" />
              </g>
              <g ref={happy} opacity={0} stroke="#1d1238" strokeWidth={6} strokeLinecap="round" fill="none">
                <path d="M-5 -7Q4 -19 13 -7M24 -7Q33 -19 42 -7" />
                <path d="M6 12Q19 22 32 12" />
              </g>
            </Ghost>
          </g>
        </>
      )}

      {SPARKLES.map((_, i) => (
        <g key={i} ref={(el) => { sparkles.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}

function Eyes() {
  return (
    <>
      <ellipse cx={4} cy={-9} rx={7} ry={10} fill="#1d1238" />
      <ellipse cx={32} cy={-9} rx={7} ry={10} fill="#1d1238" />
      <circle cx={7} cy={-13} r={3} fill="#fff4df" />
      <circle cx={35} cy={-13} r={3} fill="#fff4df" />
    </>
  )
}

function Ghost({ children, trailRef }: { children: ReactNode; trailRef?: Ref<SVGGElement> }) {
  return (
    <>
      <g ref={trailRef} stroke="#dbe4ff" strokeWidth={9} strokeLinecap="round" opacity={0.6}>
        <path d="M-150 -24H-235M-165 6H-305M-145 34H-215" />
      </g>
      <path d="M48 0C48 -30 26 -48 -4 -48C-48 -48 -68 -24 -100 -30Q-124 -36 -142 -26Q-116 -16 -112 -4Q-128 4 -148 10Q-116 20 -104 18Q-106 32 -124 42Q-80 46 -56 40C-40 48 -20 50 -2 48C28 46 48 28 48 0Z" fill="#dbe4ff" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" opacity={0.94} />
      <path d="M-30 -34Q-6 -42 16 -34" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={-10} cy={13} rx={9} ry={6} fill="#f0587c" opacity={0.7} />
      <ellipse cx={39} cy={11} rx={7} ry={6} fill="#f0587c" opacity={0.7} />
      {children}
    </>
  )
}
