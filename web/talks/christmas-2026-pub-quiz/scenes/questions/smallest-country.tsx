import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.6, 0.035, 500, 1500)
    ;[0.8, 1.6].forEach((at, i) => {
      air(v, at, 0.75, 0.04, 350 + i * 250, 1500 + i * 700)
      ;[0, 2, 3].forEach((d, n) => musicBox(v, d + i * 5, at + 0.1 + n * 0.14, 0.07))
    })
  },
  answer: (v) => {
    air(v, 0.1, 2, 0.045, 250, 3200)
    ;[0.25, 0.6, 0.9, 1.15, 1.37, 1.55, 1.71, 1.85].forEach((at, i) => pluck(v, i + 1, at, 0.08))
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.085))
    pad(v, [0, 3, 5], revealAt, 0.025, 1.8)
    ;[0.3, 0.44, 0.58, 0.72].forEach((at) => air(v, revealAt + at, 0.12, 0.045, 500, 1100))
    pluck(v, -5, revealAt + 0.95, 0.14)
    ;[1.5, 1.85].forEach((at, i) => pad(v, [-4 - i], revealAt + at, 0.045, 0.45))
  },
}

const CX = 800
const CY = 573
const HALF_W = 720
const HALF_H = 151
const ZOOM = 3.6

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

type Point = [number, number]

// Both neighbours of a border must wiggle identically, so each edge is built in one canonical direction
function edge(a: Point, b: Point): Point[] {
  const flip = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])
  const [p, q] = flip ? [b, a] : [a, b]
  const dx = q[0] - p[0]
  const dy = q[1] - p[1]
  const length = Math.hypot(dx, dy)
  const steps = Math.max(2, Math.round(length / 34))
  const points = Array.from({ length: steps + 1 }, (_, i): Point => {
    const wobble = i === 0 || i === steps ? 0 : Math.sin(p[0] * 0.13 + q[1] * 0.31 + i * 2.4) * 9
    return [p[0] + (dx * i) / steps - (dy / length) * wobble, p[1] + (dy * i) / steps + (dx / length) * wobble]
  })
  return flip ? points.reverse() : points
}

const outline = (corners: Point[]) =>
  'M' +
  corners
    .flatMap((a, i) => edge(a, corners[(i + 1) % corners.length]!).slice(0, -1))
    .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('L') +
  'Z'

const COAST = outline([
  [-668, -70], [-560, -128], [-390, -108], [-250, -134], [-40, -112], [170, -136], [330, -105], [520, -130], [660, -82],
  [625, -5], [676, 68], [560, 126], [390, 104], [215, 134], [20, 110], [-175, 132], [-330, 100], [-520, 130], [-655, 78], [-612, 8],
])

const P: Record<string, Point> = {
  T0: [-700, -148], T1: [-400, -148], T2: [-90, -148], T3: [230, -148], T4: [470, -148], T5: [700, -148],
  M0: [-700, 5], M1: [-430, 22], M2: [-215, 0], M3: [215, -8], M4: [455, -20], M5: [700, 12],
  U1: [-320, -52], U2: [-70, -50], U3: [180, -55], L1: [-290, 62], L2: [20, 52], L3: [280, 64],
  B0: [-700, 148], B1: [-480, 148], B2: [-170, 148], B3: [110, 148], B4: [390, 148], B5: [700, 148],
}

const COUNTRIES = (
  [
    ['T0 T1 U1 M1 M0', '#4cc9b0'],
    ['T1 T2 U2 U1', '#ffb443'],
    ['U1 U2 M2 M1', '#f0587c'],
    ['T2 T3 U3 M3 M2 U2', '#b79cf0'],
    ['T3 T4 M4 M3 U3', '#8fd07a'],
    ['T4 T5 M5 M4', '#ff9f7a'],
    ['M0 M1 B1 B0', '#ff9f7a'],
    ['M1 M2 L1 B2 B1', '#8fd07a'],
    ['M2 M3 L2 B3 B2 L1', '#ffd98a'],
    ['L2 M3 L3 B4 B3', '#4cc9b0'],
    ['M3 M4 B4 L3', '#f0587c'],
    ['M4 M5 B5 B4', '#b79cf0'],
  ] as const
).map(([names, fill]) => ({ d: outline(names.split(' ').map((n) => P[n]!)), fill }))

const SEA_AROUND =
  `M${-HALF_W + 34} ${-HALF_H}H${HALF_W - 34}Q${HALF_W} ${-HALF_H} ${HALF_W} ${-HALF_H + 34}V${HALF_H - 34}Q${HALF_W} ${HALF_H} ${HALF_W - 34} ${HALF_H}` +
  `H${-HALF_W + 34}Q${-HALF_W} ${HALF_H} ${-HALF_W} ${HALF_H - 34}V${-HALF_H + 34}Q${-HALF_W} ${-HALF_H} ${-HALF_W + 34} ${-HALF_H}Z` +
  COAST

const MOUNTAINS: Point[] = [[-540, -48], [345, -62], [-375, 78]]
const TREES: Point[] = [[-230, -92], [-200, -84], [545, -55], [575, -66], [-560, 62], [120, 86], [150, 96], [60, -92]]
const TOWNS: Point[] = [[-355, -82], [260, 90], [500, 62], [-90, 90], [-500, -10]]

function Level() {
  return (
    <>
      {COUNTRIES.map((c, i) => (
        <path key={i} d={c.d} fill={c.fill} stroke="#fff4df" strokeWidth={4} strokeDasharray="12 7" strokeLinejoin="round" />
      ))}
      <path d={SEA_AROUND} fill="#6f8be8" fillRule="evenodd" />
      <rect x={-HALF_W} y={-HALF_H} width={HALF_W * 2} height={HALF_H * 2} rx={34} fill="none" stroke="#fff4df" strokeWidth={5} />
      <g fill="none" stroke="#c4d2ff" strokeWidth={5} strokeLinecap="round">
        {([[-690, -110], [-695, 120], [680, -125], [684, 110], [-120, -143], [430, 138]] as Point[]).map(([x, y]) => (
          <path key={x} d={`M${x - 20} ${y}q10 -9 20 0t20 0`} />
        ))}
      </g>
      <path d={COAST} fill="none" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
      {MOUNTAINS.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-42 20L-12 -26L4 -4L18 -18L44 20Z" fill="#493379" />
          <path d="M-23 -9L-12 -26L-1 -11L-9 -14L-15 -7Z" fill="#fff4df" />
        </g>
      ))}
      {TREES.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect x={-3} y={6} width={6} height={12} fill="#1d1238" />
          <path d="M0 -22L15 10H-15Z" fill="#2f9c86" />
        </g>
      ))}
      {TOWNS.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-13 0L0 -13L13 0Z" fill="#d13a60" />
          <rect x={-10} y={-1} width={20} height={15} fill="#fff4df" />
          <rect x={-3} y={5} width={6} height={9} fill="#1d1238" />
        </g>
      ))}
    </>
  )
}

function Levels({ refs }: { refs: (SVGGElement | null)[] }) {
  return [0, 1, 2, 3].map((i) => (
    <g key={i} ref={(el) => { refs[i] = el }} transform={`translate(${CX} ${CY}) scale(${ZOOM ** -i})`}>
      <Level />
    </g>
  ))
}

function Tree({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-5} y={-16} width={10} height={18} rx={3} fill="#7a5a48" />
      <path d={`M0 ${-h}C${h * 0.24} ${-h * 0.62} ${h * 0.24} -12 0 -12C${-h * 0.24} -12 ${-h * 0.24} ${-h * 0.62} 0 ${-h}Z`} fill="#2f9c86" stroke="#1d1238" strokeWidth={4} />
      <path d={`M0 ${-h + 8}C${h * 0.18} ${-h * 0.6} ${h * 0.18} -18 2 -15Z`} fill="#24806f" />
    </g>
  )
}

function House({ x, roof }: { x: number; roof: string }) {
  return (
    <g transform={`translate(${x} -8)`}>
      <rect x={-34} y={-58} width={68} height={58} rx={5} fill="#ffd98a" stroke="#1d1238" strokeWidth={4} />
      <path d="M-44 -54L0 -92L44 -54Z" fill={roof} stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" />
      <path d="M-9 0V-22Q0 -34 9 -22V0Z" fill="#493379" />
      <circle cx={-20} cy={-37} r={7} fill="#493379" />
      <circle cx={20} cy={-37} r={7} fill="#493379" />
    </g>
  )
}

export default function SmallestCountryScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const id = useId().replace(/:/g, '')
  const map = useRef<SVGGElement>(null)
  const levels = useRef<(SVGGElement | null)[]>([])
  const lensLevels = useRef<(SVGGElement | null)[]>([])
  const zoomed = useRef(-1)
  const shade = useRef<SVGRectElement>(null)
  const lens = useRef<SVGGElement>(null)
  const glass = useRef<SVGGElement>(null)
  const lensClip = useRef<SVGCircleElement>(null)
  const magnified = useRef<SVGGElement>(null)
  const land = useRef<SVGGElement>(null)
  const flag = useRef<SVGGElement>(null)
  const bird = useRef<SVGGElement>(null)
  const squashed = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const eye = useRef<SVGGElement>(null)
  const lid = useRef<SVGPathElement>(null)
  const wing = useRef<SVGGElement>(null)
  const dust = useRef<SVGGElement>(null)
  const coo = useRef<SVGGElement>(null)

  useFrame((t) => {
    const step = Math.floor(t / 2.4) + smooth(span(t % 2.4, 0.8, 2.3))
    const travelled = answering ? 4 * smooth(span(t, 0.1, 2.15)) : step
    const u = travelled % 1
    if (u !== zoomed.current) {
      zoomed.current = u
      for (const set of [levels.current, lensLevels.current]) {
        set.forEach((el, i) => el?.setAttribute('transform', `translate(${CX} ${CY}) scale(${ZOOM ** (u - i)})`))
      }
    }

    const enter = answering ? 1 : back(span(t, 0, 0.8))
    map.current?.setAttribute('transform', `translate(${CX} ${CY}) scale(${enter * 0.945}) translate(${-CX} ${-CY})`)

    const leave = answering ? span(t, 1.6, 2.2) : 0
    const arrive = answering ? 1 : smooth(span(t, 0.3, 1.1))
    const lx = CX + 46 * Math.sin(t * 0.7) + (1 - arrive) * 1200 + leave ** 2 * 1300
    const ly = CY - 4 + 7 * Math.sin(t * 1.3)
    lens.current?.setAttribute('display', leave < 1 ? 'inline' : 'none')
    glass.current?.setAttribute('transform', `translate(${lx} ${ly}) rotate(${Math.sin(t * 0.9) * 4 + leave * 40})`)
    lensClip.current?.setAttribute('cx', String(lx))
    lensClip.current?.setAttribute('cy', String(ly))
    magnified.current?.setAttribute('transform', `translate(${lx} ${ly}) scale(1.5) translate(${-lx} ${-ly})`)

    if (!answering) return

    shade.current?.setAttribute('opacity', String(0.55 * smooth(span(t, 1.8, revealAt))))

    const grow = span(t, 1.9, revealAt)
    const size = grow > 0 ? 0.06 + 0.94 * back(grow) : 0
    const hit = t - (revealAt + 0.95)
    const thud = hit > 0 ? Math.exp(-hit * 6) * Math.sin(hit * 24) : 0
    land.current?.setAttribute('transform', `translate(${CX - 40} ${690 + thud * 9}) rotate(${thud * 1.6}) scale(${size})`)
    land.current?.setAttribute('opacity', grow > 0 ? '1' : '0')
    flag.current?.setAttribute('transform', `translate(-392 -218) skewY(${Math.sin(t * 4) * 7}) scale(${1 + Math.sin(t * 4 + 1) * 0.06} 1)`)

    const flight = span(t, revealAt + 0.2, revealAt + 0.95)
    const flying = flight < 1
    const bx = CX + 265 + (1 - (1 - (1 - flight) ** 2)) * 1250
    const by = 692 - Math.sin(flight * Math.PI) * 22 - (1 - flight) * 12
    bird.current?.setAttribute('transform', `translate(${bx} ${by}) rotate(${flying ? 8 * (1 - flight) : 0})`)
    bird.current?.setAttribute('opacity', flight > 0 ? '1' : '0')
    const breathe = hit > 0 ? Math.sin(t * 2.4) * 0.012 : 0
    squashed.current?.setAttribute('transform', `scale(${1 + thud * 0.18 - breathe} ${1 - thud * 0.2 + breathe})`)
    const flap = flying ? Math.sin(t * 44) * 0.5 + 0.5 : 0
    wing.current?.setAttribute('transform', `translate(-20 -128) rotate(${-flap * 95}) translate(20 128)`)

    const strut = (t - revealAt) % 3.6
    const cooing = strut > 1.45 && strut < 2.25
    const peck = hit > 0.3 ? Math.sin(span(strut, 2.7, 3.4) * Math.PI) : 0
    const puff = cooing ? Math.sin(((strut - 1.45) / 0.8) * Math.PI) : 0
    head.current?.setAttribute('transform', `translate(${-peck * 30} ${peck * 26 - puff * 6}) rotate(${-peck * 16} -55 -150)`)
    const blink = (t % 2.9) < 0.14
    eye.current?.setAttribute('opacity', blink ? '0' : '1')
    lid.current?.setAttribute('opacity', blink ? '1' : '0')
    coo.current?.setAttribute('opacity', String(puff))
    coo.current?.setAttribute('transform', `translate(${-puff * 14} ${-puff * 6})`)

    const spread = span(hit, 0, 0.55)
    dust.current?.setAttribute('opacity', String(hit > 0 ? 1 - spread : 0))
    dust.current?.childNodes.forEach((node, i) => {
      const side = i < 3 ? -1 : 1
      const reach = 110 + (i % 3) * 38
      ;(node as SVGCircleElement).setAttribute('cx', String(CX + 265 + side * (reach + spread * 75)))
      ;(node as SVGCircleElement).setAttribute('cy', String(692 - (i % 3) * 13 - spread * 18))
    })
  }, answering ? 6.1 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <clipPath id={`${id}frame`}>
          <rect x={CX - HALF_W} y={CY - HALF_H} width={HALF_W * 2} height={HALF_H * 2} rx={34} />
        </clipPath>
        <clipPath id={`${id}lens`}>
          <circle ref={lensClip} cx={CX} cy={CY} r={104} />
        </clipPath>
      </defs>

      <g ref={map} transform={`translate(${CX} ${CY}) scale(0.945) translate(${-CX} ${-CY})`}>
        <g clipPath={`url(#${id}frame)`}>
          <Levels refs={levels.current} />
        </g>
        <rect x={CX - HALF_W} y={CY - HALF_H} width={HALF_W * 2} height={HALF_H * 2} rx={34} fill="none" stroke="#fff4df" strokeWidth={10} />
        {answering && <rect ref={shade} x={CX - HALF_W} y={CY - HALF_H} width={HALF_W * 2} height={HALF_H * 2} rx={34} fill="#1d1238" opacity={0} />}
      </g>

      <g ref={lens}>
        <g clipPath={`url(#${id}lens)`}>
          <rect x={0} y={420} width={1600} height={310} fill="#6f8be8" />
          <g ref={magnified}>
            <Levels refs={lensLevels.current} />
          </g>
        </g>
        <g ref={glass} transform={`translate(${CX} ${CY})`}>
          <g transform="rotate(42)">
            <rect x={108} y={-17} width={40} height={34} rx={6} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
            <rect x={142} y={-24} width={88} height={48} rx={22} fill="#d13a60" stroke="#fff4df" strokeWidth={6} />
            <path d="M160 -10H210" stroke="#f0587c" strokeWidth={10} strokeLinecap="round" />
          </g>
          <circle r={108} fill="none" stroke="#fff4df" strokeWidth={28} />
          <circle r={108} fill="none" stroke="#ffb443" strokeWidth={17} />
          <path d="M-78 -30A84 84 0 0 1 -28 -79" fill="none" stroke="#fff4df" strokeWidth={13} strokeLinecap="round" opacity={0.8} />
          <circle cx={-82} cy={-4} r={6} fill="#fff4df" opacity={0.8} />
        </g>
      </g>

      {answering && (
        <>
          <g ref={land} opacity={0}>
            <path d="M-420 -22C-430 -66 -260 -62 -80 -58C120 -66 400 -68 424 -28C452 16 300 30 60 28C-200 34 -412 24 -420 -22Z" fill="#b89c78" stroke="#fff4df" strokeWidth={8} />
            <path d="M-412 -30C-414 -64 -260 -60 -80 -56C120 -64 392 -66 414 -32C432 4 300 14 60 12C-200 18 -406 10 -412 -30Z" fill="#e8d6b4" />
            <path d="M-386 -28C-386 -50 -250 -46 -80 -43C120 -50 370 -50 388 -28C402 -4 280 0 60 -2C-200 4 -382 -2 -386 -28Z" fill="none" stroke="#d13a60" strokeWidth={6} strokeDasharray="18 13" strokeLinecap="round" />

            <Tree x={-280} y={-22} h={116} />
            <Tree x={48} y={-24} h={104} />

            <g stroke="#1d1238" strokeWidth={4} strokeLinejoin="round">
              <rect x={-190} y={-158} width={142} height={66} rx={4} fill="#fff4df" />
              <path d="M-198 -154C-198 -212 -160 -238 -119 -238C-78 -238 -40 -212 -40 -154Z" fill="#8fa8ff" />
              <rect x={-134} y={-258} width={30} height={24} rx={4} fill="#fff4df" />
              <path d="M-139 -256Q-119 -280 -99 -256Z" fill="#8fa8ff" />
              <circle cx={-119} cy={-275} r={8} fill="#ffb443" />
              <rect x={-248} y={-96} width={258} height={82} rx={4} fill="#fff4df" />
              <path d="M-178 -96L-119 -128L-60 -96Z" fill="#fff4df" />
              <rect x={-260} y={-106} width={282} height={15} rx={5} fill="#e8d6b4" />
              <rect x={-260} y={-18} width={282} height={14} rx={5} fill="#e8d6b4" />
            </g>
            <g fill="none" stroke="#6c82d6" strokeWidth={6} strokeLinecap="round">
              <path d="M-156 -162Q-153 -210 -119 -232M-82 -162Q-85 -210 -119 -232M-119 -164V-232" />
            </g>
            {[-170, -128, -86].map((x) => (
              <path key={x} d={`M${x} -108V-132Q${x + 10} -146 ${x + 20} -132V-108Z`} fill="#493379" />
            ))}
            {[-232, -200, -168, -54, -22].map((x) => (
              <path key={x} d={`M${x} -18V-70Q${x + 10} -86 ${x + 20} -70V-18Z`} fill="#493379" />
            ))}
            <path d="M-139 -18V-60Q-119 -88 -99 -60V-18Z" fill="#d13a60" stroke="#1d1238" strokeWidth={4} />

            <House x={-338} roof="#f0587c" />
            <rect x={-398} y={-222} width={9} height={206} rx={4} fill="#fff4df" />
            <circle cx={-393.5} cy={-226} r={9} fill="#ffb443" />
            <g ref={flag} transform="translate(-392 -218)">
              <rect width={40} height={56} fill="#ffd23f" />
              <rect x={40} width={40} height={56} fill="#ffffff" />
              <rect width={80} height={56} fill="none" stroke="#1d1238" strokeWidth={4} />
            </g>
            <Tree x={102} y={-6} h={70} />
          </g>

          <g ref={dust} opacity={0} fill="#fff4df">
            {[20, 15, 11, 20, 15, 11].map((r, i) => (
              <circle key={i} r={r} />
            ))}
          </g>

          <g ref={bird} opacity={0}>
            <g ref={squashed}>
              <g stroke="#f0587c" strokeWidth={13} strokeLinecap="round" fill="none">
                <path d="M-32 -48V-6M-32 -6L-58 2M-32 -6L-30 5M42 -48V-6M42 -6L16 2M42 -6L44 5" />
              </g>
              <path d="M70 -122L196 -92Q212 -78 196 -66L178 -68Q180 -50 160 -52L66 -62Z" fill="#6677a8" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
              <path d="M-108 -112C-112 -50 -54 -28 14 -34C90 -40 140 -70 132 -96C118 -142 60 -168 -10 -164C-70 -168 -104 -156 -108 -112Z" fill="#a9b8de" stroke="#fff4df" strokeWidth={8} />
              <path d="M-92 -78C-60 -36 30 -30 92 -56C40 -20 -74 -26 -92 -78Z" fill="#8a9ac6" />

              <g ref={head}>
                <path d="M-104 -112C-122 -160 -112 -200 -100 -216C-70 -252 -24 -228 -24 -200C-26 -176 -10 -160 8 -146C-20 -112 -70 -100 -104 -112Z" fill="#a9b8de" />
                <path d="M-104 -112C-122 -160 -112 -200 -100 -216C-70 -252 -24 -228 -24 -200C-26 -176 -10 -160 8 -146" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
                <path d="M-108 -150Q-66 -132 -20 -168Q-10 -154 2 -144Q-42 -106 -102 -122Z" fill="#4cc9b0" />
                <path d="M-105 -135Q-62 -116 -4 -150Q-30 -112 -102 -120Z" fill="#b079d8" />
                <path d="M-108 -204Q-140 -202 -156 -184Q-132 -180 -104 -184Z" fill="#4a4470" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
                <ellipse cx={-109} cy={-201} rx={14} ry={9} fill="#fff4df" />
                <g ref={eye}>
                  <circle cx={-76} cy={-205} r={17} fill="#ffb443" />
                  <circle cx={-78} cy={-205} r={9} fill="#1d1238" />
                  <circle cx={-81} cy={-209} r={3.5} fill="#fff4df" />
                </g>
                <path ref={lid} d="M-92 -204Q-76 -192 -60 -204" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" opacity={0} />
              </g>

              <g ref={wing}>
                <path d="M-46 -128C0 -158 80 -140 156 -80C90 -62 0 -58 -36 -86C-52 -100 -58 -118 -46 -128Z" fill="#8393c2" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
                <path d="M46 -122Q52 -98 40 -72M80 -110Q88 -92 78 -72" fill="none" stroke="#35245f" strokeWidth={13} strokeLinecap="round" />
              </g>
            </g>
          </g>

          <g ref={coo} opacity={0} fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round">
            <path d="M878 496Q860 484 852 464M870 524Q846 522 828 510M896 478Q890 462 892 444" />
          </g>
        </>
      )}
    </svg>
  )
}
