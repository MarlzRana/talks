import { useRef } from 'react'
import { useFrame } from '../lib/useFrame'
import styles from './scenes.module.css'

const STEPS = Array.from({ length: 8 }, (_, i) => ({ x: 800 + i * 84, y: 748 - i * 52 + (i % 2 ? -34 : 26), turn: 58 }))

/** A magnifying glass follows boot prints through the snow to a tumbling trail of clues. */
export default function CluesScene() {
  const prints = useRef<(SVGGElement | null)[]>([])
  const glass = useRef<SVGGElement>(null)
  const hat = useRef<SVGGElement>(null)

  useFrame((t) => {
    const along = (Math.sin(t * 0.55 - Math.PI / 2) + 1) / 2
    const gx = 820 + along * 570
    const gy = 700 - along * 350 + Math.sin(t * 2) * 14
    glass.current?.setAttribute('transform', `translate(${gx} ${gy}) rotate(${Math.sin(t * 1.1) * 8})`)
    STEPS.forEach((s, i) => {
      const enter = Math.min(Math.max((t - 0.2 - i * 0.16) / 0.3, 0), 1)
      const near = Math.max(0, 1 - Math.hypot(s.x - gx, s.y - gy) / 150)
      prints.current[i]?.setAttribute('transform', `translate(${s.x} ${s.y}) rotate(${s.turn}) scale(${enter * (1 + near * 0.7)})`)
    })
    const land = Math.min(Math.max((t - 1.6) / 0.6, 0), 1)
    hat.current?.setAttribute('transform', `translate(1440 ${270 - (1 - land) ** 2 * 380}) rotate(${(1 - land) * -200 + Math.sin(t * 1.7) * 5})`)
  })

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <path d="M690,830 C760,640 960,560 1130,430 C1260,330 1390,270 1580,268 C2000,268 2300,300 2400,830Z" fill="#e9e2f6" />
      <path d="M690,830 C850,730 1040,690 1210,560 C1330,470 1450,400 1580,400 C2000,400 2300,440 2400,830Z" fill="#fff" opacity="0.55" />
      {STEPS.map((s, i) => (
        <g key={s.x} ref={(el) => { prints.current[i] = el }} fill="#8d7cb8">
          <path d="M-17,6 C-26,-34 -16,-48 0,-48 C16,-48 26,-34 17,6Z M-15,16 H15 C16,40 -16,40 -15,16Z" />
        </g>
      ))}
      <g ref={hat}>
        <path d="M-78,0 C-70,-92 0,-122 74,-84 C104,-66 112,-30 104,-4 C92,-40 72,-52 52,-50 C68,-30 74,-14 76,0Z" fill="#f0587c" />
        <path d="M20,-104 C70,-104 116,-66 104,-4 C92,-40 72,-52 52,-50 C68,-30 74,-14 76,0 H40 C40,-44 40,-80 20,-104Z" fill="#d13a60" />
        <circle cx="104" cy="6" r="21" fill="#fff4df" /><path d="M-86,4 H84" stroke="#fff4df" strokeWidth="34" strokeLinecap="round" />
        <path d="M-86,14 H84" stroke="#dccfe0" strokeWidth="10" strokeLinecap="round" />
      </g>
      <g ref={glass}>
        <path d="M66,66 L150,150" stroke="#7c4f33" strokeWidth="34" strokeLinecap="round" /><path d="M62,62 L82,82" stroke="#ffb443" strokeWidth="30" strokeLinecap="round" />
        <circle r="92" fill="#8fa8ff" fillOpacity="0.22" stroke="#ffb443" strokeWidth="17" />
        <path d="M-58,-22 A62,62 0 0 1 -14,-60" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" opacity="0.8" />
      </g>
    </svg>
  )
}
