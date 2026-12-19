import { describe, expect, it } from 'vitest'
import {
  ICE_BREAKER_QUESTIONS,
  ICE_BREAKER_PROMPT_LINES,
  ICE_BREAKER_ROUND_SIZE,
  buildIceBreakerRound,
  iceBreakerPromptLine,
  iceBreakerQuestionsFor,
  shuffleIceBreaker,
} from '@/lib/ice-breaker-questions'

describe('ice breaker question bank', () => {
  it('has at least eighty questions', () => {
    expect(ICE_BREAKER_QUESTIONS.length).toBeGreaterThanOrEqual(80)
  })

  it('every question is unique', () => {
    const texts = ICE_BREAKER_QUESTIONS.map((q) => q.text)
    expect(new Set(texts).size).toBe(texts.length)
  })

  it('every question is a short question with an emoji', () => {
    for (const q of ICE_BREAKER_QUESTIONS) {
      expect(q.text.endsWith('?')).toBe(true)
      expect(q.text.length).toBeGreaterThan(10)
      expect(q.text.length).toBeLessThan(110)
      expect(q.emoji.length).toBeGreaterThan(0)
    }
  })

  it('each category has the same number of questions', () => {
    const counts = (
      [
        'get-to-know-you',
        'funny-silly',
        'school-learning',
        'dreams-imagination',
        'this-or-that',
      ] as const
    ).map((c) => iceBreakerQuestionsFor(c).length)
    expect(new Set(counts).size).toBe(1)
    expect(counts[0]).toBeGreaterThanOrEqual(15)
  })

  it('category filter returns only that category', () => {
    for (const q of iceBreakerQuestionsFor('funny-silly')) {
      expect(q.category).toBe('funny-silly')
    }
    expect(iceBreakerQuestionsFor('all')).toHaveLength(ICE_BREAKER_QUESTIONS.length)
  })
})

describe('shuffleIceBreaker', () => {
  it('returns a permutation and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8]
    const out = shuffleIceBreaker(input)
    expect([...out].sort((x, y) => x - y)).toEqual(input)
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })

  it('is deterministic with a pinned rng', () => {
    const rng = () => 0
    expect(shuffleIceBreaker(['a', 'b', 'c'], rng)).toEqual(['b', 'c', 'a'])
  })
})

describe('buildIceBreakerRound', () => {
  it('builds a full round with no repeated question', () => {
    const round = buildIceBreakerRound('all')
    expect(round).toHaveLength(ICE_BREAKER_ROUND_SIZE)
    const texts = round.map((q) => q.text)
    expect(new Set(texts).size).toBe(ICE_BREAKER_ROUND_SIZE)
  })

  it('a category round only contains that category', () => {
    for (const q of buildIceBreakerRound('dreams-imagination')) {
      expect(q.category).toBe('dreams-imagination')
    }
  })
})

describe('iceBreakerPromptLine', () => {
  it('cycles through the lines and handles any index', () => {
    expect(iceBreakerPromptLine(0)).toBe(ICE_BREAKER_PROMPT_LINES[0])
    expect(iceBreakerPromptLine(ICE_BREAKER_PROMPT_LINES.length)).toBe(
      ICE_BREAKER_PROMPT_LINES[0],
    )
    expect(iceBreakerPromptLine(-1)).toBe(
      ICE_BREAKER_PROMPT_LINES[ICE_BREAKER_PROMPT_LINES.length - 1],
    )
  })
})
