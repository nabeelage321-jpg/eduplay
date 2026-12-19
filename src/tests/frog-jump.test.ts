import { describe, expect, it } from 'vitest'
import {
  FROG_JUMP_LIVES,
  FROG_JUMP_MAX_PER_ROUND,
  FROG_JUMP_MAX_ROUNDS,
  FROG_JUMP_PADS_PER_ROUND,
  FROG_JUMP_POINTS_PER_LANDING,
  borrowFrogWrongAnswers,
  buildFrogJumpRound,
  frogJumpPond,
  hopTo,
  newFrogJumpGame,
  resolveHop,
} from '@/lib/frog-jump'
import { ACTIVITY_TYPE_META } from '@/lib/activity-type-meta'
import { ACTIVITY_TYPES_SEED } from '@/lib/supabase/seed/activity-types'
import { typeIntro } from '@/lib/type-intro'

const ANSWERS = ['8', '10', '7', '5', '12', 'Green', 'Frog', '6', 'Triangle']

describe('frog jump round building', () => {
  it('builds three pads with exactly one correct answer', () => {
    const round = buildFrogJumpRound('What is 2 + 6?', '8', ANSWERS)
    expect(round).not.toBeNull()
    expect(round!.pads).toHaveLength(FROG_JUMP_PADS_PER_ROUND)
    const correct = round!.pads.filter((p) => p.correct)
    expect(correct).toHaveLength(1)
    expect(correct[0]!.answer).toBe('8')
    const labels = round!.pads.map((p) => p.answer)
    expect(new Set(labels).size).toBe(labels.length)
  })

  it('borrows wrong pads only from real other answers', () => {
    const wrongs = borrowFrogWrongAnswers(ANSWERS, '8')
    expect(wrongs).toHaveLength(FROG_JUMP_PADS_PER_ROUND - 1)
    for (const w of wrongs) {
      expect(ANSWERS).toContain(w)
      expect(w).not.toBe('8')
    }
  })

  it('returns null when fewer than two different answers can be borrowed', () => {
    expect(buildFrogJumpRound('Q?', '8', ['8', '8'])).toBeNull()
    expect(buildFrogJumpRound('Q?', '8', ['8', '9'])).toBeNull()
    expect(buildFrogJumpRound('', '8', ANSWERS)).toBeNull()
    expect(buildFrogJumpRound('Q?', '  ', ANSWERS)).toBeNull()
  })

  it('keeps the scoring constants honest', () => {
    expect(FROG_JUMP_POINTS_PER_LANDING).toBe(10)
    expect(FROG_JUMP_MAX_PER_ROUND).toBe(10)
    expect(FROG_JUMP_MAX_ROUNDS).toBe(10)
    expect(FROG_JUMP_LIVES).toBe(3)
  })

  it('maps rounds to ponds 1, 2, 3', () => {
    expect(frogJumpPond(0)).toBe(1)
    expect(frogJumpPond(2)).toBe(1)
    expect(frogJumpPond(3)).toBe(2)
    expect(frogJumpPond(6)).toBe(2)
    expect(frogJumpPond(7)).toBe(3)
    expect(frogJumpPond(9)).toBe(3)
  })
})

describe('frog jump hopping', () => {
  function freshGame() {
    const round = buildFrogJumpRound('What is 2 + 6?', '8', ANSWERS)!
    return newFrogJumpGame(round)
  }

  it('a correct hop lands and wins the round', () => {
    const game = freshGame()
    const right = game.round.pads.find((p) => p.correct)!
    const hopping = hopTo(game, right.id)
    expect(hopping).not.toBe(game)
    expect(hopping.phase).toBe('hopping')
    const settled = resolveHop(hopping)
    expect(settled.status).toBe('won')
    expect(settled.phase).toBe('landed')
    expect(settled.lastEvent).toEqual({ kind: 'landed', padId: right.id, answer: '8' })
  })

  it('a wrong hop sinks the pad and the round goes on', () => {
    const game = freshGame()
    const wrong = game.round.pads.find((p) => !p.correct)!
    const settled = resolveHop(hopTo(game, wrong.id))
    expect(settled.status).toBe('playing')
    expect(settled.phase).toBe('waiting')
    expect(settled.sunkIds).toContain(wrong.id)
    expect(settled.lastEvent?.kind).toBe('sank')
    // The sunk pad cannot be hopped to again.
    expect(hopTo(settled, wrong.id)).toBe(settled)
    // The right pad still wins after a splash.
    const right = settled.round.pads.find((p) => p.correct)!
    expect(resolveHop(hopTo(settled, right.id)).status).toBe('won')
  })

  it('refuses hops that are not allowed', () => {
    const game = freshGame()
    expect(hopTo(game, 'pad-99')).toBe(game)
    const hopping = hopTo(game, game.round.pads[0]!.id)
    // No second hop mid-flight.
    expect(hopTo(hopping, game.round.pads[1]!.id)).toBe(hopping)
    // Nothing to settle while waiting.
    expect(resolveHop(game)).toBe(game)
  })
})

describe('frog jump registration', () => {
  it('is type 66 in the meta list and the seed list', () => {
    expect(ACTIVITY_TYPE_META).toHaveLength(66)
    expect(ACTIVITY_TYPES_SEED).toHaveLength(66)
    expect(ACTIVITY_TYPE_META[65]!.slug).toBe('frog-jump')
    expect(ACTIVITY_TYPES_SEED[65]!.slug).toBe('frog-jump')
    const slugs = ACTIVITY_TYPE_META.map((t) => t.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('has real How to Play rules with the verified numbers', () => {
    const intro = typeIntro('frog-jump', 10)
    expect(intro.name).toBe('Frog Jump')
    expect(intro.rules.scoring).toContain('10 points')
    expect(intro.rules.lives).toContain('3 lives')
    expect(intro.rules.controls).toContain('arrow keys')
  })
})
