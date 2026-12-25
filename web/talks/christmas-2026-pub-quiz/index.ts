import type { TalkConfig } from '@/types'
import { slides } from './slides'

const christmasPubQuiz: TalkConfig = {
  slug: 'christmas-2026-pub-quiz',
  title: 'Christmas 2026 Pub Quiz',
  description: 'A Christmas quiz with a twist, with animated questions, jokers and a live leaderboard.',
  author: 'Marlz Rana',
  date: '2026-12-25',
  tags: ['quiz', 'christmas'],
  theme: 'dark',
  paper: 'brand',
  palette: { paper: '#271a4a', ink: '#fff4df', inkMuted: '#cdbfe6', accent: '#ffb443' },
  slides,
}

export default christmasPubQuiz
