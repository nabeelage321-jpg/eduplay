/**
 * Frog Jump — pure pond-crossing logic (no React, no sound,
 * no storage).
 *
 * EduPlay's own frog game (type 66), built for the "frog game"
 * search: a friendly frog sits on a start pad at the edge of a
 * pond, and three lily pads float ahead of it, each carrying an
 * answer. The kid reads the question (for example "2+6 = ?") and
 * taps the pad with the right answer — the frog hops across,
 * lands with a splash-free plop, and collects a star. A wrong
 * pad sinks under the frog with a gentle splash (a sleepy
 * crocodile snout pops up to say hello, never to bite), costs
 * 1 life, and the frog hops back to the start pad to try again.
 * Own name, own art (drawn in the component), own words —
 * nothing copied from any other frog game, and no trademarked
 * game name is used. Nothing here invents content: the pads
 * carry the game's real answers — the round's correct answer on
 * one pad, wrong answers borrowed from the game's other items
 * on the other two.
 *
 * Rules (the component renders these, this module proves them):
 * - 3 lives, +10 points and 1 star per correct landing. One
 *   crossing per round, 10 rounds — score out of 10 x rounds.
 * - Tap (or click) a lily pad, press 1/2/3, or use the arrow
 *   keys (left / down / right) to hop. One tap is the whole
 *   control scheme — no steering, no timing.
 * - Land on the RIGHT pad and the round is won: the frog
 *   crosses the pond and collects the star.
 * - Land on a WRONG pad and it sinks: a gentle splash, 1 life
 *   lost, the pad stays sunk so the kid remembers, and the
 *   round goes ON from the start pad. A wrong hop is never a
 *   harsh fail state and never ends the round on its own.
 * - Levels: rounds 1-3 are Pond 1 (calm water), 4-7 Pond 2,
 *   8-10 Pond 3. Higher ponds only change the scene (more
 *   reeds, a drifting pad animation in the component) — the
 *   rules, lives, and points never change, so a younger kid is
 *   never punished for reaching a later round.
 * - 0 lives = game over. All rounds crossed with lives left =
 *   win. Best score is kept on the device only by the
 *   component — results are never saved on the server.
 * - A round needs at least two different answers to borrow as
 *   wrong pads, or there is nothing to hop between.
 */

export const FROG_JUMP_LIVES = 3
export const FROG_JUMP_MAX_ROUNDS = 10
/** Points for one correct landing across the pond. */
export const FROG_JUMP_POINTS_PER_LANDING = 10
/** Lily pads floating ahead of the frog in every round: one
 *  right answer, two borrowed wrong ones. */
export const FROG_JUMP_PADS_PER_ROUND = 3
/** Max points in one round: one correct landing. */
export const FROG_JUMP_MAX_PER_ROUND = FROG_JUMP_POINTS_PER_LANDING

/** Which pond a round belongs to — scene dressing only. */
export function frogJumpPond(roundIndex: number): 1 | 2 | 3 {
  if (roundIndex < 3) return 1
  if (roundIndex < 7) return 2
  return 3
}

/** One lily pad floating ahead of the frog, carrying an answer. */
export interface FrogJumpPad {
  id: string
  answer: string
  correct: boolean
  /** Pond position, percent across / down the scene. */
  x: number
  y: number
}

export interface FrogJumpRound {
  prompt: string
  pads: FrogJumpPad[]
  /** The question's own picture, when the maker added one — shown
   *  above the question, never invented. */
  imageUrl?: string
  imageCredit?: string
}

export type FrogJumpPhase = 'waiting' | 'hopping' | 'landed'
export type FrogJumpStatus = 'playing' | 'won'

/** What the last hop resolved to — the component turns it into
 *  feedback, sounds, and the life it costs. */
export type FrogJumpEvent =
  | { kind: 'landed'; padId: string; answer: string }
  | { kind: 'sank'; padId: string; answer: string }
  | null

/** The live state of one round. */
export interface FrogJumpState {
  round: FrogJumpRound
  phase: FrogJumpPhase
  /** The pad the frog is hopping to (or landed on). */
  targetId: string | null
  /** Pads already sunk this round — they stay sunk so the kid
   *  remembers where not to hop. */
  sunkIds: string[]
  status: FrogJumpStatus
  lastEvent: FrogJumpEvent
}

function shuffled<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

/**
 * Wrong answers borrowed from the game's other items: distinct
 * answers that are not the correct one, at most
 * FROG_JUMP_PADS_PER_ROUND - 1, shuffled, without mutating the
 * caller's array.
 */
export function borrowFrogWrongAnswers(
  answers: string[],
  correctAnswer: string,
): string[] {
  const seen = new Set<string>()
  const wrongs: string[] = []
  for (const a of answers) {
    const label = (a ?? '').trim()
    if (!label || label === correctAnswer || seen.has(label)) continue
    seen.add(label)
    wrongs.push(label)
  }
  return shuffled(wrongs).slice(0, FROG_JUMP_PADS_PER_ROUND - 1)
}

/** Pad positions across the pond, left / middle / right. */
const PAD_POSITIONS = [
  { x: 20, y: 58 },
  { x: 50, y: 44 },
  { x: 80, y: 58 },
]

/** A fresh round: frog on the start pad, nothing sunk yet. */
export function newFrogJumpGame(round: FrogJumpRound): FrogJumpState {
  return {
    round,
    phase: 'waiting',
    targetId: null,
    sunkIds: [],
    status: 'playing',
    lastEvent: null,
  }
}

/**
 * Hop to one lily pad. Pure: only works while waiting in a live
 * round, only at a pad that is actually in the pond, and never
 * at a pad already sunk. Returns the state unchanged when the
 * hop is not allowed — the component treats an unchanged state
 * as "no hop happened".
 */
export function hopTo(state: FrogJumpState, padId: string): FrogJumpState {
  if (state.status !== 'playing' || state.phase !== 'waiting') return state
  if (!state.round.pads.some((p) => p.id === padId)) return state
  if (state.sunkIds.includes(padId)) return state
  return { ...state, phase: 'hopping', targetId: padId }
}

/**
 * Settle a hop once the frog lands. Pure: only works while
 * hopping. The right pad wins the round (star collected); a
 * wrong pad sinks, joins the sunk pads, and the round goes on
 * from the start pad. Returns the state unchanged when there is
 * no hop in progress to settle.
 */
export function resolveHop(state: FrogJumpState): FrogJumpState {
  if (state.status !== 'playing' || state.phase !== 'hopping') return state
  const target = state.round.pads.find((p) => p.id === state.targetId)
  if (!target) return state
  if (target.correct) {
    return {
      ...state,
      phase: 'landed',
      status: 'won',
      lastEvent: { kind: 'landed', padId: target.id, answer: target.answer },
    }
  }
  return {
    ...state,
    phase: 'waiting',
    targetId: null,
    sunkIds: [...state.sunkIds, target.id],
    lastEvent: { kind: 'sank', padId: target.id, answer: target.answer },
  }
}

/**
 * Build one round's pond: three lily pads, one carrying the
 * correct answer and the other two carrying borrowed wrong
 * answers, in shuffled order. Returns null when the answers
 * build no round: fewer than two different answers to borrow
 * as wrong pads.
 */
export function buildFrogJumpRound(
  prompt: string,
  answer: string,
  otherAnswers: string[],
  imageUrl?: string,
  imageCredit?: string,
): FrogJumpRound | null {
  const clean = (answer ?? '').trim()
  if (!prompt || !clean) return null
  const wrongs = borrowFrogWrongAnswers(otherAnswers, clean)
  if (wrongs.length < FROG_JUMP_PADS_PER_ROUND - 1) return null
  const correctPad = Math.floor(Math.random() * FROG_JUMP_PADS_PER_ROUND)
  const pads: FrogJumpPad[] = PAD_POSITIONS.map((pos, i) => {
    const correct = i === correctPad
    return {
      id: `pad-${i}`,
      answer: correct ? clean : wrongs[i < correctPad ? i : i - 1]!,
      correct,
      x: pos.x,
      y: pos.y,
    }
  })
  return { prompt, pads, imageUrl, imageCredit }
}
