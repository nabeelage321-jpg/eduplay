import { describe, expect, it } from 'vitest'
import {
  WYR_QUESTIONS,
  WYR_RESULT_LINES,
  WYR_ROUND_SIZE,
  buildWyrRound,
  shuffleWyr,
  wyrQuestionsFor,
  wyrResultLine,
} from '@/lib/would-you-rather'

describe('would you rather question bank', () => {
  it('has at least sixty questions', () => {
    expect(WYR_QUESTIONS.length).toBeGreaterThanOrEqual(60)
  })

  it('every question pair is unique', () => {
    const pairs = WYR_QUESTIONS.map((q) => `${q.a}|${q.b}`)
    expect(new Set(pairs).size).toBe(pairs.length)
  })

  it('the two choices in a question are never the same', () => {
    for (const q of WYR_QUESTIONS) {
      expect(q.a.toLowerCase()).not.toBe(q.b.toLowerCase())
      expect(q.a.length).toBeGreaterThan(2)
      expect(q.b.length).toBeGreaterThan(2)
      expect(q.emojiA.length).toBeGreaterThan(0)
      expect(q.emojiB.length).toBeGreaterThan(0)
    }
  })

  it('each category has the same number of questions', () => {
    const counts = (['animals', 'food', 'superpowers', 'school-fun'] as const).map(
      (c) => wyrQuestionsFor(c).length,
    )
    expect(new Set(counts).size).toBe(1)
    expect(counts[0]).toBeGreaterThanOrEqual(15)
  })

  it('category filter returns only that category', () => {
    for (const q of wyrQuestionsFor('food')) {
      expect(q.category).toBe('food')
    }
    expect(wyrQuestionsFor('all')).toHaveLength(WYR_QUESTIONS.length)
  })
})

describe('shuffleWyr', () => {
  it('returns a permutation and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8]
    const out = shuffleWyr(input)
    expect([...out].sort((x, y) => x - y)).toEqual(input)
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })

  it('is deterministic with a pinned rng', () => {
    const rng = () => 0
    expect(shuffleWyr(['a', 'b', 'c'], rng)).toEqual(['b', 'c', 'a'])
  })
})

describe('buildWyrRound', () => {
  it('builds a full round with no repeated question', () => {
    const round = buildWyrRound('all')
    expect(round).toHaveLength(WYR_ROUND_SIZE)
    const pairs = round.map((q) => `${q.a}|${q.b}`)
    expect(new Set(pairs).size).toBe(WYR_ROUND_SIZE)
  })

  it('a category round only contains that category', () => {
    for (const q of buildWyrRound('animals')) {
      expect(q.category).toBe('animals')
    }
  })
})

describe('wyrResultLine', () => {
  it('cycles through the lines and handles any index', () => {
    expect(wyrResultLine(0)).toBe(WYR_RESULT_LINES[0])
    expect(wyrResultLine(WYR_RESULT_LINES.length)).toBe(WYR_RESULT_LINES[0])
    expect(wyrResultLine(-1)).toBe(WYR_RESULT_LINES[WYR_RESULT_LINES.length - 1])
  })
})
