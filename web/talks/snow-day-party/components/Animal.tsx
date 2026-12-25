import { ANIMALS } from '../animals'
import type { AnimalLook, AnimalName } from '../animals'

const INK = '#1d1238'
const PINK = '#f7a1b5'
/** Black fur, light enough to show up against the night sky */
const BLACK_FUR = '#51487a'

function Behind({ look }: { look: AnimalLook }) {
  if (look.extra === 'mane') return <path d="M100,-4 L122,14 L150,8 L158,36 L184,48 L178,76 L194,100 L174,122 L172,150 L142,152 L122,174 L100,160 L78,174 L58,152 L28,150 L26,122 L6,100 L22,76 L16,48 L42,36 L50,8 L78,14Z" fill="#c9702c" transform="translate(-12 -11) scale(1.12)" />
  if (look.extra === 'spikes') return <path d="M100,2 L116,20 L138,8 L146,32 L170,30 L168,54 L190,62 L178,84 L196,104 L176,118 L184,142 L158,146 H42 L16,142 L24,118 L4,104 L22,84 L10,62 L32,54 L30,30 L54,32 L62,8 L84,20Z" fill="#6b4a3a" transform="translate(-14 -14) scale(1.14)" />
  if (look.extra === 'tail') return <path d="M136,244 C196,256 250,220 246,150 C244,92 206,62 172,84 C150,100 160,132 184,130 C190,160 170,190 138,196Z" fill={look.shade} stroke={INK} strokeWidth="4" />
  if (look.extra === 'antlers') return <path d="M66,40 C52,16 40,14 30,-14 M46,12 L22,10 M134,40 C148,16 160,14 170,-14 M154,12 L178,10" fill="none" stroke="#e6cfa6" strokeWidth="11" strokeLinecap="round" />
  return null
}

function Ears({ look }: { look: AnimalLook }) {
  const dark = look.extra === 'eyepatch' ? BLACK_FUR : look.fur
  const inner = look.extra === 'eyepatch' ? '#7a70a8' : PINK
  const pair = (left: React.ReactNode) => <>{left}<g transform="translate(200 0) scale(-1 1)">{left}</g></>
  switch (look.ears) {
    case 'round': return pair(<><circle cx="46" cy="42" r="23" fill={dark} stroke={INK} strokeWidth="4" /><circle cx="46" cy="42" r="11" fill={inner} /></>)
    case 'fluffy': return pair(<><path d="M52,28 C24,2 -10,32 6,56 C-6,82 26,104 48,88Z" fill={look.fur} stroke={INK} strokeWidth="4" /><ellipse cx="29" cy="58" rx="14" ry="18" fill={PINK} /></>)
    case 'point': return pair(<><path d="M32,66 C26,34 28,14 36,8 C54,14 72,28 82,42Z" fill={look.fur} stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d="M42,50 C40,34 40,28 43,24 C52,28 60,34 66,42Z" fill={PINK} /></>)
    case 'long': return pair(<><path d="M56,46 C30,-6 34,-60 54,-62 C78,-60 86,-10 84,38Z" fill={look.fur} stroke={INK} strokeWidth="4" /><path d="M62,30 C46,-6 48,-40 56,-44 C68,-40 72,-8 72,28Z" fill={PINK} /></>)
    case 'floppy': return pair(<path d="M50,44 C18,30 -2,58 10,96 C26,106 40,86 48,66Z" fill={look.shade} stroke={INK} strokeWidth="4" strokeLinejoin="round" />)
    case 'tuft': return pair(<path d="M40,58 C28,34 30,12 34,2 C52,14 72,24 84,36Z" fill={look.shade} stroke={INK} strokeWidth="4" strokeLinejoin="round" />)
    case 'eyes': return pair(<circle cx="60" cy="38" r="29" fill={look.fur} stroke={INK} strokeWidth="4" />)
    default: return null
  }
}

function Mouth({ look, happy }: { look: AnimalLook; happy: boolean }) {
  const smile = happy ? <path d="M80,122 Q100,130 120,122 Q116,148 100,148 Q84,148 80,122Z" fill={INK} /> : <path d="M84,124 Q92,134 100,124 Q108,134 116,124" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
  switch (look.mouth) {
    case 'beak': return <path d={happy ? 'M82,96 Q100,84 118,96 L100,112Z M86,106 L100,132 L114,106 L100,116Z' : 'M82,98 Q100,86 118,98 L100,122Z'} fill="#ffb443" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    case 'bill': return <path d="M62,112 C62,94 84,98 100,92 C116,98 138,94 138,112 C138,128 118,130 100,130 C82,130 62,128 62,112Z M66,113 Q100,124 134,113" fill="#ff8a5c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    case 'pig': return <>{smile}<ellipse cx="100" cy="102" rx="27" ry="19" fill="#ee7f9a" stroke={INK} strokeWidth="4" /><ellipse cx="91" cy="102" rx="4" ry="7" fill={INK} /><ellipse cx="109" cy="102" rx="4" ry="7" fill={INK} /></>
    case 'wide': return <path d={happy ? 'M54,104 Q100,128 146,104 Q136,146 100,146 Q64,146 54,104Z' : 'M54,108 Q100,138 146,108'} fill={happy ? INK : 'none'} stroke={INK} strokeWidth="5" strokeLinecap="round" />
    case 'tusks': return <><path d="M80,122 L84,166 L96,124Z M120,122 L116,166 L104,124Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d="M100,96 C74,86 52,104 60,122 C70,138 92,134 100,122 C108,134 130,138 140,122 C148,104 126,86 100,96Z" fill={look.patch} stroke={INK} strokeWidth="4" /><ellipse cx="100" cy="94" rx="12" ry="8" fill={INK} />{[74, 84, 116, 126].map((x) => <circle key={x} cx={x} cy="114" r="2.5" fill={INK} />)}</>
    case 'bignose': return <>{smile}<ellipse cx="100" cy="96" rx="15" ry="22" fill={INK} /><ellipse cx="95" cy="87" rx="4" ry="6" fill="#fff" opacity="0.5" /></>
    default: return <><ellipse cx="100" cy="116" rx="35" ry="26" fill={look.patch} />{smile}<path d="M86,98 Q100,90 114,98 Q110,114 100,114 Q90,114 86,98Z" fill={INK} /></>
  }
}

interface AnimalProps {
  name: AnimalName
  happy?: boolean
  className?: string
}

/** Head and tummy, front on. Drawn in a 200 x 250 box, with ears and tails poking out of it. */
export default function Animal({ name, happy = false, className }: AnimalProps) {
  const look: AnimalLook = ANIMALS[name]
  const bird = look.mouth === 'beak' || look.mouth === 'bill'
  const eyes = look.ears === 'eyes' ? [[60, 36], [140, 36]] : [[70, 80], [130, 80]]
  return (
    <svg className={className} viewBox="0 0 200 250" overflow="visible" role="img" aria-label={look.label}>
      <Behind look={look} />
      <path d="M44,246 C38,176 66,150 100,150 C134,150 162,176 156,246Z" fill={look.extra === 'eyepatch' ? BLACK_FUR : look.fur} stroke={INK} strokeWidth="4" />
      <path d="M68,246 C64,196 80,176 100,176 C120,176 136,196 132,246Z" fill={look.patch} />
      <path d={bird ? 'M50,180 C26,186 22,212 30,226 C42,222 52,208 56,196Z M150,180 C174,186 178,212 170,226 C158,222 148,208 144,196Z' : 'M56,176 C34,180 26,198 34,206 C44,212 54,202 62,192Z M144,176 C166,180 174,198 166,206 C156,212 146,202 138,192Z'} fill={look.extra === 'eyepatch' ? BLACK_FUR : look.shade} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <Ears look={look} />
      <path d="M100,22 C152,22 178,54 176,92 C174,136 142,160 100,160 C58,160 26,136 24,92 C22,54 48,22 100,22Z" fill={look.fur} stroke={INK} strokeWidth="4" />
      {name === 'fox' && <path d="M27,96 C48,84 78,96 100,124 C122,96 152,84 173,96 C170,136 140,157 100,157 C60,157 30,136 27,96Z" fill={look.patch} />}
      {(name === 'penguin' || name === 'robin') && <path d="M100,62 C76,36 38,56 42,94 C46,134 74,150 100,150 C126,150 154,134 158,94 C162,56 124,36 100,62Z" fill={look.patch} />}
      {look.extra === 'eyerings' && [68, 132].map((x) => <circle key={x} cx={x} cy="80" r="31" fill={look.patch} />)}
      {look.extra === 'eyepatch' && <><ellipse cx="68" cy="82" rx="20" ry="25" fill={INK} transform="rotate(24 68 82)" /><ellipse cx="132" cy="82" rx="20" ry="25" fill={INK} transform="rotate(-24 132 82)" /></>}
      {look.extra === 'mask' && <path d="M26,82 C50,58 84,62 100,82 C116,62 150,58 174,82 C166,112 124,110 100,94 C76,110 34,112 26,82Z" fill="#4a4d63" />}
      {look.extra === 'stripes' && <><path d="M100,24 C128,24 154,36 166,62 C160,110 130,130 100,130 C70,130 40,110 34,62 C46,36 72,24 100,24Z" fill={look.patch} /><path d="M54,38 C48,70 54,108 76,124 C90,96 88,54 80,27Z M146,38 C152,70 146,108 124,124 C110,96 112,54 120,27Z" fill="#3b3a4d" /></>}
      {(name === 'cat') && <path d="M100,26 V50 M80,28 L84,46 M120,28 L116,46" stroke={look.shade} strokeWidth="8" strokeLinecap="round" />}
      <Mouth look={look} happy={happy} />
      {look.extra === 'whiskers' && <path d="M56,108 L18,100 M56,118 L18,122 M144,108 L182,100 M144,118 L182,122" stroke={INK} strokeWidth="4" strokeLinecap="round" />}
      {eyes.map(([x, y]) => (
        <g key={x}>
          {(look.ears === 'eyes' || look.extra === 'eyepatch' || look.extra === 'mask' || look.extra === 'stripes') && <circle cx={x} cy={y} r="15" fill="#fff" />}
          <circle cx={x} cy={y} r="10" fill={INK} /><circle cx={x! - 3} cy={y! - 4} r="3.6" fill="#fff" />
        </g>
      ))}
      {!bird && look.extra !== 'mask' && look.extra !== 'stripes' && [44, 156].map((x) => <circle key={x} cx={x} cy="108" r="11" fill="#f0587c" opacity="0.4" />)}
    </svg>
  )
}
