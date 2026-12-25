import { useRef } from 'react'
import { useFrame } from '../lib/useFrame'
import styles from './scenes.module.css'

/** A snowman with something on its mind. */
export default function ThinkerScene({ revealed }: { revealed?: boolean }) {
  const cloud = useRef<SVGGElement>(null)
  const puffs = useRef<(SVGCircleElement | null)[]>([])
  const head = useRef<SVGGElement>(null)
  const twig = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)

  useFrame((t) => {
    const enter = Math.min(t / 0.7, 1)
    const pop = enter === 0 ? 0 : 1 + 2.7 * (enter - 1) ** 3 + 1.7 * (enter - 1) ** 2
    cloud.current?.setAttribute('transform', `translate(1155 ${278 + Math.sin(t * 1.3) * 9}) scale(${pop * (1 + Math.sin(t * 2.1) * 0.012)})`)
    puffs.current.forEach((p, i) => p?.setAttribute('cy', String([462, 512, 548][i]! + Math.sin(t * 1.8 + i) * 6)))
    head.current?.setAttribute('transform', `translate(1330 600) rotate(${Math.sin(t * 1.1) * 4 - 5})`)
    twig.current?.setAttribute('transform', `rotate(${revealed ? -38 + Math.sin(t * 9) * 10 : Math.sin(t * 2.4) * 5} 1408 716)`)
    eyes.current?.setAttribute('transform', `translate(${revealed ? 0 : -5 + Math.sin(t * 0.9) * 4} ${revealed ? 0 : -7}) scale(1 ${t % 3.6 > 3.45 ? 0.1 : 1})`)
  })

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={cloud}>
        <path d="M-210,118 C-330,128 -350,0 -262,-26 C-270,-116 -146,-150 -96,-96 C-50,-168 78,-164 108,-98 C174,-150 284,-98 262,-20 C348,14 318,128 210,116 C150,164 46,158 10,124 C-50,166 -160,160 -210,118Z" fill="#fff4df" />
        <path d="M-210,118 C-330,128 -350,0 -262,-26 C-300,40 -220,88 -150,74 C-80,112 60,112 110,74 C190,96 282,60 262,-20 C348,14 318,128 210,116 C150,164 46,158 10,124 C-50,166 -160,160 -210,118Z" fill="#e8d8c8" />
        {revealed === undefined && [-90, 0, 90].map((x) => <circle key={x} cx={x} cy="4" r="22" fill="#1d1238" />)}
      </g>
      {[[1236, 26], [1272, 17], [1296, 10]].map(([cx, r], i) => <circle key={cx} ref={(el) => { puffs.current[i] = el }} cx={cx} r={r} fill="#fff4df" />)}
      <g ref={twig}>
        <path d="M1408,716 L1500,650 M1470,672 L1478,632 M1482,664 L1520,668" fill="none" stroke="#a8704a" strokeWidth="11" strokeLinecap="round" />
      </g>
      <path d="M1262,722 L1196,690 L1262,664 M1220,680 L1192,656" fill="none" stroke="#a8704a" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M1194,900 C1160,770 1230,676 1332,676 C1434,676 1504,770 1470,900Z" fill="#fff4df" />
      <path d="M1390,690 C1470,726 1496,806 1470,900 H1400 C1446,820 1440,750 1390,690Z" fill="#d8cfe8" />
      {[760, 812, 864].map((y) => <circle key={y} cx="1322" cy={y} r="10" fill="#1d1238" />)}
      <g ref={head}>
        <circle r="82" fill="#fff4df" />
        <path d="M30,-76 A82,82 0 0 1 34,75 A96,96 0 0 0 30,-76Z" fill="#d8cfe8" />
        <g ref={eyes} fill="#1d1238"><circle cx="-34" cy="-10" r="9" /><circle cx="18" cy="-10" r="9" /></g>
        <path d={revealed ? 'M-34,30 Q-6,62 24,28 Q-6,40 -34,30Z' : 'M-22,38 Q-6,32 12,38'} fill={revealed ? '#1d1238' : 'none'} stroke="#1d1238" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-10,8 L-78,20 L-8,24Z" fill="#ff8a5c" stroke="#e06d40" strokeWidth="4" strokeLinejoin="round" />
        <path d="M-84,-52 H84" stroke="#4cc9b0" strokeWidth="20" strokeLinecap="round" />
        <path d="M-56,-60 C-58,-132 56,-132 58,-60Z" fill="#4cc9b0" /><path d="M20,-112 C52,-104 58,-84 58,-60 H32 C36,-80 32,-98 20,-112Z" fill="#2f9c86" />
        <circle cy="-122" r="17" fill="#ffb443" />
      </g>
      <path d="M1258,672 Q1332,712 1404,668 L1410,696 Q1332,742 1254,700Z" fill="#f0587c" />
      <path d="M1366,706 L1390,792 L1424,780 L1394,696Z" fill="#d13a60" />
    </svg>
  )
}
