import type { TalkConfig } from '@/types'
import { slides } from './slides'

const snowDayParty: TalkConfig = {
  slug: 'snow-day-party',
  title: 'Snow Day Party',
  description: 'Three Christmas party games for children, with animal characters, dancing and a tree to light together.',
  author: 'Marlz Rana',
  date: '2026-12-25',
  tags: ['kids', 'christmas'],
  theme: 'dark',
  paper: 'brand',
  palette: { paper: '#271a4a', ink: '#fff4df', inkMuted: '#cdbfe6', accent: '#ffb443' },
  slides,
}

export default snowDayParty
