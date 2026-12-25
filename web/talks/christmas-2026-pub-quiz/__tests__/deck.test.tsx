import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { addTeam, emptyState, update } from '../lib/score-store'
import { rounds } from '../quiz'
import { questionScenes } from '../scenes'
import { slides } from '../slides'

const questions = rounds.flatMap((r) => r.questions)

describe('deck', () => {
  it('has 12 questions in each round, with unique ids', () => {
    expect(rounds.map((r) => r.questions.length)).toEqual([12, 12, 12, 12, 12])
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
  })

  it('has a scene for every question', () => {
    expect(questions.map((q) => q.id).filter((id) => !questionScenes[id])).toEqual([])
  })

  it('reveals each answer between one and four seconds in', () => {
    for (const [id, scene] of Object.entries(questionScenes)) {
      expect(scene!.revealAt, id).toBeGreaterThanOrEqual(1)
      expect(scene!.revealAt, id).toBeLessThanOrEqual(4)
    }
  })

  it.each([0, 1, 12])('renders every step of every slide with %i teams', (count) => {
    update(() => Array.from({ length: count }, (_, i) => `Team ${i + 1}`).reduce(addTeam, emptyState))
    slides.forEach((slide) => {
      for (let step = 0; step < (slide.substeps ?? 1); step++) {
        const { unmount } = render(<slide.default activeSubstep={step} />)
        unmount()
      }
    })
  })
})
