import { useRef } from 'react'
import { geoArea, geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3'
import { useFrame } from '../lib/useFrame'
import styles from './scenes.module.css'

type Point = [number, number]

const OUTLINES: Point[][] = [
  [[-166, 66], [-156, 71], [-128, 70], [-95, 72], [-82, 68], [-94, 59], [-80, 52], [-78, 62], [-64, 59], [-56, 52], [-66, 45], [-76, 36], [-81, 26], [-90, 30], [-97, 26], [-96, 19], [-88, 21], [-84, 10], [-79, 8], [-92, 14], [-106, 21], [-114, 31], [-124, 41], [-125, 50], [-140, 60], [-158, 57]],
  [[-79, 8], [-71, 12], [-60, 9], [-50, 1], [-35, -6], [-39, -17], [-48, -26], [-57, -37], [-66, -46], [-69, -55], [-75, -48], [-72, -30], [-70, -18], [-81, -5]],
  [[-17, 21], [-9, 32], [-5, 36], [10, 37], [20, 32], [32, 31], [38, 19], [43, 12], [51, 12], [41, -3], [40, -15], [33, -26], [26, -34], [18, -34], [12, -17], [13, -4], [9, 4], [-7, 5], [-16, 13]],
  [[-9, 37], [-9, 43], [-1, 44], [-4, 48], [4, 52], [9, 57], [18, 55], [22, 60], [18, 63], [22, 66], [14, 66], [11, 59], [5, 60], [14, 68], [27, 71], [45, 67], [70, 73], [105, 77], [140, 73], [178, 69], [162, 60], [156, 52], [150, 60], [136, 54], [140, 47], [128, 40], [126, 35], [121, 39], [122, 30], [110, 20], [107, 10], [103, 2], [98, 10], [94, 17], [88, 22], [80, 14], [77, 8], [72, 20], [61, 25], [57, 27], [59, 22], [52, 16], [43, 13], [35, 28], [36, 36], [27, 37], [23, 37], [19, 42], [13, 45], [18, 40], [16, 38], [9, 44], [3, 42], [-1, 37]],
  [[114, -22], [122, -18], [131, -12], [137, -12], [142, -11], [146, -19], [153, -27], [150, -37], [144, -39], [138, -34], [129, -32], [116, -35]],
  [[-55, 60], [-44, 60], [-22, 70], [-18, 80], [-40, 83], [-68, 77], [-54, 70]],
  [[-5, 50], [1, 51], [0, 54], [-3, 58], [-6, 57], [-3, 54]],
  [[131, 32], [140, 35], [142, 43], [140, 41], [136, 35]],
  [[44, -25], [50, -15], [48, -25]],
  [[96, 5], [106, -6], [119, 1], [117, 7], [109, 2], [104, -1]],
  [[132, -2], [147, -6], [150, -10], [138, -8]],
  [[173, -35], [178, -38], [174, -42], [167, -46], [172, -41]],
]

const land = {
  type: 'MultiPolygon' as const,
  coordinates: OUTLINES.map((outline) => {
    const ring = [...outline, outline[0]!]
    // d3 fills the outside of rings wound the wrong way
    return [geoArea({ type: 'Polygon', coordinates: [ring] }) > 2 * Math.PI ? ring.reverse() : ring]
  }),
}

const STOPS: Point[] = [[0, 51], [37, -1], [73, 19], [151, -34], [-77, -12], [-74, 41]]
const LEG_SECONDS = 4.5
const CX = 1130
const CY = 455

const projection = geoOrthographic().scale(300).translate([CX, CY]).clipAngle(90)
const path = geoPath(projection)
const graticule = geoGraticule10()

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

export default function GlobeScene() {
  const landRef = useRef<SVGPathElement>(null)
  const gridRef = useRef<SVGPathElement>(null)
  const trailRef = useRef<SVGPathElement>(null)
  const pinsRef = useRef<SVGPathElement>(null)
  const planeRef = useRef<SVGGElement>(null)

  useFrame((t) => {
    const leg = Math.floor(t / LEG_SECONDS)
    const progress = ease((t / LEG_SECONDS) % 1)
    const from = STOPS[leg % STOPS.length]!
    const to = STOPS[(leg + 1) % STOPS.length]!
    const along = geoInterpolate(from, to)
    const here = along(progress)
    projection.rotate([-here[0], -here[1] * 0.6, 12])

    landRef.current?.setAttribute('d', path(land) ?? '')
    gridRef.current?.setAttribute('d', path(graticule) ?? '')
    const trail = Array.from({ length: 24 }, (_, i) => along((progress * i) / 23))
    trailRef.current?.setAttribute('d', path({ type: 'LineString', coordinates: trail }) ?? '')
    pinsRef.current?.setAttribute('d', path.pointRadius(7)({ type: 'MultiPoint', coordinates: STOPS.filter((s) => geoDistance(s, here) < 1.4) }) ?? '')

    const a = projection(along(Math.max(progress - 0.01, 0)))
    const b = projection(along(Math.min(progress + 0.01, 1)))
    const p = projection(here)
    if (a && b && p) {
      const heading = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
      planeRef.current?.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${heading}) scale(${1 + Math.sin(progress * Math.PI) * 0.7})`)
    }
  })

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <ellipse cx={CX} cy={CY} rx="372" ry="96" transform={`rotate(-18 ${CX} ${CY})`} className={styles.orbit} />
      <circle cx={CX} cy={CY} r="300" fill="#2c4f9e" />
      <path ref={gridRef} fill="none" stroke="#8fa8ff" strokeOpacity="0.3" strokeWidth="1.5" />
      <path ref={landRef} fill="#4cc9b0" stroke="#fff4df" strokeWidth="3" strokeLinejoin="round" />
      <circle cx={CX} cy={CY} r="300" fill="none" stroke="#fff4df" strokeWidth="6" />
      <path ref={pinsRef} fill="#f0587c" stroke="#fff4df" strokeWidth="3" />
      <path ref={trailRef} fill="none" stroke="#ffb443" strokeWidth="6" strokeDasharray="3 14" strokeLinecap="round" />
      <g ref={planeRef}>
        <path d="M34,0 L-24,-24 L-12,0 L-24,24Z" fill="#fff4df" stroke="#1d1238" strokeWidth="3" strokeLinejoin="round" />
        <path d="M34,0 L-12,0" stroke="#1d1238" strokeWidth="3" />
      </g>
    </svg>
  )
}
