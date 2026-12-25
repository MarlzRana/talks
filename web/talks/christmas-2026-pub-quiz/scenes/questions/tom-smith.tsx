import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.7, 0.035, 500, 1800)
    ;[-3, -1, -2, 0].forEach((d, i) => pluck(v, d, 0.8 + i * 0.36, 0.09))
  },
  answer: (v) => {
    ;[-3, -2, -1, 0, 1].forEach((d, i) => pluck(v, d, 0.15 + i * 0.2, 0.08 + i * 0.008))
    air(v, 1.15, 0.6, 0.045, 400, 2600)
    bell(v, 10, 1.2, 0.06)
    ;[3, 4, 5, 6, 7, 8].forEach((d, i) => pluck(v, d, 1.6 + i * 0.095, 0.06 + i * 0.006))
    air(v, revealAt, 0.18, 0.05, 2600, 6000)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.083))
    pad(v, [-5, 0, 3], revealAt, 0.025, 2.2)
    jingle(v, revealAt + 0.1, 5, 0.12, 0.03)
    ;[10, 12].forEach((d, i) => musicBox(v, d, 3.25 + i * 0.14, 0.09))
  },
}

const FLOOR = 690
const CRACKER_Y = 600
const GRIP = 282
const BREAK_X = 800 + 192

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const CONFETTI = Array.from({ length: 44 }, (_, i) => {
  const spread = ((i * 37) % 44) / 43 - 0.5
  return {
    vx: spread * 820,
    vy: -260 - ((i * 53) % 17) * 26,
    rest: 686 + ((i * 7) % 5) * 4,
    spin: ((i % 7) - 3) * 110,
    fill: ['#ffb443', '#4cc9b0', '#8fa8ff', '#fff4df', '#f0587c'][i % 5]!,
    round: i % 4 === 0,
  }
})

function Eyes({ open, shut, pupils }: { open: React.Ref<SVGGElement>; shut: React.Ref<SVGGElement>; pupils: React.Ref<SVGGElement> }) {
  return (
    <>
      <g ref={open}>
        <ellipse cx={-32} rx={21} ry={24} fill="#fff4df" />
        <ellipse cx={32} rx={21} ry={24} fill="#fff4df" />
        <g ref={pupils} fill="#1d1238">
          <circle cx={-32} r={11} />
          <circle cx={32} r={11} />
        </g>
      </g>
      <g ref={shut} fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0}>
        <path d="M-48 -14L-22 0L-48 14M48 -14L22 0L48 14" />
      </g>
    </>
  )
}

function Mitten({ fill, shade, flip }: { fill: string; shade: string; flip?: boolean }) {
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <ellipse cx={4} cy={-28} rx={14} ry={20} fill={fill} transform="rotate(30 4 -28)" />
      <rect x={-30} y={-32} width={60} height={64} rx={27} fill={fill} />
      <path d="M-22 16Q0 34 24 14" fill="none" stroke={shade} strokeWidth={8} strokeLinecap="round" />
      <rect x={-44} y={-27} width={22} height={54} rx={10} fill="#fff4df" />
    </g>
  )
}

export default function TomSmithScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const sprout = useRef<SVGGElement>(null)
  const potato = useRef<SVGGElement>(null)
  const armL = useRef<SVGPathElement>(null)
  const armR = useRef<SVGPathElement>(null)
  const mittL = useRef<SVGGElement>(null)
  const mittR = useRef<SVGGElement>(null)
  const big = useRef<SVGGElement>(null)
  const small = useRef<SVGGElement>(null)
  const cloche = useRef<SVGGElement>(null)
  const platter = useRef<SVGGElement>(null)
  const openL = useRef<SVGGElement>(null)
  const shutL = useRef<SVGGElement>(null)
  const pupilL = useRef<SVGGElement>(null)
  const joyL = useRef<SVGPathElement>(null)
  const openR = useRef<SVGGElement>(null)
  const shutR = useRef<SVGGElement>(null)
  const pupilR = useRef<SVGGElement>(null)
  const gritL = useRef<SVGGElement>(null)
  const grinL = useRef<SVGGElement>(null)
  const gritR = useRef<SVGGElement>(null)
  const gaspR = useRef<SVGGElement>(null)
  const sweatL = useRef<SVGGElement>(null)
  const sweatR = useRef<SVGGElement>(null)
  const effort = useRef<SVGGElement>(null)
  const bang = useRef<SVGGElement>(null)
  const crown = useRef<SVGGElement>(null)
  const slip = useRef<SVGGElement>(null)
  const top = useRef<SVGGElement>(null)
  const dizzy = useRef<(SVGPathElement | null)[]>([])
  const confetti = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const show = (el: SVGElement | null, on: boolean | number) => el?.setAttribute('opacity', String(Number(on)))
    const enter = answering ? 1 : back(span(t, 0, 0.9))
    const since = answering ? t - revealAt : -1
    const snapped = since >= 0
    const fly = snapped ? back(span(since, 0, 0.55)) : 0

    const loose = answering ? 0 : span(t, 0.9, 1.5)
    const sway = Math.sin((t - 0.9) * 2.1) + 0.22 * Math.sin((t - 0.9) * 6.3)
    const strain = answering ? span(t, 0.1, 1.1) : 0
    const tremble = answering && !snapped ? Math.sin(t * 46) * 4 * strain : 0
    const dx = answering ? Math.sin(t * 9) * 16 * strain * (1 - span(t, 1.3, 2)) + tremble : 30 * sway * loose
    const stretch = answering ? (snapped ? mix(1.14, 1, smooth(span(since, 0, 0.2))) : 1 + 0.14 * smooth(span(t, 1.45, revealAt))) : 1

    const hop = snapped ? Math.abs(Math.sin(since * 3.4)) * 22 * span(since, 1.2, 1.5) : 0
    const leanL = snapped ? mix(-15, -3 + Math.sin(since * 3.4) * 3, fly) : -(8 - (answering ? 0 : 5 * sway * loose) + 7 * strain)
    const leanR = snapped ? mix(15, 19 + Math.sin(since * 1.8) * 2, fly) : 8 + (answering ? 0 : 5 * sway * loose) + 7 * strain
    const xL = 305 + dx * 1.2 - (1 - enter) * 800 - 30 * fly
    const xR = 1290 + dx * 1.2 + (1 - enter) * 800 + 15 * fly
    const yL = FLOOR - hop

    sprout.current?.setAttribute('transform', `translate(${xL} ${yL}) rotate(${leanL})`)
    potato.current?.setAttribute('transform', `translate(${xR} ${FLOOR}) rotate(${leanR})`)

    const handL = {
      x: mix(800 + dx - GRIP * stretch - (1 - enter) * 800, 445, fly),
      y: mix(CRACKER_Y, 624 - hop, fly),
    }
    const handR = {
      x: mix(800 + dx + GRIP * stretch + (1 - enter) * 800, 1158, fly),
      y: mix(CRACKER_Y, 632, fly),
    }
    const arm = (el: SVGPathElement | null, x: number, y: number, lean: number, side: 1 | -1, hand: { x: number; y: number }) => {
      const a = (lean * Math.PI) / 180
      const sx = x + Math.cos(a) * 70 * side + Math.sin(a) * 92
      const sy = y + Math.sin(a) * 70 * side - Math.cos(a) * 92
      el?.setAttribute('d', `M${sx} ${sy}Q${(sx + hand.x) / 2} ${(sy + hand.y) / 2 + 24} ${hand.x - side * 30} ${hand.y}`)
    }
    arm(armL.current, xL, yL, leanL, 1, handL)
    arm(armR.current, xR, FLOOR, leanR, -1, handR)

    const tiltBig = -11 * fly + (snapped ? Math.sin(since * 3.4) * 2 * span(since, 0.6, 1) : 0)
    const tiltSmall = 24 * fly
    mittL.current?.setAttribute('transform', `translate(${handL.x} ${handL.y}) rotate(${tiltBig}) scale(0.82)`)
    mittR.current?.setAttribute('transform', `translate(${handR.x} ${handR.y}) rotate(${tiltSmall}) scale(0.82)`)
    big.current?.setAttribute('transform', `translate(${handL.x} ${handL.y}) rotate(${tiltBig}) scale(${stretch} 1) translate(${GRIP} 0)`)
    small.current?.setAttribute('transform', `translate(${handR.x} ${handR.y}) rotate(${tiltSmall}) scale(${stretch} 1) translate(${-GRIP} 0)`)
    const uncovered = answering && t > 1.15
    show(big.current, uncovered)
    show(small.current, uncovered)
    show(mittL.current, uncovered)
    show(mittR.current, uncovered)

    const lift = answering ? span(t, 1.15, 1.75) : 0
    const squat = answering ? Math.sin(span(t, 0.95, 1.2) * Math.PI) : 0
    const rattle = answering ? Math.sin(t * 34) * 1.6 * strain * (1 - lift) : Math.sin(t * 17) * 1.3 * loose * Math.max(0, Math.abs(sway) - 0.7) * 3
    const drop = answering ? 0 : (1 - back(span(t, 0.15, 0.95))) * -900
    cloche.current?.setAttribute(
      'transform',
      `translate(${800 + dx - lift * lift * 260} ${668 + drop - lift * lift * 1150}) rotate(${rattle - lift * 32}) scale(${1 + squat * 0.05} ${1 - squat * 0.08})`,
    )
    show(cloche.current, lift < 1)
    platter.current?.setAttribute('transform', `translate(${800 + (answering ? 0 : dx)} 676) scale(${enter * (1 - fly)})`)
    show(platter.current, fly < 0.95)

    const blink = t % 3.7 > 3.55
    const leftLosing = !answering && sway * loose > 0.55
    const rightLosing = !answering && sway * loose < -0.55
    const cheer = since > 0.9
    const squeezeL = snapped ? false : answering ? strain > 0.4 : !leftLosing && (rightLosing || blink)
    const squeezeR = !snapped && (answering ? strain > 0.4 : !rightLosing && (leftLosing || blink))
    show(openL.current, !squeezeL && !cheer)
    show(joyL.current, cheer)
    show(shutL.current, squeezeL)
    show(openR.current, !squeezeR)
    show(shutR.current, squeezeR)
    pupilL.current?.setAttribute('transform', snapped ? 'translate(6 -7)' : 'translate(8 2)')
    pupilR.current?.setAttribute('transform', snapped ? `translate(${Math.cos(t * 4) * 6} ${Math.sin(t * 4) * 6})` : 'translate(-8 2)')
    show(gritL.current, !snapped)
    show(grinL.current, snapped)
    show(gritR.current, !snapped && !rightLosing)
    show(gaspR.current, snapped || rightLosing)

    const drip = (t * 1.3) % 1
    sweatL.current?.setAttribute('transform', `translate(${xL - 130 - drip * 34} ${500 + drip * drip * 80})`)
    sweatR.current?.setAttribute('transform', `translate(${xR + 90 + drip * 20} ${490 + drip * drip * 80}) scale(-1 1)`)
    show(sweatL.current, (leftLosing || (answering && !snapped && strain > 0.5)) && 1 - drip)
    show(sweatR.current, (rightLosing || (answering && !snapped && strain > 0.5)) && 1 - drip)
    effort.current?.setAttribute('transform', `translate(${dx} 0)`)
    show(effort.current, answering && !snapped && strain * (0.6 + 0.4 * Math.sin(t * 14)))

    const burst = snapped ? span(since, 0, 0.3) : 0
    bang.current?.setAttribute('transform', `translate(${BREAK_X} ${CRACKER_Y - 25}) scale(${0.3 + 0.7 * back(burst)}) rotate(${since * 20})`)
    show(bang.current, snapped && 1 - span(since, 0.45, 0.95))

    CONFETTI.forEach((c, i) => {
      const el = confetti.current[i]
      if (!el) return
      if (!snapped) return show(el, false)
      const g = 900
      const fall = c.rest - CRACKER_Y
      const landing = (-c.vy + Math.sqrt(c.vy * c.vy + 2 * g * fall)) / g
      const age = Math.min(since * 0.85, landing)
      const flutter = age < landing ? Math.sin(since * 6 + i) * 14 * span(since, 0.4, 0.9) : 0
      el.setAttribute('transform', `translate(${BREAK_X - 40 + c.vx * age * 0.8 + flutter} ${CRACKER_Y + c.vy * age + (g * age * age) / 2}) rotate(${c.spin * age})`)
      show(el, true)
    })

    const hat = snapped ? span(since, 0.15, 1.05) : 0
    const a = (leanL * Math.PI) / 180
    const headX = xL + Math.sin(a) * 214
    const headY = yL - Math.cos(a) * 214
    const settle = since > 1.05 ? Math.sin((since - 1.05) * 20) * 0.14 * Math.exp(-(since - 1.05) * 6) : 0
    crown.current?.setAttribute(
      'transform',
      `translate(${mix(BREAK_X, headX, hat)} ${mix(CRACKER_Y, headY, hat) - Math.sin(hat * Math.PI) * 210}) rotate(${mix(380, leanL - 5, smooth(hat))}) scale(${1 + settle} ${1 - settle})`,
    )
    show(crown.current, hat > 0)

    const slipFall = snapped ? smooth(span(since, 0.1, 1.5)) : 0
    slip.current?.setAttribute(
      'transform',
      `translate(${mix(BREAK_X, 998, slipFall) + Math.sin(slipFall * 9) * 45 * (1 - slipFall)} ${mix(CRACKER_Y, 668, slipFall) - Math.sin(slipFall * Math.PI) * 130}) rotate(${mix(-60, -7, slipFall) + Math.sin(slipFall * 9) * 20 * (1 - slipFall)})`,
    )
    show(slip.current, snapped)

    const spinIn = snapped ? span(since, 0.05, 0.9) : 0
    top.current?.setAttribute(
      'transform',
      `translate(${mix(BREAK_X, 866, spinIn)} ${mix(CRACKER_Y, FLOOR, spinIn) - Math.sin(spinIn * Math.PI) * 190}) rotate(${spinIn < 1 ? spinIn * 720 : Math.sin(since * 7) * 9})`,
    )
    show(top.current, snapped)

    dizzy.current.forEach((el, i) => {
      const angle = t * 2.6 + (i * Math.PI * 2) / 3
      el?.setAttribute('transform', `translate(${xR + 60 + Math.cos(angle) * 74} ${452 + Math.sin(angle) * 20}) scale(${span(since, 0.4, 0.8) * (0.85 + 0.2 * Math.sin(angle))})`)
    })
  }, answering ? 4 : 1.7)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g>
        <path d={`M130 688H1460V708${Array.from({ length: 19 }, () => 'q-35 40 -70 0').join('')}Z`} fill="#fff4df" />
        <path d="M130 702H1460" stroke="#f0587c" strokeWidth={8} />
        <rect x={120} y={680} width={1350} height={14} rx={7} fill="#e8d6b4" />
      </g>

      <g ref={platter}>
        <ellipse rx={372} ry={17} fill="#8fa8ff" />
        <ellipse cy={-5} rx={348} ry={10} fill="#c9d3f5" />
      </g>

      <path ref={armL} fill="none" stroke="#5a9e35" strokeWidth={28} strokeLinecap="round" />
      <path ref={armR} fill="none" stroke="#c77f27" strokeWidth={28} strokeLinecap="round" />

      <g ref={sprout}>
        <ellipse cx={-48} cy={-10} rx={38} ry={17} fill="#5a9e35" stroke="#fff4df" strokeWidth={5} />
        <ellipse cx={48} cy={-10} rx={38} ry={17} fill="#5a9e35" stroke="#fff4df" strokeWidth={5} />
        <circle cy={-114} r={102} fill="#7cc24a" />
        <path d="M-92 -156C-130 -90 -90 -16 -8 -14C-48 -52 -88 -84 -92 -156Z" fill="#a9de6f" />
        <path d="M92 -156C130 -90 90 -16 8 -14C48 -52 88 -84 92 -156Z" fill="#5a9e35" />
        <path d="M-70 -46Q0 -6 70 -46Q48 -14 0 -12Q-48 -14 -70 -46Z" fill="#a9de6f" />
        <path d="M-6 -212C-46 -238 -12 -262 4 -240C14 -266 58 -248 22 -214Z" fill="#a9de6f" stroke="#5a9e35" strokeWidth={6} strokeLinejoin="round" />
        <path d="M-70 -176Q-52 -200 -22 -208" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
        <g transform="translate(6 -134)">
          <Eyes open={openL} shut={shutL} pupils={pupilL} />
          <path ref={joyL} d="M-52 8Q-32 -24 -12 8M12 8Q32 -24 52 8" fill="none" stroke="#1d1238" strokeWidth={11} strokeLinecap="round" opacity={0} />
        </g>
        <g ref={gritL} transform="translate(8 -82)">
          <rect x={-31} y={-14} width={62} height={29} rx={13} fill="#fff4df" stroke="#1d1238" strokeWidth={7} />
          <path d="M-28 0H28M-10 -12V13M11 -12V13" stroke="#1d1238" strokeWidth={4} />
        </g>
        <g ref={grinL} transform="translate(6 -96)" opacity={0}>
          <path d="M-40 0H40Q34 44 0 44Q-34 44 -40 0Z" fill="#1d1238" stroke="#1d1238" strokeWidth={7} strokeLinejoin="round" />
          <path d="M-19 33Q0 17 19 33Q0 46 -19 33Z" fill="#f0587c" />
        </g>
        <ellipse cx={-55} cy={-96} rx={17} ry={11} fill="#f0587c" opacity={0.75} />
        <ellipse cx={68} cy={-96} rx={17} ry={11} fill="#f0587c" opacity={0.75} />
      </g>

      <g ref={potato}>
        <ellipse cx={-46} cy={-9} rx={37} ry={16} fill="#c77f27" stroke="#fff4df" strokeWidth={5} />
        <ellipse cx={46} cy={-9} rx={37} ry={16} fill="#c77f27" stroke="#fff4df" strokeWidth={5} />
        <path d="M-12 -232C50 -240 104 -196 100 -132C98 -96 112 -70 82 -38C54 -6 -40 -4 -74 -30C-112 -60 -94 -98 -96 -134C-98 -196 -62 -228 -12 -232Z" fill="#f2b04e" />
        <path d="M100 -132C98 -96 112 -70 82 -38C54 -6 -40 -4 -74 -30C-20 -26 48 -34 70 -72C92 -108 72 -168 40 -212C76 -196 102 -168 100 -132Z" fill="#d98f30" />
        <path d="M-74 -168Q-60 -208 -18 -215" fill="none" stroke="#ffe2a0" strokeWidth={13} strokeLinecap="round" />
        <g fill="#c77f27">
          <circle cx={-66} cy={-58} r={7} />
          <circle cx={-44} cy={-42} r={4} />
          <circle cx={30} cy={-200} r={6} />
          <circle cx={58} cy={-52} r={5} />
        </g>
        <g stroke="#4cc9b0" strokeWidth={7} strokeLinecap="round" fill="none">
          <path d="M-6 -226Q6 -262 36 -272" />
          <path d="M0 -240l-20 -12M2 -243l24 4M12 -256l-13 -18M15 -259l25 3M25 -267l-4 -18" />
        </g>
        <g transform="translate(-6 -140)">
          <Eyes open={openR} shut={shutR} pupils={pupilR} />
        </g>
        <g ref={gritR} transform="translate(-8 -88)">
          <rect x={-31} y={-14} width={62} height={29} rx={13} fill="#fff4df" stroke="#1d1238" strokeWidth={7} />
          <path d="M-28 0H28M-10 -12V13M11 -12V13" stroke="#1d1238" strokeWidth={4} />
        </g>
        <g ref={gaspR} transform="translate(-8 -86)" opacity={0}>
          <ellipse rx={18} ry={22} fill="#1d1238" />
          <ellipse cy={11} rx={10} ry={7} fill="#f0587c" />
        </g>
        <ellipse cx={-67} cy={-103} rx={17} ry={11} fill="#f0587c" opacity={0.7} />
        <ellipse cx={55} cy={-103} rx={17} ry={11} fill="#f0587c" opacity={0.7} />
      </g>

      <g ref={big} opacity={0}>
        <path d="M-215 -28L-292 -68L-276 -45L-294 -23L-276 0L-294 23L-276 45L-292 68L-215 28Z" fill="#f0587c" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <path d="M-220 -12L-268 -30M-220 12L-268 30" stroke="#d13a60" strokeWidth={8} strokeLinecap="round" />
        <rect x={-222} y={-27} width={54} height={54} fill="#d13a60" />
        <rect x={-209} y={-34} width={20} height={68} rx={9} fill="#4cc9b0" />
        <path d="M172 -30H198L184 -16L204 -4L186 8L200 20L188 30H172Z" fill="#d13a60" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <rect x={-176} y={-72} width={352} height={144} rx={24} fill="#f0587c" stroke="#fff4df" strokeWidth={7} />
        <path d="M-172 30H172V48Q172 68 152 68H-152Q-172 68 -172 48Z" fill="#d13a60" />
        <rect x={-138} y={-69} width={32} height={138} fill="#ffb443" />
        <rect x={106} y={-69} width={32} height={138} fill="#ffb443" />
        <path d="M-90 -48H84" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" opacity={0.65} />
        <path d="M0 -38L11 -13L38 -11L17 7L24 34L0 19L-24 34L-17 7L-38 -11L-11 -13Z" fill="#fff4df" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <g fill="#4cc9b0">
          <circle cx={-68} cy={4} r={11} />
          <circle cx={68} cy={4} r={11} />
        </g>
      </g>

      <g ref={small} opacity={0}>
        <path d="M215 -28L292 -68L276 -45L294 -23L276 0L294 23L276 45L292 68L215 28Z" fill="#f0587c" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <path d="M220 -12L268 -30M220 12L268 30" stroke="#d13a60" strokeWidth={8} strokeLinecap="round" />
        <path d="M222 -27H198L186 -16L205 -4L188 8L201 20L192 27H222Z" fill="#d13a60" />
        <rect x={205} y={-34} width={20} height={68} rx={9} fill="#4cc9b0" />
      </g>

      <g ref={mittL}>
        <Mitten fill="#f0587c" shade="#d13a60" />
      </g>
      <g ref={mittR}>
        <Mitten fill="#8fa8ff" shade="#6c82d6" flip />
      </g>

      <g ref={cloche}>
        <path d="M-322 0C-322 -144 -202 -214 0 -214C202 -214 322 -144 322 0Z" fill="#c9d3f5" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
        <path d="M150 -195C262 -162 320 -98 319 -4H214C232 -94 210 -154 150 -195Z" fill="#9fb0e8" />
        <path d="M-276 -54C-264 -122 -204 -166 -124 -182" fill="none" stroke="#fff4df" strokeWidth={20} strokeLinecap="round" />
        <circle cx={-285} cy={-22} r={8} fill="#fff4df" />
        <rect x={-338} y={-14} width={676} height={24} rx={12} fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} />
        <rect x={-18} y={-236} width={36} height={28} fill="#9fb0e8" />
        <circle cy={-250} r={29} fill="#ffb443" stroke="#fff4df" strokeWidth={6} />
        <circle cx={-9} cy={-259} r={7} fill="#fff4df" />
      </g>

      <g ref={effort} opacity={0} stroke="#fff4df" strokeWidth={11} strokeLinecap="round">
        <path d="M466 492L438 462M500 472L492 432M1134 492L1162 462M1100 472L1108 432" />
      </g>

      {[sweatL, sweatR].map((ref, i) => (
        <g key={i} ref={ref} opacity={0}>
          <path d="M0 -24Q18 2 16 10A16 16 0 0 1 -16 10Q-18 2 0 -24Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={4} />
        </g>
      ))}

      <g ref={bang} opacity={0}>
        <path d="M0 -150L32 -66L108 -108L74 -28L160 0L74 30L108 108L30 68L0 150L-32 68L-108 108L-72 30L-160 0L-72 -30L-108 -108L-30 -66Z" fill="#ffb443" stroke="#ffb443" strokeWidth={12} strokeLinejoin="round" />
        <circle r={58} fill="#fff4df" />
      </g>

      <g ref={top} opacity={0}>
        <path d="M0 0L-38 -38Q-40 -62 0 -62Q40 -62 38 -38Z" fill="#4cc9b0" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-34 -40H34" stroke="#ffb443" strokeWidth={9} />
        <rect x={-6} y={-90} width={12} height={28} rx={5} fill="#fff4df" />
      </g>

      <g ref={slip} opacity={0}>
        <rect x={-72} y={-22} width={144} height={44} rx={5} fill="#fff4df" stroke="#e8d6b4" strokeWidth={5} />
        <path d="M-52 -7H52M-40 8H30" stroke="#493379" strokeWidth={6} strokeLinecap="round" />
      </g>

      {CONFETTI.map((c, i) => (
        <g key={i} ref={(el) => { confetti.current[i] = el }} opacity={0}>
          {c.round ? <circle r={8} fill={c.fill} /> : <rect x={-11} y={-6} width={22} height={12} rx={3} fill={c.fill} />}
        </g>
      ))}

      <g ref={crown} opacity={0}>
        <path d="M-78 14L-86 -58L-44 -24L-22 -76L0 -30L22 -76L44 -24L86 -58L78 14Q0 34 -78 14Z" fill="#ffb443" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <path d="M-72 2Q0 22 72 2" fill="none" stroke="#e08f2a" strokeWidth={9} strokeLinecap="round" />
      </g>

      {[0, 1, 2].map((i) => (
        <path key={i} ref={(el) => { dizzy.current[i] = el }} d="M0 -22Q4 -4 22 0Q4 4 0 22Q-4 4 -22 0Q-4 -4 0 -22Z" fill="#fff4df" transform="scale(0)" />
      ))}
    </svg>
  )
}
