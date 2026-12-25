import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    ;[3, 5, 7, 8, 10, 12].forEach((d, i) => {
      air(v, 0.35 + i * 0.16, 0.14, 0.035, 1200, 3400)
      pluck(v, d, 0.4 + i * 0.16, 0.07)
    })
    ;[-3, -2, 0, 2].forEach((d, i) => pluck(v, d, 1.05 + i * 0.17, 0.08))
    ;[-5, -4].forEach((d) => pluck(v, d, 1.98, 0.13))
  },
  answer: (v) => {
    air(v, 0.15, 0.9, 0.045, 600, 2600)
    ;[0, 2, 3].forEach((d, i) => pluck(v, d, 1.1 + i * 0.15, 0.1))
    pluck(v, -3, 1.65, 0.11)
    ;[3, 5, 7, 8].forEach((d, i) => pluck(v, d, 1.9 + i * 0.12, 0.1))
    air(v, revealAt - 0.2, 0.9, 0.05, 300, 2400)
    ;[0, 3, 5, 7, 10].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, 0, 3, 5], revealAt, 0.03, 2.2)
    jingle(v, revealAt, 6, 0.13, 0.03)
    ;[8, 10, 12, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.6 + i * 0.22, 0.06))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

const SHELF_Y = 690
const TOME_X = 800

const BIRDS = [
  { cover: '#f0587c', shade: '#d13a60', slot: 400, h: 138, fly: [180, 500], haul: [-415, -65], vee: [150, 480] },
  { cover: '#4cc9b0', shade: '#2f9c86', slot: 478, h: 164, fly: [360, 600], haul: [-270, -135], vee: [290, 575] },
  { cover: '#ffb443', shade: '#e08f2a', slot: 556, h: 124, fly: [535, 482], haul: [-255, 20], vee: [405, 645] },
  { cover: '#8fa8ff', shade: '#6c82d6', slot: 1044, h: 152, fly: [1065, 482], haul: [255, 20], vee: [1195, 645] },
  { cover: '#f0587c', shade: '#d13a60', slot: 1122, h: 128, fly: [1230, 602], haul: [270, -135], vee: [1310, 575] },
  { cover: '#4cc9b0', shade: '#2f9c86', slot: 1200, h: 160, fly: [1320, 480], haul: [415, -65], vee: [1450, 480] },
] as const

const STARS = [
  [255, 450, 0.8], [110, 620, 0.6], [390, 455, 0.6], [1215, 450, 0.7], [1345, 455, 0.6], [1500, 625, 0.8], [575, 665, 0.45],
] as const

function Wing({ cover, shade }: { cover: string; shade: string }) {
  return (
    <>
      <path d="M0 -34C30 -56 78 -36 112 -48Q122 -50 121 -40L116 30Q116 38 106 39C74 46 34 30 0 48Z" fill={cover} stroke={shade} strokeWidth={5} strokeLinejoin="round" />
      <path d="M2 -38C32 -58 74 -38 108 -46L105 27C74 33 34 18 2 38Z" fill="#fff4df" />
      <path d="M2 38C34 18 74 33 105 27L105 33C74 40 34 25 2 43Z" fill="#e8d6b4" />
      <path d="M18 -28C40 -38 66 -28 90 -31M18 -10C40 -20 66 -10 90 -13M18 8C40 -2 66 8 70 7" fill="none" stroke="#b9a7d8" strokeWidth={5} strokeLinecap="round" />
    </>
  )
}

export default function MatildaScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const shelf = useRef<SVGGElement>(null)
  const spines = useRef<(SVGGElement | null)[]>([])
  const birds = useRef<(SVGGElement | null)[]>([])
  const lefts = useRef<(SVGGElement | null)[]>([])
  const rights = useRef<(SVGGElement | null)[]>([])
  const strings = useRef<(SVGPathElement | null)[]>([])
  const tome = useRef<SVGGElement>(null)
  const tomeLeft = useRef<SVGGElement>(null)
  const tomeRight = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const strain = useRef<SVGGElement>(null)
  const joy = useRef<SVGGElement>(null)
  const mouth = useRef<SVGPathElement>(null)
  const sweat = useRef<SVGGElement>(null)
  const dust = useRef<SVGGElement>(null)
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const soaring = since >= 0

    shelf.current?.setAttribute('transform', `translate(0 ${answering ? 0 : (1 - back(span(t, 0, 0.6))) * 260})`)

    // The hopeless hop: crouch, flap like mad, drop, sulk, repeat
    const beat = !answering && t > 0.7 ? (t - 0.7) % 5 : 9
    const crouch = Math.sin(span(beat, 0, 0.35) * Math.PI)
    const rise = smooth(span(beat, 0.3, 0.9)) * (1 - span(beat, 1.1, 1.3) ** 2)
    const hopping = beat > 0.3 && beat < 1.2
    const thud = beat > 1.3 ? Math.exp(-(beat - 1.3) * 6) * Math.cos((beat - 1.3) * 16) : 0
    const sulking = beat > 1.3 && beat < 2.6

    const heaving = answering && t > 1.1 && !soaring
    const heave = 45 * smooth(span(t, 1.1, 1.55)) - 32 * smooth(span(t, 1.65, 1.82)) + 57 * smooth(span(t, 1.9, revealAt))
    const lift = !answering
      ? rise * 65
      : soaring
        ? 45 + 25 * Math.exp(-since * 2) * Math.cos(since * 7) + 8 * Math.sin(since * 2.2) * span(since, 0, 1)
        : heave
    const squash = !answering ? thud * 0.14 + crouch * 0.1 : soaring ? -0.1 * Math.exp(-since * 5) * Math.cos(since * 16) : 0
    const wobble = hopping || heaving ? Math.sin(t * 26) * 2.5 : 0
    const tomeY = SHELF_Y - lift

    tome.current?.setAttribute('transform', `translate(${TOME_X} ${tomeY}) rotate(${wobble}) scale(${1 + squash} ${1 - squash})`)

    const grow = soaring ? back(span(since, 0, 0.6)) : 0
    const flapAngle = soaring
      ? 10 + 20 * Math.sin(since * 3.4)
      : hopping || heaving
        ? 8 + 32 * Math.sin(t * 24)
        : sulking
          ? -32
          : -14 + 5 * Math.sin(t * 2.4)
    const wingSize = 0.85 + 1.25 * grow
    const wing = `translate(108 -108) scale(${wingSize}) skewY(${-flapAngle}) scale(${Math.cos((flapAngle * Math.PI) / 220)} 1)`
    tomeRight.current?.setAttribute('transform', wing)
    tomeLeft.current?.setAttribute('transform', `scale(-1 1) ${wing}`)

    const straining = hopping || heaving
    const blink = t % 3.7 > 3.55 ? 0.12 : 1
    eyes.current?.setAttribute('opacity', straining || soaring ? '0' : '1')
    eyes.current?.setAttribute('transform', `translate(0 -125) scale(1 ${blink}) translate(0 125)`)
    strain.current?.setAttribute('opacity', straining ? '1' : '0')
    joy.current?.setAttribute('opacity', soaring ? '1' : '0')
    mouth.current?.setAttribute(
      'd',
      soaring
        ? 'M-32 -84Q0 -80 32 -84Q24 -46 0 -46Q-24 -46 -32 -84Z'
        : straining
          ? 'M-22 -68Q-11 -78 0 -68Q11 -58 22 -68Q11 -64 0 -74Q-11 -82 -22 -68Z'
          : sulking
            ? 'M-20 -62Q0 -80 20 -62Q0 -72 -20 -62Z'
            : 'M-18 -74Q0 -62 18 -74Q0 -68 -18 -74Z',
    )
    sweat.current?.setAttribute('opacity', straining ? '1' : '0')
    sweat.current?.setAttribute('transform', `translate(0 ${(t * 60) % 18})`)

    const puff = answering ? 1 : span(beat, 1.3, 1.9)
    dust.current?.setAttribute('opacity', puff > 0 && puff < 1 ? String(0.55 * (1 - puff)) : '0')
    Array.from(dust.current?.children ?? []).forEach((el, i) => {
      const side = i < 3 ? -1 : 1
      const k = i % 3
      el.setAttribute('cx', String(TOME_X + side * (125 + puff * (40 + k * 32))))
      el.setAttribute('cy', String(SHELF_Y - 10 - puff * k * 18))
      el.setAttribute('r', String((16 - k * 4) * (0.5 + puff)))
    })

    BIRDS.forEach((b, i) => {
      const bob = [Math.sin(t * 0.9 + i * 2.1) * 26, Math.sin(t * 1.4 + i * 1.3) * 16] as const
      const home = [b.fly[0] + bob[0], b.fly[1] + bob[1]] as const
      let x = home[0]
      let y = home[1]
      let scale = 0.82
      let open = 1
      let speed = 9
      let tilt = Math.cos(t * 0.9 + i * 2.1) * 8

      if (!answering) {
        const out = span(t, 0.35 + i * 0.16, 1.25 + i * 0.16)
        const go = smooth(out)
        x = lerp(b.slot, home[0], go)
        y = lerp(SHELF_Y - b.h / 2, home[1], go) - Math.sin(go * Math.PI) * 60
        scale = lerp(0.6, 0.82, go)
        open = smooth(span(out, 0, 0.4))
        speed = out < 1 ? 17 : 9
        const shown = out > 0
        birds.current[i]?.setAttribute('opacity', shown ? '1' : '0')
        spines.current[i]?.setAttribute('opacity', shown ? '0' : '1')
        const rattle = shown ? 0 : Math.sin(t * 40 + i) * 5 * span(t, 0.1 + i * 0.16, 0.35 + i * 0.16)
        spines.current[i]?.setAttribute('transform', `rotate(${rattle} ${b.slot} ${SHELF_Y})`)
      } else {
        const grab = smooth(span(t, 0.15 + (i % 3) * 0.1, 0.95 + (i % 3) * 0.1))
        const haulX = TOME_X + b.haul[0] + (heaving ? Math.sin(t * 19 + i * 2) * 5 : 0)
        const haulY = SHELF_Y - 100 + b.haul[1] - heave + (heaving ? Math.sin(t * 23 + i) * 6 : 0)
        x = lerp(home[0], haulX, grab)
        y = lerp(home[1], haulY, grab)
        scale = lerp(0.82, 0.74, grab)
        speed = t > 1 ? 17 : 9
        tilt = lerp(tilt, b.haul[0] < 0 ? -12 : 12, grab)
        if (soaring) {
          const loose = back(span(since, 0, 0.75))
          x = lerp(haulX, b.vee[0] + bob[0] * 0.4, loose)
          y = lerp(haulY, b.vee[1] + bob[1], loose)
          scale = lerp(0.74, 0.7, clamp(loose))
          speed = 9
          tilt = lerp(tilt, Math.cos(t * 0.9 + i * 2.1) * 8, clamp(loose))
        }
        spines.current[i]?.setAttribute('opacity', '0')

        const taut = span(t, 0.9 + (i % 3) * 0.1, 1.1 + (i % 3) * 0.1) * (1 - span(since, 0, 0.25))
        const side = b.haul[0] < 0 ? -1 : 1
        const ax = TOME_X + side * 100
        const ay = tomeY - 170 + (i % 3) * 45
        const sag = 10 + 40 * (1 - span(t, 1, 1.2))
        strings.current[i]?.setAttribute('d', `M${x} ${y + 30}Q${(x + ax) / 2} ${(y + 30 + ay) / 2 + sag} ${ax} ${ay}`)
        strings.current[i]?.setAttribute('opacity', String(taut))
      }

      // Integrating the speed changes would need state, so each speed keeps its own phase
      const flap = 6 + 30 * Math.sin(t * speed + i * 1.9)
      birds.current[i]?.setAttribute(
        'transform',
        `translate(${x} ${y - Math.sin(t * speed + i * 1.9 + 1.2) * 7}) rotate(${tilt}) scale(${scale})`,
      )
      const fold = `skewY(${-lerp(68, flap, open)}) scale(${lerp(0.3, Math.cos((flap * Math.PI) / 220), open)} 1)`
      rights.current[i]?.setAttribute('transform', fold)
      lefts.current[i]?.setAttribute('transform', `scale(-1 1) ${fold}`)
    })

    stars.current.forEach((el, i) => {
      const [x, y, s] = STARS[i]!
      const shown = soaring ? back(span(since, i * 0.07, 0.45 + i * 0.07)) : 0
      const twinkle = 1 + 0.2 * Math.sin(t * 2.5 + i * 1.7)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })
  }, answering ? 4 : 2.6)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={shelf}>
        {[420, 1150].map((x) => (
          <path key={x} d={`M${x} 712h30v8q0 22 -30 28z`} fill="#a9683f" />
        ))}
        {BIRDS.map((b, i) => (
          <g key={i} ref={(el) => { spines.current[i] = el }} opacity={answering ? 0 : 1}>
            <rect x={b.slot - 31} y={SHELF_Y - b.h} width={62} height={b.h} rx={10} fill={b.cover} />
            <rect x={b.slot + 13} y={SHELF_Y - b.h + 4} width={14} height={b.h - 8} rx={6} fill={b.shade} />
            <rect x={b.slot - 31} y={SHELF_Y - b.h + 20} width={62} height={10} fill="#fff4df" />
            <rect x={b.slot - 31} y={SHELF_Y - 30} width={62} height={10} fill="#fff4df" />
          </g>
        ))}
        <g transform={`translate(345 ${SHELF_Y})`}>
          <path d="M0 -52C-6 -92 -30 -104 -50 -100C-46 -74 -28 -60 0 -52ZM0 -52C4 -100 26 -122 50 -122C50 -88 32 -64 0 -52Z" fill="#4cc9b0" stroke="#2f9c86" strokeWidth={5} strokeLinejoin="round" />
          <path d="M-32 -52H32L24 0H-24Z" fill="#ffb443" stroke="#ffb443" strokeWidth={6} strokeLinejoin="round" />
          <rect x={-38} y={-58} width={76} height={16} rx={7} fill="#e08f2a" />
        </g>
        <g transform={`translate(1258 ${SHELF_Y})`}>
          <path d="M28 -50C62 -54 62 -14 26 -18" fill="none" stroke="#8fa8ff" strokeWidth={12} strokeLinecap="round" />
          <path d="M-34 -68H34V-14Q34 0 20 0H-20Q-34 0 -34 -14Z" fill="#8fa8ff" />
          <path d="M14 -68H34V-14Q34 0 20 0H14Z" fill="#6c82d6" />
          <rect x={-34} y={-48} width={68} height={12} fill="#fff4df" />
        </g>
        <rect x={290} y={SHELF_Y} width={1020} height={30} rx={12} fill="#c98752" />
        <rect x={290} y={SHELF_Y + 18} width={1020} height={12} rx={6} fill="#a9683f" />
        <path d={`M310 ${SHELF_Y + 8}H560M600 ${SHELF_Y + 8}H640`} stroke="#e8ad75" strokeWidth={5} strokeLinecap="round" />
      </g>

      <g fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round">
        {BIRDS.map((_, i) => (
          <path key={i} ref={(el) => { strings.current[i] = el }} opacity={0} />
        ))}
      </g>

      <g ref={tome} transform={`translate(${TOME_X} ${SHELF_Y})`}>
        <g ref={tomeLeft} transform="translate(-108 -108) scale(-0.85 0.85)">
          <Wing cover="#d13a60" shade="#a82c4c" />
        </g>
        <g ref={tomeRight} transform="translate(108 -108) scale(0.85)">
          <Wing cover="#d13a60" shade="#a82c4c" />
        </g>
        <rect x={-118} y={-206} width={236} height={206} rx={22} fill="#f0587c" stroke="#fff4df" strokeWidth={7} />
        <path d="M-92 -203H-80V-3H-92Q-114 -3 -114 -26V-180Q-114 -203 -92 -203Z" fill="#d13a60" />
        <path d="M-78 -187H100Q108 -187 108 -178V-176H-78Z" fill="#fff4df" />
        <path d="M-78 -176H108M-78 -168H108" stroke="#e8d6b4" strokeWidth={4} />
        <rect x={-64} y={-160} width={164} height={142} rx={14} fill="none" stroke="#ffb443" strokeWidth={6} />
        <path d="M50 -4V40L66 28L82 40V-4Z" fill="#ffb443" />

        <g transform="translate(16 -4)">
          <g ref={eyes}>
            {[-34, 34].map((x) => (
              <g key={x}>
                <ellipse cx={x} cy={-125} rx={22} ry={26} fill="#fff4df" />
                <circle cx={x} cy={-121} r={12} fill="#1d1238" />
                <circle cx={x + 4} cy={-126} r={4.5} fill="#fff4df" />
              </g>
            ))}
          </g>
          <g ref={strain} opacity={0} fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round">
            <path d="M-50 -142L-20 -126L-50 -112M50 -142L20 -126L50 -112" />
          </g>
          <g ref={joy} opacity={0} fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round">
            <path d="M-52 -116Q-34 -144 -16 -116M16 -116Q34 -144 52 -116" />
          </g>
          <ellipse cx={-52} cy={-84} rx={17} ry={10} fill="#d13a60" />
          <ellipse cx={52} cy={-84} rx={17} ry={10} fill="#d13a60" />
          <path ref={mouth} d="M-18 -74Q0 -62 18 -74Q0 -68 -18 -74Z" fill="#1d1238" stroke="#1d1238" strokeWidth={8} strokeLinejoin="round" />
        </g>

        <g ref={sweat} opacity={0} fill="#8fa8ff" stroke="#fff4df" strokeWidth={4}>
          <path d="M-142 -214q-18 26 0 30q18 -4 0 -30zM142 -226q-18 26 0 30q18 -4 0 -30z" />
        </g>
      </g>

      <g ref={dust} opacity={0} fill="#fff4df">
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} />
        ))}
      </g>

      {BIRDS.map((b, i) => (
        <g key={i} ref={(el) => { birds.current[i] = el }} opacity={answering ? 1 : 0} transform={`translate(${b.fly[0]} ${b.fly[1]}) scale(0.82)`}>
          <path d="M-7 36Q-12 66 -30 82L-12 78L-8 94Q10 68 8 36Z" fill="#ffb443" stroke="#e08f2a" strokeWidth={3} strokeLinejoin="round" />
          <g ref={(el) => { lefts.current[i] = el }} transform="scale(-1 1)">
            <Wing cover={b.cover} shade={b.shade} />
          </g>
          <g ref={(el) => { rights.current[i] = el }}>
            <Wing cover={b.cover} shade={b.shade} />
          </g>
          <rect x={-14} y={-42} width={28} height={94} rx={14} fill={b.cover} stroke={b.shade} strokeWidth={5} />
          {[-15, 15].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-42} r={16} fill="#fff4df" stroke={b.shade} strokeWidth={4} />
              <circle cx={x * 0.85} cy={-41} r={7.5} fill="#1d1238" />
              <circle cx={x * 0.85 + 2.5} cy={-44} r={2.8} fill="#fff4df" />
            </g>
          ))}
          <path d="M-12 -24Q0 -29 12 -24L0 -5Z" fill="#ffb443" stroke="#e08f2a" strokeWidth={4} strokeLinejoin="round" />
        </g>
      ))}

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
