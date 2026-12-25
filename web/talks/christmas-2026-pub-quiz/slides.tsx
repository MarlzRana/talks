import type { ReactNode } from 'react'
import type { SlideModule } from '@/types'
import ChallengeSlide from './components/ChallengeSlide'
import DontThinkSlide from './components/DontThinkSlide'
import GoodbyeSlide from './components/GoodbyeSlide'
import JokerSlide from './components/JokerSlide'
import LeaderboardSlide from './components/LeaderboardSlide'
import PodiumSlide from './components/PodiumSlide'
import QuestionSlide from './components/QuestionSlide'
import RoundIntroSlide from './components/RoundIntroSlide'
import ScoreEntrySlide from './components/ScoreEntrySlide'
import type { Section } from './components/ScoreEntrySlide'
import TeamsSlide from './components/TeamsSlide'
import TitleSlide from './components/TitleSlide'
import { clues, dontThink, rounds, skittles } from './quiz'
import type { Challenge, Round } from './quiz'

function slide(render: (props: { live: boolean; step: number }) => ReactNode, extra: Partial<SlideModule> = {}): SlideModule {
  return {
    // The presenter's "next slide" thumbnail renders slides without a substep
    default: ({ activeSubstep }) => render({ live: activeSubstep !== undefined, step: activeSubstep ?? 0 }),
    fullbleed: true,
    ...extra,
  }
}

/** Every section with a score, in the order they are played */
const sections: Section[] = []

function scoring(section: Section, { showBoard = true } = {}): SlideModule[] {
  sections.push(section)
  const played = [...sections]
  return [
    slide(({ live }) => <ScoreEntrySlide section={section} live={live} />, { notes: 'Type each score and press Enter to jump to the next team. Jokers are doubled for you.' }),
    ...(showBoard ? [slide(({ live, step }) => <LeaderboardSlide sections={played} revealed={step > 0} live={live} />, { substeps: 2 })] : []),
  ]
}

function roundSlides(id: string): SlideModule[] {
  const index = rounds.findIndex((r) => r.id === id)
  const round: Round = rounds[index]!
  return [
    slide(({ live }) => <RoundIntroSlide round={round} number={index + 1} live={live} />, { notes: 'Teams who saved their joker for this round are shown on the slide.' }),
    ...round.questions.map((question, i) =>
      slide(({ live }) => <QuestionSlide round={round} index={i} phase="question" live={live} />, {
        notes: `Answer: ${[question.answer].flat().join(', ')}\n${question.fact}\n\nThe candle timer starts by itself. Press T to stop it, and again to restart it.`,
      }),
    ),
    ...round.questions.map((question, i) => slide(({ live }) => <QuestionSlide round={round} index={i} phase="answer" live={live} />, { notes: question.fact })),
    ...scoring({ id: round.id, title: round.title, max: round.questions.length }),
  ]
}

const challengeIntro = (challenge: Challenge) => slide(({ live }) => <ChallengeSlide challenge={challenge} live={live} />)

export const slides: SlideModule[] = [
  slide(({ live }) => <TitleSlide live={live} />),
  slide(({ live }) => <TeamsSlide live={live} />),
  slide(({ live }) => <JokerSlide live={live} />, { notes: 'The jester calls up each team in turn. Click a card to play their joker on that round. Click a team on a card to take it back, or under “Up next” to call them first.' }),
  ...roundSlides('geography'),
  ...roundSlides('culture'),
  ...roundSlides('science'),
  challengeIntro(skittles),
  ...scoring(skittles),
  ...roundSlides('london'),
  challengeIntro(dontThink),
  ...dontThink.prompts.map(({ word }, i) =>
    slide(({ live, step }) => <DontThinkSlide index={i} revealed={step > 0} live={live} />, { substeps: 2, notes: `The hidden word is ${word}. Anyone who says it is out.` }),
  ),
  ...scoring(dontThink),
  ...roundSlides('christmas'),
  challengeIntro(clues),
  // The podium comes next, so a leaderboard here would give away the winner
  ...scoring(clues, { showBoard: false }),
  slide(({ live, step }) => <PodiumSlide sections={sections} step={step} live={live} />, { substeps: 4, notes: 'Each press reveals a place: third, second, then the winners.' }),
  slide(({ live }) => <GoodbyeSlide live={live} />),
]
