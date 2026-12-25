import type { ReactNode } from 'react'
import type { SlideModule } from '@/types'
import JokerSlide from './components/JokerSlide'
import LeaderboardSlide from './components/LeaderboardSlide'
import QuestionSlide from './components/QuestionSlide'
import RoundIntroSlide from './components/RoundIntroSlide'
import ScoreEntrySlide from './components/ScoreEntrySlide'
import type { Section } from './components/ScoreEntrySlide'
import TeamsSlide from './components/TeamsSlide'
import TitleSlide from './components/TitleSlide'
import { rounds } from './quiz'
import type { Round } from './quiz'

function slide(render: (props: { live: boolean; step: number }) => ReactNode, extra: Partial<SlideModule> = {}): SlideModule {
  return {
    // The presenter's "next slide" thumbnail renders slides without a substep
    default: ({ activeSubstep }) => render({ live: activeSubstep !== undefined, step: activeSubstep ?? 0 }),
    fullbleed: true,
    ...extra,
  }
}

const toSection = (round: Round): Section => ({ id: round.id, title: round.title, max: round.questions.length })

function roundSlides(round: Round, r: number): SlideModule[] {
  const section = toSection(round)
  const played = rounds.slice(0, r + 1).map(toSection)

  return [
    slide(({ live }) => <RoundIntroSlide round={round} number={r + 1} live={live} />, { notes: 'Teams who saved their joker for this round are shown on the slide.' }),
    ...round.questions.map((question, i) =>
      slide(({ live }) => <QuestionSlide round={round} index={i} phase="question" live={live} />, {
        notes: `Answer: ${[question.answer].flat().join(', ')}\n${question.fact}\n\nThe candle timer starts by itself. Press T to stop it, and again to restart it.`,
      }),
    ),
    ...round.questions.map((question, i) => slide(({ live }) => <QuestionSlide round={round} index={i} phase="answer" live={live} />, { notes: question.fact })),
    slide(({ live }) => <ScoreEntrySlide section={section} live={live} />, { notes: 'Type each score and press Enter to jump to the next team. Jokers are doubled for you.' }),
    slide(({ live, step }) => <LeaderboardSlide sections={played} revealed={step > 0} live={live} />, { substeps: 2 }),
  ]
}

export const slides: SlideModule[] = [
  slide(({ live }) => <TitleSlide live={live} />),
  slide(({ live }) => <TeamsSlide live={live} />),
  slide(({ live }) => <JokerSlide live={live} />, { notes: 'The jester calls up each team in turn. Click a card to play their joker on that round. Click a team on a card to take it back, or under “Up next” to call them first.' }),
  ...rounds.flatMap(roundSlides),
]
