import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.7, 0.035, 500, 1600)
    ;[10, 12, 8].forEach((d, i) => musicBox(v, d, 0.6 + i * 0.22, 0.06))
    ;[3, 5].forEach((d, i) => pluck(v, d, 1.4 + i * 0.16, 0.09))
    pluck(v, -2, 2.0, 0.1)
  },
  answer: (v) => {
    air(v, 0.3, 1.7, 0.035, 250, 1400)
    ;[-5, -3, -2, 0, 2, 3].forEach((d, i) => pluck(v, d, 0.4 + i * 0.19, 0.06 + i * 0.008))
    pluck(v, 10, 1.6, 0.13)
    air(v, 1.75, 0.55, 0.045, 600, 2600)
    ;[0, 3, 5, 7, 10].forEach((d, i) => bell(v, d, revealAt + i * 0.025, 0.09))
    pad(v, [-5, 0, 3], revealAt, 0.028, 2)
    jingle(v, revealAt + 0.05, 5, 0.12, 0.03)
    ;[12, 8].forEach((d, i) => musicBox(v, d, revealAt + 0.95 + i * 0.14, 0.09))
  },
}

const PX = 560
const PY = 612
const SUN_X = 1170
const SUN_Y = 576

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const aim = (x: number, y: number) => ({
  x,
  y,
  face: x > PX ? 1 : -1,
  angle: (Math.atan2(y - PY, Math.abs(x - PX)) * 180) / Math.PI,
})

const TARGETS = [aim(1040, 438), aim(135, 448), aim(1345, 535), aim(125, 615)]
const PERIOD = 2.8

const SPARKLE = 'M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z'

const DOTS = [
  [70, 540, 4], [235, 690, 3], [300, 520, 5], [350, 435, 3], [700, 430, 4], [855, 505, 3],
  [930, 625, 5], [1180, 455, 3], [1240, 640, 4], [1400, 430, 5], [1500, 520, 3], [765, 660, 3],
  [215, 75, 3], [1420, 90, 4], [1530, 300, 3], [60, 260, 4],
] as const

export default function ClosestStarScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const rig = useRef<SVGGElement>(null)
  const tube = useRef<SVGGElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const lids = useRef<SVGGElement>(null)
  const mouth = useRef<SVGPathElement>(null)
  const shades = useRef<SVGGElement>(null)
  const sight = useRef<SVGLineElement>(null)
  const reticle = useRef<SVGGElement>(null)
  const puzzled = useRef<SVGGElement>(null)
  const alert = useRef<SVGGElement>(null)
  const sky = useRef<SVGGElement>(null)
  const glow = useRef<SVGGElement>(null)
  const sun = useRef<SVGGElement>(null)
  const rays = useRef<SVGGElement>(null)
  const grin = useRef<SVGGElement>(null)
  const sleepy = useRef<SVGGElement>(null)
  const wink = useRef<SVGPathElement>(null)
  const eye = useRef<SVGGElement>(null)
  const rim = useRef<SVGPathElement>(null)
  const dots = useRef<(SVGCircleElement | null)[]>([])
  const marks = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const enter = answering ? 1 : back(span(t, 0, 0.8))
    const index = answering ? 1 : Math.floor(t / PERIOD) % TARGETS.length
    const local = answering ? 2 : t % PERIOD
    const target = TARGETS[index]!
    const first = !answering && t < PERIOD
    const prev = first ? { face: 1, angle: -70 } : TARGETS[(index + TARGETS.length - 1) % TARGETS.length]!
    const move = smooth(span(local, 0, first ? 0.9 : 0.7))
    const shake = !answering && local > 1.9 ? Math.sin((local - 1.9) * 16) * 4 * (1 - span(local, 2.2, 2.7)) : 0

    const since = answering ? t - revealAt : -1
    const turn = answering ? smooth(span(t, 1.75, 2.15)) : 0
    const recoil = since > 0 ? Math.exp(-since * 3.2) * Math.sin(since * 13) : 0
    const startle = answering ? Math.sin(span(t, 1.55, 1.8) * Math.PI) : 0

    const face = answering ? mix(target.face, 1, turn) : mix(prev.face, target.face, move)
    const angle = answering
      ? mix(target.angle, -3 + Math.sin(t * 1.4) * 1.2, turn) - recoil * 12
      : mix(prev.angle, target.angle, move) + shake

    rig.current?.setAttribute('transform', `translate(${PX - Math.max(0, recoil) * 28} ${730}) scale(${enter}) translate(0 ${-118 - startle * 24})`)
    tube.current?.setAttribute('transform', `scale(${Math.abs(face) < 0.06 ? 0.06 : face} 1) rotate(${angle})`)

    const stunned = since > 0 && since < 0.75
    const blink = !stunned && t % 3.7 > 3.55
    lids.current?.setAttribute('transform', `scale(1 ${blink ? 0.12 : stunned || startle > 0.2 ? 1.25 : 1})`)
    pupils.current?.setAttribute('transform', `translate(${stunned ? 0 : 7} ${stunned ? 0 : Math.sin(t * 2.3) * 2}) scale(${stunned ? 0.6 : 1})`)
    mouth.current?.setAttribute(
      'd',
      since > 0.9
        ? 'M64 33Q88 62 112 33Z'
        : stunned || startle > 0.2
          ? 'M76 36a12 14 0 1 0 24 0a12 14 0 1 0 -24 0Z'
          : !answering && local > 1.9
            ? 'M70 40Q88 28 106 40'
            : 'M70 34Q88 44 106 34',
    )

    const drop = answering ? span(t, revealAt + 0.55, revealAt + 1) : 0
    const bounce = since > 1 ? Math.abs(Math.sin((since - 1) * 12)) * 16 * Math.exp(-(since - 1) * 5) : 0
    shades.current?.setAttribute('transform', `translate(0 ${-190 * (1 - drop * drop) - bounce}) rotate(${(1 - drop) * -25} 86 -14)`)
    shades.current?.setAttribute('opacity', drop > 0 ? '1' : '0')

    const radians = (angle * Math.PI) / 180
    const lock = answering ? 1 - span(t, 1.6, 1.75) : span(local, first ? 0.9 : 0.7, first ? 1.2 : 1) * (1 - span(local, 2.55, PERIOD))
    const reach = Math.hypot(target.x - PX, target.y - PY)
    const stop = Math.max(266, reach - 56)
    sight.current?.setAttribute('x1', String(PX + face * Math.cos(radians) * 266))
    sight.current?.setAttribute('y1', String(PY + Math.sin(radians) * 266))
    sight.current?.setAttribute('x2', String(PX + target.face * Math.cos((target.angle * Math.PI) / 180) * stop))
    sight.current?.setAttribute('y2', String(PY + Math.sin((target.angle * Math.PI) / 180) * stop))
    sight.current?.setAttribute('stroke-dashoffset', String(-t * 40))
    sight.current?.setAttribute('opacity', String(lock * 0.8))
    reticle.current?.setAttribute('transform', `translate(${target.x} ${target.y}) scale(${1.9 - 0.9 * back(lock)}) rotate(${(1 - lock) * 90})`)
    reticle.current?.setAttribute('opacity', String(lock))

    const wonder = !answering && local > 1.8 ? back(span(local, 1.8, 2.2)) * (1 - span(local, 2.5, PERIOD)) : 0
    puzzled.current?.setAttribute('transform', `translate(${PX - target.face * 20} 468) scale(${wonder}) rotate(${Math.sin(t * 5) * 8})`)
    const gasp = answering ? back(span(t, 1.55, 1.8)) * (1 - span(t, 2.15, 2.35)) : 0
    alert.current?.setAttribute('transform', `translate(${PX + 20} 462) scale(${gasp})`)

    const day = answering ? smooth(span(t, 0.3, revealAt)) : 0
    sky.current?.setAttribute('opacity', String(1 - day * 0.8))
    dots.current.forEach((el, i) => el?.setAttribute('opacity', String(0.45 + 0.4 * Math.sin(t * 1.8 + i * 2.1))))
    marks.current.forEach((el, i) => {
      const hunted = !answering && i === index ? lock : 0
      el?.setAttribute(
        'transform',
        `translate(${TARGETS[i]!.x} ${TARGETS[i]!.y}) scale(${enter * (0.8 + 0.12 * Math.sin(t * 3 + i * 1.6) + hunted * 0.25)}) rotate(${Math.sin(t + i) * 10})`,
      )
    })

    const peek = answering ? smooth(span(t, 0.35, 1.7)) : 0
    const leap = answering ? back(span(t, 2.0, revealAt + 0.12)) : 0
    const bob = since > 0.4 ? Math.sin((since - 0.4) * 1.6) * 7 : 0
    const sunY = mix(mix(940, 800, peek), SUN_Y, leap) + bob
    const squash = since > 0 ? Math.sin(since * 15) * 0.09 * Math.exp(-since * 4) : 0
    sun.current?.setAttribute('transform', `translate(${SUN_X} ${sunY}) scale(${1 + squash} ${1 - squash})`)
    sun.current?.setAttribute('opacity', peek > 0 ? '1' : '0')
    glow.current?.setAttribute('transform', `translate(${SUN_X} ${sunY}) scale(${0.6 + 0.4 * day + 0.015 * Math.sin(t * 2)})`)
    glow.current?.setAttribute('opacity', String(day))
    const burst = since > -0.1 ? back(span(since, -0.1, 0.45)) : 0
    rays.current?.setAttribute('transform', `rotate(${t * 9}) scale(${0.6 + 0.4 * burst + 0.025 * Math.sin(t * 3)})`)
    rays.current?.setAttribute('opacity', String(clamp(burst)))
    rim.current?.setAttribute('opacity', String(day))

    const awake = since > -0.15
    sleepy.current?.setAttribute('opacity', awake ? '0' : '1')
    grin.current?.setAttribute('opacity', awake ? '1' : '0')
    const winking = since > 1.5 && (since - 1.5) % 3.4 < 0.45
    wink.current?.setAttribute('opacity', winking ? '1' : '0')
    eye.current?.setAttribute('opacity', winking ? '0' : '1')
  }, answering ? 4.5 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={sky}>
        {DOTS.map(([x, y, r], i) => (
          <circle key={i} ref={(el) => { dots.current[i] = el }} cx={x} cy={y} r={r} fill="#fff4df" />
        ))}
        {TARGETS.map((s, i) => (
          <g key={i} ref={(el) => { marks.current[i] = el }} transform={`translate(${s.x} ${s.y})`}>
            <path d={SPARKLE} fill={i % 2 ? '#8fa8ff' : '#fff4df'} />
          </g>
        ))}
      </g>

      <g ref={glow} opacity={0} fill="#ffb443">
        <circle r={330} opacity={0.07} />
        <circle r={262} opacity={0.1} />
        <circle r={212} opacity={0.14} />
      </g>

      <g ref={sun} opacity={0}>
        <g ref={rays} opacity={0}>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={i % 2 ? 'M-13 -184L0 -214L13 -184Z' : 'M-19 -184L0 -236L19 -184Z'} fill="#ffb443" stroke="#ffb443" strokeWidth={14} strokeLinejoin="round" transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <circle r={166} fill="#ffb443" stroke="#fff4df" strokeWidth={8} />
        <path d="M70 -144A160 160 0 0 1 -112 115Q40 150 95 30Q130 -60 70 -144Z" fill="#f59a2f" />
        <path d="M-130 -60A142 142 0 0 1 -50 -132" fill="none" stroke="#fff4df" strokeWidth={15} strokeLinecap="round" />
        <ellipse cx={-92} cy={12} rx={27} ry={17} fill="#f0587c" />
        <ellipse cx={92} cy={12} rx={27} ry={17} fill="#f0587c" />
        <g ref={sleepy} fill="none" stroke="#1d1238" strokeWidth={11} strokeLinecap="round">
          <path d="M-72 -34Q-48 -18 -24 -34M24 -34Q48 -18 72 -34M-20 30Q0 40 20 30" />
        </g>
        <g ref={grin} opacity={0}>
          <g fill="#1d1238">
            <ellipse cx={-48} cy={-34} rx={17} ry={24} />
            <circle cx={-43} cy={-43} r={7} fill="#fff4df" />
            <g ref={eye}>
              <ellipse cx={48} cy={-34} rx={17} ry={24} />
              <circle cx={53} cy={-43} r={7} fill="#fff4df" />
            </g>
          </g>
          <path ref={wink} opacity={0} d="M26 -30Q48 -52 70 -30" fill="none" stroke="#1d1238" strokeWidth={11} strokeLinecap="round" />
          <path d="M-60 18Q0 34 60 18Q48 84 0 84Q-48 84 -60 18Z" fill="#1d1238" stroke="#1d1238" strokeWidth={9} strokeLinejoin="round" />
          <path d="M-32 70Q0 46 32 70Q18 82 0 82Q-18 82 -32 70Z" fill="#f0587c" />
        </g>
      </g>

      <path d="M-500 760Q-100 660 260 718Q620 778 980 700Q1330 636 2100 740V1500H-500Z" fill="#35245f" />
      <path ref={rim} opacity={0} d="M-500 760Q-100 660 260 718Q620 778 980 700Q1330 636 2100 740" fill="none" stroke="#ffb443" strokeWidth={7} />
      <path d="M-500 790Q80 700 560 724Q1000 750 1300 780Q1700 800 2100 730V1500H-500Z" fill="#493379" />

      <line ref={sight} stroke="#4cc9b0" strokeWidth={8} strokeLinecap="round" strokeDasharray="2 24" opacity={0} />
      <g ref={reticle} opacity={0} fill="none" stroke="#4cc9b0" strokeWidth={8} strokeLinecap="round">
        <circle r={46} />
        <path d="M0 -62V-34M0 34V62M-62 0H-34M34 0H62" />
      </g>

      <g ref={rig} transform="scale(0)">
        <g strokeLinecap="round" fill="none">
          <path d="M0 0L4 112" stroke="#6c82d6" strokeWidth={22} />
          <path d="M-6 0L-98 114M6 0L98 114" stroke="#8fa8ff" strokeWidth={24} />
          <path d="M-52 58H52" stroke="#6c82d6" strokeWidth={11} />
          <path d="M-100 117h-8M100 117h8M0 116h8" stroke="#fff4df" strokeWidth={17} />
        </g>

        <g ref={tube}>
          <rect x={-232} y={-25} width={66} height={50} rx={12} fill="#35245f" stroke="#fff4df" strokeWidth={7} />
          <rect x={-180} y={-42} width={142} height={84} rx={16} fill="#2f9c86" />
          <rect x={-168} y={-32} width={112} height={12} rx={6} fill="#4cc9b0" />
          <path d="M-60 -52V-82M40 -52V-82" stroke="#ffb443" strokeWidth={12} />
          <rect x={-100} y={-104} width={176} height={32} rx={14} fill="#f0587c" />
          <rect x={60} y={-108} width={26} height={40} rx={9} fill="#ffb443" />
          <rect x={-52} y={-58} width={224} height={116} rx={18} fill="#4cc9b0" />
          <path d="M-52 24H172V40Q172 58 154 58H-34Q-52 58 -52 40Z" fill="#2f9c86" />
          <rect x={-34} y={-46} width={188} height={11} rx={5} fill="#fff4df" opacity={0.6} />
          <rect x={-62} y={-61} width={28} height={122} rx={10} fill="#ffb443" />
          <rect x={158} y={-72} width={88} height={144} rx={18} fill="#f0587c" />
          <path d="M158 28H246V54Q246 72 228 72H176Q158 72 158 54Z" fill="#d13a60" />
          <ellipse cx={246} cy={0} rx={22} ry={70} fill="#8fa8ff" stroke="#fff4df" strokeWidth={8} />
          <path d="M238 -40Q232 -20 234 2" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />

          <g transform="translate(62 -10)">
            <g ref={lids}>
              <circle r={27} fill="#fff4df" />
              <circle cx={56} r={27} fill="#fff4df" />
              <g ref={pupils} fill="#1d1238">
                <circle r={12} />
                <circle cx={56} r={12} />
              </g>
            </g>
          </g>
          <path ref={mouth} d="M70 34Q88 44 106 34" fill="#1d1238" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />

          <g ref={shades} opacity={0}>
            <path d="M32 -26L-40 -36" stroke="#f0587c" strokeWidth={11} strokeLinecap="round" />
            <path d="M80 -24Q90 -34 100 -24" fill="none" stroke="#f0587c" strokeWidth={10} />
            {[56, 118].map((x) => (
              <g key={x} transform={`translate(${x} -12)`}>
                <path d="M-30 -24H30Q33 30 0 30Q-33 30 -30 -24Z" fill="#1d1238" stroke="#f0587c" strokeWidth={9} strokeLinejoin="round" />
                <path d="M-17 -10L-4 -14M-18 4L8 -9" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
              </g>
            ))}
          </g>
        </g>
        <circle r={24} fill="#ffb443" />
        <circle r={9} fill="#1d1238" />
      </g>

      <g ref={puzzled} transform="scale(0)">
        <text y={22} textAnchor="middle" fontSize={92} fontWeight={900} fill="#fff4df">?</text>
      </g>
      <g ref={alert} transform="scale(0)">
        <rect x={-10} y={-44} width={20} height={56} rx={10} fill="#f0587c" stroke="#fff4df" strokeWidth={5} />
        <circle cy={36} r={12} fill="#f0587c" stroke="#fff4df" strokeWidth={5} />
      </g>
    </svg>
  )
}
