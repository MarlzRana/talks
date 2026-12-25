import type { ReactNode } from 'react'
import Animal from './Animal'
import { ITEMS } from './Item'

const INK = { stroke: '#1d1238', strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

const PICTURES: Record<string, ReactNode> = {
  Doorbell: <><rect x="24" y="8" width="52" height="84" rx="16" fill="#ffb443" {...INK} /><circle cx="50" cy="60" r="16" fill="#fff4df" {...INK} /><circle cx="50" cy="60" r="8" fill="#f0587c" {...INK} /><path d="M38,24 H62 M42,34 H58" {...INK} fill="none" /></>,
  'Knock at the Door': <><path d="M20,96 V30 C20,4 80,4 80,30 V96Z" fill="#f0587c" {...INK} /><path d="M32,40 H46 V62 H32Z M54,40 H68 V62 H54Z M32,70 H46 V88 H32Z M54,70 H68 V88 H54Z" fill="#d13a60" {...INK} /><circle cx="72" cy="66" r="4.5" fill="#ffb443" {...INK} /><circle cx="50" cy="25" r="8" fill="none" stroke="#ffb443" strokeWidth="5" /></>,
  'Sleigh Bells': <><path d="M10,24 Q50,58 90,24" fill="none" stroke="#f0587c" strokeWidth="12" strokeLinecap="round" />{[[20, 48], [50, 62], [80, 48]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="16" fill="#ffb443" {...INK} /><path d={`M${x! - 9},${y! + 3} H${x! + 9}`} {...INK} /><circle cx={x} cy={y! + 9} r="2.5" fill="#1d1238" /></g>)}</>,
  Clock: <><path d="M22,82 L14,94 M78,82 L86,94" {...INK} strokeWidth="8" /><circle cx="50" cy="52" r="38" fill="#4cc9b0" {...INK} /><circle cx="50" cy="52" r="28" fill="#fff4df" {...INK} /><path d="M50,52 V32 M50,52 L64,60" {...INK} strokeWidth="5" fill="none" /></>,
  Bee: <><ellipse cx="38" cy="26" rx="15" ry="22" fill="#c9d4ff" {...INK} transform="rotate(-24 38 26)" /><ellipse cx="60" cy="24" rx="15" ry="22" fill="#c9d4ff" {...INK} transform="rotate(20 60 24)" /><ellipse cx="50" cy="60" rx="38" ry="27" fill="#ffd34f" {...INK} /><path d="M38,36 V84 M56,34 V86" stroke="#1d1238" strokeWidth="10" /><circle cx="74" cy="54" r="4.5" fill="#1d1238" /><path d="M68,66 Q74,72 80,65" fill="none" {...INK} /></>,
  'Steam Train': <><path d="M8,40 H42 V20 H4 V12 H48 V40 H84 V72 H8Z" fill="#f0587c" {...INK} /><path d="M66,40 V20 H80 V40Z" fill="#4cc9b0" {...INK} /><circle cx="72" cy="8" r="7" fill="#fff4df" /><circle cx="86" cy="4" r="5" fill="#fff4df" /><path d="M14,24 H36 V40 H14Z" fill="#c9d4ff" {...INK} /><path d="M84,72 L98,84 H80Z" fill="#ffb443" {...INK} />{[22, 48, 72].map((x) => <circle key={x} cx={x} cy="80" r="12" fill="#ffb443" {...INK} />)}</>,
  'Footsteps in Snow': <>{[[30, 70], [68, 30]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y}) rotate(20)`}><path d="M-13,6 C-20,-26 -12,-34 0,-34 C12,-34 20,-26 13,6Z M-12,13 H12 C13,32 -13,32 -12,13Z" fill="#c9d4ff" {...INK} /></g>)}</>,
  'Windy Night': <path d="M8,36 H62 C84,36 82,8 62,12 M8,54 H78 C98,54 96,82 76,78 M8,72 H46 C62,72 60,94 46,90" fill="none" stroke="#c9d4ff" strokeWidth="9" strokeLinecap="round" />,
  'Crackling Fire': <><path d="M50,4 C54,26 82,36 78,64 C76,84 62,88 50,88 C38,88 24,84 22,64 C20,48 34,44 34,28 C44,32 50,20 50,4Z" fill="#ff8a5c" {...INK} /><path d="M50,44 C54,56 66,60 62,74 C60,84 40,84 38,74 C35,62 48,58 50,44Z" fill="#ffd34f" /><path d="M14,82 L86,96 M86,82 L14,96" stroke="#7c4f33" strokeWidth="11" strokeLinecap="round" /></>,
}

export default function MysteryPicture({ name }: { name: string }) {
  if (name === 'Owl') return <Animal name="owl" happy />
  return <svg viewBox="0 0 100 100" overflow="visible" role="img" aria-label={name}>{PICTURES[name] ?? ITEMS[name]}</svg>
}
