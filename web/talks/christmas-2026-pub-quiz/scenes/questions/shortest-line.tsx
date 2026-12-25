import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 1.6, 0.035, 250, 900)
    ;[0.3, 0.42, 0.72, 0.84, 1.14, 1.26].forEach((at, i) => pluck(v, i % 2 ? -4 : -5, at, 0.1))
    ;[1.6, 1.95].forEach((at) => [5, 8].forEach((d) => musicBox(v, d, at, 0.05)))
  },
  answer: (v) => {
    air(v, 0.25, 1.1, 0.045, 1600, 300)
    ;[0, 2, 3, 5, 7].forEach((d, i) => pluck(v, d, 0.3 + i * 0.22, 0.08))
    ;[5, 8].forEach((d) => musicBox(v, d, 1.45, 0.08))
    air(v, 1.75, 0.55, 0.05, 400, 2600)
    bell(v, 10, revealAt, 0.13)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.08))
    pad(v, [-5, 0, 3], revealAt, 0.028, 2.2)
    ;[10, 8].forEach((d, i) => bell(v, d, revealAt + 0.55 + i * 0.3, 0.07))
  },
}

const RAIL = 705
const WIDE = [300, 1210] as const
const TIGHT = [505, 1095] as const
const FROM = 735
const TO = 865

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const BURSTS = [
  [185, 500, 1.1], [1365, 475, 0.9], [262, 432, 0.6], [1425, 665, 0.7], [180, 645, 0.85], [1420, 570, 0.55],
] as const

const STAR = 'M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z'

function Portal() {
  return (
    <>
      <path d="M0 12V-262H112C178 -258 212 -196 212 -118V12Z" fill="#493379" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
      <path d="M150 -238C194 -210 208 -170 208 -118V9H150Z" fill="#35245f" />
      <g fill="#6a519f">
        {[[62, -206, 54], [132, -206, 46], [44, -162, 36], [96, -162, 62], [66, -118, 54], [136, -118, 46], [44, -74, 40], [100, -74, 60], [68, -30, 56], [140, -30, 44]].map(([x, y, w]) => (
          <rect key={`${x}${y}`} x={x} y={y} width={w} height={28} rx={9} />
        ))}
      </g>
      <g fill="none" stroke="#ffb443" strokeWidth={24}>
        <path d="M0 -228C24 -228 40 -178 40 -112S40 -20 40 8" />
      </g>
      <path d="M10 -218L34 -208M26 -176L52 -182M29 -126H55M29 -76H55M29 -28H55" stroke="#d98a24" strokeWidth={5} />
      <path d="M-10 -262Q-12 -290 22 -288Q48 -312 86 -292Q124 -302 140 -280Q190 -264 196 -232Q180 -218 168 -240Q154 -258 134 -252Q122 -230 104 -250Q70 -262 52 -250Q38 -232 24 -252Q-8 -244 -10 -262Z" fill="#fff4df" />
    </>
  )
}

export default function ShortestLineScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const clip = useId()
  const opening = useRef<SVGRectElement>(null)
  const rail = useRef<SVGLineElement>(null)
  const sleepers = useRef<SVGLineElement>(null)
  const ground = useRef<SVGLineElement>(null)
  const portals = useRef<(SVGGElement | null)[]>([])
  const holes = useRef<(SVGPathElement | null)[]>([])
  const train = useRef<SVGGElement>(null)
  const body = useRef<SVGGElement>(null)
  const wheels = useRef<(SVGGElement | null)[]>([])
  const doors = useRef<(SVGGElement | null)[]>([])
  const asleep = useRef<SVGGElement>(null)
  const awake = useRef<SVGGElement>(null)
  const cap = useRef<SVGGElement>(null)
  const paper = useRef<SVGGElement>(null)
  const tongue = useRef<SVGGElement>(null)
  const zs = useRef<(SVGPathElement | null)[]>([])
  const alarm = useRef<SVGGElement>(null)
  const speed = useRef<SVGGElement>(null)
  const bursts = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const squeeze = answering ? span(t, 0.25, 1.35) : 0
    const closed = squeeze < 1 ? smooth(squeeze) : 1
    const bump = answering && t > 1.35 ? Math.sin((t - 1.35) * 22) * 14 * Math.exp(-(t - 1.35) * 7) : 0
    const left = mix(WIDE[0], TIGHT[0], closed) - bump
    const right = mix(WIDE[1], TIGHT[1], closed) + bump
    const arrive = answering ? 1 : back(span(t, 0, 0.9))
    const away = (1 - arrive) * 750

    portals.current[0]?.setAttribute('transform', `translate(${left - away} ${RAIL}) scale(-1 1)`)
    portals.current[1]?.setAttribute('transform', `translate(${right + away} ${RAIL})`)
    holes.current[0]?.setAttribute('transform', `translate(${left - away} ${RAIL}) scale(-1 1)`)
    holes.current[1]?.setAttribute('transform', `translate(${right + away} ${RAIL})`)
    opening.current?.setAttribute('x', String(left - away))
    opening.current?.setAttribute('width', String(right - left + away * 2))
    const ends = [mix(-500, left - 200, closed), mix(2100, right + 200, closed)]
    ;[rail, sleepers, ground].forEach((line) => {
      line.current?.setAttribute('x1', String(ends[0]))
      line.current?.setAttribute('x2', String(ends[1]))
    })

    let x: number
    let lean = 0
    let squash = 0
    let rush = 0
    let open = 0
    if (!answering) {
      const a = ((t + 1.2) * Math.PI * 2) / 9
      x = 755 - 570 * Math.cos(a)
      lean = -Math.sin(a) * 1.2
    } else if (since < 0) {
      const windUp = smooth(span(t, 1.45, 1.75))
      const dash = span(t, 1.82, revealAt) ** 2.2
      x = t < 1.45 ? mix(755, FROM, closed) : mix(mix(FROM, FROM - 26, windUp), TO, dash)
      squash = 0.07 * windUp * (1 - span(t, 1.82, 2))
      lean = -3 * windUp * (1 - dash) + 4 * dash
      rush = span(t, 1.8, 2) * (1 - span(t, 2.2, revealAt))
    } else {
      const loop = Math.max(0, since - 2.4) % 5
      const out = smooth(span(loop, 0, 0.7)) - smooth(span(loop, 2.5, 3.2))
      x = TO - (TO - FROM) * out
      const jolts = [since, since > 2.4 ? loop - 0.7 : -1, since > 2.4 ? loop - 3.2 : -1]
      jolts.forEach((age, i) => {
        if (age < 0 || age > 1.2) return
        const force = (i ? 0.3 : 1) * Math.exp(-age * 5)
        squash += Math.sin(age * 20) * 0.1 * force
        lean += Math.sin(age * 16) * 5 * force * (i === 1 ? -1 : 1)
      })
      open = smooth(span(since, 0.35, 0.7)) * (1 - smooth(span(since, 1.8, 2.2)))
    }

    const hop = since > 0 && since < 0.45 ? Math.sin((since / 0.45) * Math.PI) * 26 : 0
    train.current?.setAttribute('transform', `translate(${x} ${RAIL - 6 - hop + Math.sin(t * 13) * 1.2})`)
    body.current?.setAttribute('transform', `skewX(${-lean}) scale(${1 + squash} ${1 - squash})`)
    wheels.current.forEach((el, i) => {
      const at = [-165, -95, 95, 165][i]!
      el?.setAttribute('transform', `translate(${at} -24) rotate(${(x / 24) * 57.3 + (rush > 0 ? t * 900 : 0)})`)
    })
    doors.current.forEach((el, i) => el?.setAttribute('transform', `translate(${(i ? 1 : -1) * open * 30} 0)`))

    const woke = since >= 0
    const startle = woke ? back(span(since, 0, 0.3)) : 0
    asleep.current?.setAttribute('opacity', woke ? '0' : '1')
    asleep.current?.setAttribute('transform', `rotate(${8 + Math.sin(t * 1.8) * 3} 0 20)`)
    awake.current?.setAttribute('opacity', woke ? '1' : '0')
    awake.current?.setAttribute('transform', `scale(${0.85 + 0.15 * startle})`)
    const fly = woke ? Math.exp(-since * 1.4) * Math.sin(span(since, 0, 0.55) * Math.PI) : 0
    cap.current?.setAttribute('transform', `translate(0 ${-fly * 60}) rotate(${woke ? -fly * 30 : 8 + Math.sin(t * 1.8) * 3} 0 -20)`)
    const drop = woke ? back(span(since, 0.05, 0.45)) : 0
    paper.current?.setAttribute('transform', `translate(0 ${drop * 26 + Math.sin(t * 1.3) * 2}) rotate(${-drop * 7})`)
    tongue.current?.setAttribute('transform', `scale(1 ${woke ? 1 + 0.2 * Math.sin(t * 9) : 0})`)

    zs.current.forEach((el, i) => {
      const p = (t * 0.45 + i / 3) % 1
      const zx = x - 150 + p * 70 + Math.sin(p * 7) * 8
      const shown = !woke && zx > left + 20 && zx < right - 40
      el?.setAttribute('transform', `translate(${zx} ${RAIL - 215 - p * 75}) scale(${0.5 + p * 0.8})`)
      el?.setAttribute('opacity', String(shown ? Math.sin(p * Math.PI) : 0))
    })

    alarm.current?.setAttribute('transform', `translate(${x - 152} ${RAIL - 222 - hop}) scale(${startle * (1 + 0.08 * Math.sin(t * 8))})`)
    alarm.current?.setAttribute('opacity', String(woke ? 1 - span(since, 1.4, 1.8) : 0))
    speed.current?.setAttribute('transform', `translate(${x - 242} ${RAIL})`)
    speed.current?.setAttribute('opacity', String(rush))

    bursts.current.forEach((el, i) => {
      const [bx, by, s] = BURSTS[i]!
      const shown = answering ? back(span(since, i * 0.07, 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.18 * Math.sin(t * 2.5 + i * 1.7)
      el?.setAttribute('transform', `translate(${bx} ${by}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 14})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id={clip}>
        <rect ref={opening} y={300} height={500} />
      </clipPath>

      <line ref={ground} y1={RAIL + 24} y2={RAIL + 24} stroke="#35245f" strokeWidth={26} strokeLinecap="round" />
      <line ref={sleepers} y1={RAIL + 10} y2={RAIL + 10} stroke="#6a519f" strokeWidth={16} strokeDasharray="20 30" />
      <line ref={rail} y1={RAIL} y2={RAIL} stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />

      {[0, 1].map((i) => (
        <path key={i} ref={(el) => { holes.current[i] = el }} d="M8 4V-228C-24 -228 -44 -178 -44 -112V4Z" fill="#120a26" stroke="#ffb443" strokeWidth={14} strokeLinejoin="round" />
      ))}

      <g clipPath={`url(#${clip})`}>
        <g ref={train}>
          <g ref={body}>
            <rect x={-205} y={-44} width={410} height={28} rx={12} fill="#1d1238" stroke="#8d78bd" strokeWidth={4} />
            <path d="M-230 -52V-162Q-230 -212 -174 -212H174Q230 -212 230 -162V-52Q230 -34 212 -34H-212Q-230 -34 -230 -52Z" fill="#fff4df" />
            <path d="M-222 -180Q-210 -212 -174 -212H174Q210 -212 222 -180Z" fill="#e8d6b4" />
            <path d="M-230 -68H230V-52Q230 -34 212 -34H-212Q-230 -34 -230 -52Z" fill="#f0587c" />
            <path d="M-190 -198H190" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
            <circle cx={-212} cy={-51} r={9} fill="#ffb443" />
            <circle cx={212} cy={-51} r={9} fill="#ffb443" />

            <g transform="translate(-152 -124)">
              <rect x={-60} y={-50} width={120} height={100} rx={22} fill="#ffd58a" stroke="#d13a60" strokeWidth={7} />
              <path d="M-42 50Q-40 18 0 18Q40 18 42 50Z" fill="#6a519f" />
              <circle cy={4} r={31} fill="#c98a62" />
              <g ref={asleep} fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round">
                <path d="M-18 4Q-11 11 -4 4M6 4Q13 11 20 4" />
                <circle cx={2} cy={21} r={4} />
              </g>
              <g ref={awake} opacity={0}>
                <circle cx={-12} cy={2} r={11} fill="#fff4df" />
                <circle cx={13} cy={2} r={11} fill="#fff4df" />
                <circle cx={-12} cy={2} r={4.5} fill="#1d1238" />
                <circle cx={13} cy={2} r={4.5} fill="#1d1238" />
                <ellipse cy={23} rx={8} ry={9} fill="#1d1238" />
              </g>
              <g ref={cap}>
                <path d="M-33 -10Q-28 -46 6 -44Q40 -42 52 -4Q34 -22 31 -10Q0 -26 -33 -10Z" fill="#d13a60" />
                <path d="M-33 -11Q0 -27 31 -11" fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" />
                <circle cx={52} cy={-2} r={11} fill="#fff4df" />
              </g>
            </g>

            <g transform="translate(-42 -110)">
              <rect x={-37} y={-66} width={74} height={140} rx={14} fill="#ffd58a" />
              {[0, 1].map((i) => (
                <g key={i} ref={(el) => { doors.current[i] = el }}>
                  <rect x={i ? 0 : -37} y={-66} width={37} height={140} rx={8} fill="#f0587c" stroke="#d13a60" strokeWidth={5} />
                  <rect x={i ? 8 : -29} y={-52} width={21} height={58} rx={9} fill="#ffd58a" />
                </g>
              ))}
            </g>

            <g transform="translate(70 -124)">
              <rect x={-62} y={-50} width={124} height={100} rx={22} fill="#ffd58a" stroke="#d13a60" strokeWidth={7} />
              <circle cy={-6} r={30} fill="#f1c7a0" />
              <path d="M-31 -10Q-30 -42 2 -40Q34 -40 31 -8Q18 -28 -4 -24Q-18 -16 -31 -10Z" fill="#7a4a2e" />
              <g fill="none" stroke="#1d1238" strokeWidth={4}>
                <circle cx={-11} cy={-6} r={9} />
                <circle cx={13} cy={-6} r={9} />
                <path d="M-2 -6H4" />
              </g>
              <circle cx={-11} cy={-6} r={3} fill="#1d1238" />
              <circle cx={13} cy={-6} r={3} fill="#1d1238" />
              <g ref={paper}>
                <path d="M-50 4L0 12L50 4V48L0 54L-50 48Z" fill="#fff4df" stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" />
                <path d="M0 12V54M-40 18L-10 23M-40 29L-10 34M-40 39L-10 44M10 23L40 18M10 34L40 29M10 44L40 39" stroke="#6a519f" strokeWidth={4} strokeLinecap="round" />
                <circle cx={-50} cy={30} r={8} fill="#f1c7a0" />
                <circle cx={50} cy={30} r={8} fill="#f1c7a0" />
              </g>
            </g>

            <g transform="translate(178 -124)">
              <rect x={-36} y={-50} width={72} height={100} rx={22} fill="#ffd58a" stroke="#d13a60" strokeWidth={7} />
              <path d="M-24 50Q-22 20 0 20Q22 20 24 50Z" fill="#b97b45" />
              <circle cy={4} r={25} fill="#d99a5b" />
              <path d="M-20 -16Q-38 -14 -32 18Q-22 24 -16 2ZM20 -16Q38 -14 32 18Q22 24 16 2Z" fill="#8a5530" />
              <ellipse cy={16} rx={15} ry={11} fill="#fff4df" />
              <g ref={tongue} transform="translate(0 22)">
                <path d="M-7 0V8Q0 18 7 8V0Z" transform="translate(0 2)" fill="#f0587c" />
              </g>
              <ellipse cy={11} rx={7} ry={5} fill="#1d1238" />
              <circle cx={-9} cy={-2} r={4} fill="#1d1238" />
              <circle cx={9} cy={-2} r={4} fill="#1d1238" />
            </g>
          </g>

          {[0, 1, 2, 3].map((i) => (
            <g key={i} ref={(el) => { wheels.current[i] = el }}>
              <circle r={22} fill="#1d1238" stroke="#fff4df" strokeWidth={6} />
              <path d="M-13 0H13M0 -13V13" stroke="#8d78bd" strokeWidth={6} strokeLinecap="round" />
              <circle r={6} fill="#ffb443" />
            </g>
          ))}
        </g>
      </g>

      {[0, 1].map((i) => (
        <g key={i} ref={(el) => { portals.current[i] = el }}>
          <Portal />
        </g>
      ))}

      <g ref={speed} opacity={0} stroke="#fff4df" strokeWidth={10} strokeLinecap="round">
        <path d="M-70 -160H0M-100 -108H-10M-55 -56H0" />
      </g>

      <g fill="none" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        {[0, 1, 2].map((i) => (
          <path key={i} ref={(el) => { zs.current[i] = el }} d="M-12 -14H12L-12 14H12" opacity={0} />
        ))}
      </g>

      <g ref={alarm} opacity={0} stroke="#ffb443" strokeWidth={12} strokeLinecap="round">
        <path d="M-58 -2L-86 -14M-34 -34L-50 -62M0 -44V-76M34 -34L50 -62M58 -2L86 -14" />
      </g>

      {BURSTS.map((_, i) => (
        <g key={i} ref={(el) => { bursts.current[i] = el }} transform="scale(0)">
          <path d={STAR} fill={i % 2 ? '#ffb443' : '#fff4df'} />
        </g>
      ))}
    </svg>
  )
}
