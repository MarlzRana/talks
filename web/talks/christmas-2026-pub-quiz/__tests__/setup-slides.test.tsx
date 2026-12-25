import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DeckPlayer from '@/components/player/DeckPlayer'
import { addTeam, emptyState, update } from '../lib/score-store'
import { slides } from '../slides'

// jsdom has no pointer capture, which the swipe handler uses
Element.prototype.setPointerCapture = vi.fn()
Element.prototype.releasePointerCapture = vi.fn()
Element.prototype.hasPointerCapture = vi.fn(() => false)

it('adds and removes teams with real clicks inside the swipeable player', async () => {
  const user = userEvent.setup()
  render(<DeckPlayer slides={slides} currentIndex={1} direction={1} />)

  await user.type(screen.getByLabelText('New team name'), 'Sprout Squad')
  await user.click(screen.getByRole('button', { name: 'Add Team' }))
  expect(screen.getByLabelText('Rename Sprout Squad')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Remove Sprout Squad' }))
  expect(screen.queryByLabelText('Rename Sprout Squad')).not.toBeInTheDocument()
})

it('calls up each team to play a joker, and lets them take it back', async () => {
  const user = userEvent.setup()
  update(() => ['Sprout Squad', 'Gravy Train'].reduce(addTeam, emptyState))
  render(<DeckPlayer slides={slides} currentIndex={2} direction={1} />)

  await user.click(screen.getByRole('button', { name: 'Play Sprout Squad’s joker on Science' }))
  await user.click(screen.getByRole('button', { name: 'Play Gravy Train’s joker on London' }))
  expect(screen.getByText('All Jokers Are in Play!')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Take back Sprout Squad’s joker' }))
  expect(screen.getByRole('button', { name: 'Play Sprout Squad’s joker on Science' })).toBeInTheDocument()
})
