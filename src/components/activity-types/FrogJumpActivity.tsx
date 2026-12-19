'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { ActivityProps } from './shared'
import { isRTL, SCORE_PER_CORRECT, shuffleArray } from './shared'
import ScorePill from '@/components/game/ScorePill'
import PlayShell, { usePlayShellStatus } from './PlayShell'
import { playEduSound, readInteractiveSoundOn } from '@/lib/game-sound'
import InteractiveSoundToggle from './InteractiveSoundToggle'
import {
  FROG_JUMP_LIVES,
  FROG_JUMP_MAX_ROUNDS,
  FROG_JUMP_POINTS_PER_LANDING,
  FROG_JUMP_MAX_PER_ROUND,
  frogJumpPond,
  newFrogJumpGame,
  hopTo,
  resolveHop,
  buildFrogJumpRound,
  type FrogJumpState,
  type FrogJumpRound,
  type FrogJumpPad,
} from '@/lib/frog-jump'

/**
 * Frog Jump — EduPlay's own frog game (type 66).
 *
 * Own name, own art (the frog, lily pads, pond, and crocodile
 * snout below are drawn here as inline SVG), own words: a
 * friendly frog hops from its start pad onto the lily pad
 * carrying the right answer, collects a star, and crosses the
 * pond. No other frog game's art, name, wording, or audio is
 * copied, and no trademarked game name is used. Sounds are the
 * shared interactive Web Audio system (synthesized, no assets)
 * for correct / wrong / win / lose, plus a small hop boing, a
 * landing plop with a star chime, and a gentle splash of our
 * own below. Sound is ON by default for this game; the
 * in-player toggle mutes it in one tap. Background music is
 * the shared PlayShell loop.
 *
 * Data: the standard creator item shape — prompt = question
 * (for example "2+6 = ?" or "Which word means happy?"), answer
 * = the right answer for the frog to land on. Each round's pond
 * holds 3 lily pads: the round's own answer on one, wrong
 * answers borrowed from the game's other items on the other
 * two. No new save path was needed: the save route already
 * stores prompt/answer for every type, and the adapter passes
 * creator rows through untouched.
 *
 * Rules (exact):
 * - 3 lives. 10 points and 1 star per correct landing. One
 *   crossing per round, 10 rounds — score out of 10 x rounds.
 * - Tap (or click) a lily pad to hop, press 1/2/3, or use the
 *   arrow keys (left / down / right). One tap is the whole
 *   control scheme — no steering and no timing, so little kids
 *   can play it. The pads are big touch targets.
 * - Land on the RIGHT pad and the frog crosses the pond: star
 *   collected, +10 points, round won.
 * - Land on a WRONG pad and it sinks with a gentle splash (a
 *   sleepy crocodile snout pops up to say hello — it never
 *   bites): 1 life lost, the pad stays sunk so the kid
 *   remembers, the frog hops back to the start pad, and the
 *   round goes ON. A wrong hop is never a harsh fail state
 *   and never ends the round on its own.
 * - Levels: rounds 1-3 are Pond 1, 4-7 Pond 2, 8-10 Pond 3.
 *   Higher ponds only change the scene (more reeds, gently
 *   drifting pads) — rules, lives, and points never change.
 * - 0 lives = game over (lose). All rounds crossed with lives
 *   left = win ("Frog Jump Complete!"). onComplete fires
 *   exactly once with the real score plus rounds won / total
 *   rounds and lives left.
 * - Best score is kept on this device only (localStorage) and
 *   shown on the end screen as "Best on this device". Results
 *   are never saved on the server, and the copy never claims
 *   they are.
 * - If a question carries its own picture (imageUrl), the
 *   picture shows above the question — it is part of the
 *   question, never decoration, never invented.
 * - Pause via the shared PlayShell blocks new hops and holds a
 *   hop already in progress until play resumes (the shell
 *   overlay covers the scene, and the hop handlers all require
 *   status 'playing'). Reading How to Play mid-game also
 *   blocks hops.
 *
 * Player-visible beats:
 * - How to Play on demand only — the shared PlayIntro on the
 *   play page shows the instructions first, so this page is
 *   never shown automatically at start; it explains how to
 *   play, how scores are given, the objective, the controls,
 *   the lives, the gentle splashes, the ponds, the streak,
 *   the rounds, and how you win/finish — with a "Back to
 *   game" button. The same page is re-readable mid-game from
 *   the "How to play" button, and returning from it resumes
 *   the game; it never resets progress.
 * - Convert: COMPATIBLE — the pond is generated from the
 *   game's own items, one round per question, so any question
 *   list where every item has at least two different answers
 *   to borrow as wrong pads plays. A question with fewer keeps
 *   the plain message — see convert.ts.
 *   Print: NOT printable (needs its pond, lily pads, and
 *   hopping frog) — see print-worksheet.ts. Sitemap type list
 *   stays at 23 by decision — see seo/sitemap.ts.
 *
 * Stability (the 2026-11-02 quiz lesson): rounds are built once
 * per item CONTENT (fingerprint + ref guard), never on render,
 * so play-page timer ticks can never reshuffle a game in
 * progress. onComplete fires exactly once per finished game.
 */

interface FrogJumpGameProps extends ActivityProps {
  onProgress: (score: number, finished: boolean) => void
}

const BEST_SCORE_KEY = 'eduplay-frog-jump-best'

/** Our own hop boing, landing plop + star chime, and gentle
 *  splash: synthesized Web Audio, no recording, no asset. */
let frogCtx: AudioContext | null = null
function frogAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!frogCtx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      frogCtx = new AC()
    }
    if (frogCtx.state === 'suspended') void frogCtx.resume()
    return frogCtx
  } catch {
    return null
  }
}
function playTone(soundOn: boolean, notes: { freq: number; at: number; dur: number; type: OscillatorType; vol: number; slideTo?: number }[]) {
  if (!soundOn) return
  const ctx = frogAudioCtx()
  if (!ctx) return
  try {
    const t0 = ctx.currentTime
    for (const n of notes) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = n.type
      osc.frequency.setValueAtTime(n.freq, t0 + n.at)
      if (n.slideTo) osc.frequency.exponentialRampToValueAtTime(n.slideTo, t0 + n.at + n.dur)
      gain.gain.setValueAtTime(0.0001, t0 + n.at)
      gain.gain.exponentialRampToValueAtTime(n.vol, t0 + n.at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + n.at + n.dur)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t0 + n.at)
      osc.stop(t0 + n.at + n.dur + 0.05)
    }
  } catch {
    /* sound is best-effort — a hop still counts without it */
  }
}
/** A springy boing as the frog leaves the start pad. */
function playHopBoing(soundOn: boolean) {
  playTone(soundOn, [
    { freq: 300, at: 0, dur: 0.28, type: 'sine', vol: 0.14, slideTo: 720 },
  ])
}
/** A soft plop and two bright notes as the star is collected. */
function playLandingChime(soundOn: boolean) {
  playTone(soundOn, [
    { freq: 420, at: 0, dur: 0.16, type: 'sine', vol: 0.14, slideTo: 240 },
    { freq: 988, at: 0.1, dur: 0.18, type: 'sine', vol: 0.16 },
    { freq: 1319, at: 0.22, dur: 0.3, type: 'sine', vol: 0.16 },
  ])
}
/** One soft downward splash for a gentle miss — quiet on
 *  purpose, so a wrong hop never sounds harsh. */
function playSplash(soundOn: boolean) {
  playTone(soundOn, [
    { freq: 520, at: 0, dur: 0.3, type: 'sine', vol: 0.1, slideTo: 180 },
  ])
}

/** The frog, drawn here as inline SVG — own art, no asset. */
function FrogArt({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {/* feet */}
      <ellipse cx="22" cy="84" rx="14" ry="7" fill="#16a34a" />
      <ellipse cx="78" cy="84" rx="14" ry="7" fill="#16a34a" />
      {/* body */}
      <ellipse cx="50" cy="62" rx="34" ry="28" fill="#22c55e" />
      <ellipse cx="50" cy="72" rx="20" ry="16" fill="#bbf7d0" />
      {/* eye stalks */}
      <circle cx="34" cy="30" r="13" fill="#22c55e" />
      <circle cx="66" cy="30" r="13" fill="#22c55e" />
      <circle cx="34" cy="30" r="8" fill="#ffffff" />
      <circle cx="66" cy="30" r="8" fill="#ffffff" />
      <circle cx="34" cy="32" r="4" fill="#14532d" />
      <circle cx="66" cy="32" r="4" fill="#14532d" />
      <circle cx="35.5" cy="30.5" r="1.4" fill="#ffffff" />
      <circle cx="67.5" cy="30.5" r="1.4" fill="#ffffff" />
      {/* cheeks + smile */}
      <circle cx="28" cy="56" r="5" fill="#fda4af" opacity="0.8" />
      <circle cx="72" cy="56" r="5" fill="#fda4af" opacity="0.8" />
      <path d="M 38 56 Q 50 66 62 56" stroke="#14532d" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** A lily pad with a notch and a small flower — own SVG art. */
function LilyPadArt({ sunk = false }: { sunk?: boolean }) {
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path
        d="M 50 50 L 92 32 A 46 40 0 1 0 92 68 Z"
        fill={sunk ? '#4b7a5e' : '#22c55e'}
        stroke={sunk ? '#36543f' : '#15803d'}
        strokeWidth="3"
      />
      <path d="M 50 50 L 24 34 M 50 50 L 18 58 M 50 50 L 34 80" stroke={sunk ? '#3c6249' : '#16a34a'} strokeWidth="2.5" strokeLinecap="round" />
      {!sunk && (
        <g>
          <circle cx="70" cy="72" r="5" fill="#f9a8d4" />
          <circle cx="62" cy="78" r="5" fill="#fbcfe8" />
          <circle cx="78" cy="78" r="5" fill="#fbcfe8" />
          <circle cx="70" cy="76" r="3.5" fill="#fde047" />
        </g>
      )}
    </svg>
  )
}

/** A sleepy crocodile snout that pops up on a splash — it only
 *  says hello, it never bites. Own SVG art. */
function CrocSnoutArt() {
  return (
    <svg width="72" height="40" viewBox="0 0 100 56" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="40" rx="46" ry="15" fill="#4d7c0f" />
      <ellipse cx="50" cy="34" rx="40" ry="13" fill="#65a30d" />
      <circle cx="34" cy="26" r="3" fill="#365314" />
      <circle cx="66" cy="26" r="3" fill="#365314" />
      <path d="M 30 44 Q 50 50 70 44" stroke="#365314" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M 40 47 l 3 5 l 3 -5 M 56 47 l 3 5 l 3 -5" fill="#ffffff" />
    </svg>
  )
}

function FrogJumpGame({ items, locale, onComplete, onProgress }: FrogJumpGameProps) {
  const [rounds, setRounds] = useState<FrogJumpRound[]>([])
  const [game, setGame] = useState<FrogJumpState | null>(null)
  const [showHowto, setShowHowto] = useState(false)
  const [started, setStarted] = useState(true)
  const [current, setCurrent] = useState(0)
  const [lives, setLives] = useState(FROG_JUMP_LIVES)
  const [score, setScore] = useState(0)
  const [roundsWon, setRoundsWon] = useState(0)
  const [stars, setStars] = useState(0)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong'; msg: string } | null>(null)
  const [finished, setFinished] = useState(false)
  const [won, setWon] = useState(false)

  const rtl = isRTL(locale)
  const shellStatus = usePlayShellStatus()
  const shellStatusRef = useRef(shellStatus)
  useEffect(() => { shellStatusRef.current = shellStatus }, [shellStatus])

  useEffect(() => {
    if (feedback) playEduSound(feedback.type, readInteractiveSoundOn())
  }, [feedback])

  // Best score lives on this device only — never on the server.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BEST_SCORE_KEY)
      const n = raw ? Number(raw) : NaN
      if (Number.isFinite(n) && n > 0) setBest(n)
    } catch {
      /* storage is best-effort */
    }
  }, [])

  // Build rounds once per content fingerprint.
  const itemsFingerprint = items
    .map((i) => `${i.prompt}\u0000${i.answer ?? ''}\u0000${i.imageUrl ?? ''}`)
    .join('\u0001')
  const builtForRef = useRef<string | null>(null)
  useEffect(() => {
    if (builtForRef.current === itemsFingerprint) return
    builtForRef.current = itemsFingerprint
    const usable = items.filter((i) => i.prompt && i.answer)
    const shuffled = shuffleArray(usable).slice(0, FROG_JUMP_MAX_ROUNDS)
    const allAnswers = usable.map((i) => i.answer)
    const built: FrogJumpRound[] = []
    for (const item of shuffled) {
      const round = buildFrogJumpRound(item.prompt, item.answer, allAnswers, item.imageUrl, item.imageCredit)
      if (round) built.push(round)
    }
    setRounds(built)
    setGame(built[0] ? newFrogJumpGame(built[0]) : null)
    setShowHowto(false)
    setStarted(true)
    setCurrent(0)
    setLives(FROG_JUMP_LIVES)
    setScore(0)
    setRoundsWon(0)
    setStars(0)
    setStreak(0)
    setFeedback(null)
    setFinished(false)
    setWon(false)
  }, [itemsFingerprint, items])

  const scoreRef = useRef(0)
  const livesRef = useRef(FROG_JUMP_LIVES)
  const roundsWonRef = useRef(0)
  const streakRef = useRef(0)
  const onCompleteRef = useRef(onComplete)
  const completedRef = useRef(false)
  const finishedSoundRef = useRef(false)
  const advancingRef = useRef(false)
  useEffect(() => { onCompleteRef.current = onComplete })
  useEffect(() => { scoreRef.current = score })
  useEffect(() => { livesRef.current = lives })
  useEffect(() => { roundsWonRef.current = roundsWon })
  useEffect(() => { streakRef.current = streak })
  useEffect(() => { onProgress(score, finished) }, [score, finished, onProgress])

  const finishGame = useCallback((didWin: boolean) => {
    setWon(didWin)
    setFinished(true)
    // Device-only best score: read, compare, store — the result
    // itself is never sent to or saved on the server.
    try {
      const raw = window.localStorage.getItem(BEST_SCORE_KEY)
      const prev = raw ? Number(raw) : 0
      const nextBest = Math.max(Number.isFinite(prev) ? prev : 0, scoreRef.current)
      window.localStorage.setItem(BEST_SCORE_KEY, String(nextBest))
      setBest(nextBest > 0 ? nextBest : null)
    } catch {
      /* storage is best-effort */
    }
    if (!completedRef.current) {
      completedRef.current = true
      onCompleteRef.current(scoreRef.current, {
        correctCount: roundsWonRef.current,
        totalCount: rounds.length,
        livesLeft: livesRef.current,
      })
    }
  }, [rounds.length])

  // Finish sound once: win on Frog Jump Complete, lose on game over.
  useEffect(() => {
    if (!finished) { finishedSoundRef.current = false; return }
    if (finishedSoundRef.current) return
    finishedSoundRef.current = true
    playEduSound(won ? 'win' : 'lose', readInteractiveSoundOn())
  }, [finished, won])

  // A fresh round whenever the round changes.
  const roundsRef = useRef(rounds)
  useEffect(() => { roundsRef.current = rounds }, [rounds])
  const currentRef = useRef(current)
  useEffect(() => { currentRef.current = current }, [current])
  const gameRef = useRef(game)
  useEffect(() => { gameRef.current = game }, [game])
  useEffect(() => {
    const round = rounds[current]
    if (!round) return
    const fresh = newFrogJumpGame(round)
    gameRef.current = fresh
    setGame(fresh)
  }, [current, rounds])

  /** Advance after the current round ends. Lives already applied. */
  const advanceFrom = useCallback((from: number) => {
    advancingRef.current = false
    setFeedback(null)
    if (livesRef.current <= 0) {
      finishGame(false)
      return
    }
    if (from + 1 >= roundsRef.current.length) {
      finishGame(true)
      return
    }
    setCurrent(from + 1)
  }, [finishGame])

  /** Lose one life on a splash. The round goes on — the frog
   *  hops back and tries again — unless the lives just ran out. */
  const loseLifeOnSplash = useCallback((msg: string) => {
    setLives((l) => Math.max(0, l - 1))
    livesRef.current = Math.max(0, livesRef.current - 1)
    setStreak(0)
    streakRef.current = 0
    setFeedback({
      type: 'wrong',
      msg: livesRef.current <= 0 ? `${msg} — and you are out of lives.` : msg,
    })
    if (livesRef.current <= 0) {
      advancingRef.current = true
      const from = currentRef.current
      setTimeout(() => advanceFrom(from), 1800)
    }
  }, [advanceFrom])

  /** Settle a hop once the frog lands. */
  const resolveHopNow = useCallback(() => {
    // A paused game holds the hop until play resumes.
    if (shellStatusRef.current !== 'playing' || showHowto) {
      setTimeout(resolveHopNow, 200)
      return
    }
    const g = gameRef.current
    if (!g || g.phase !== 'hopping') return
    const next = resolveHop(g)
    gameRef.current = next
    setGame(next)
    const event = next.lastEvent
    if (!event) return
    if (event.kind === 'landed') {
      playLandingChime(readInteractiveSoundOn())
      setScore((s) => s + SCORE_PER_CORRECT)
      scoreRef.current = scoreRef.current + SCORE_PER_CORRECT
      setStars((c) => c + 1)
      setRoundsWon((r) => r + 1)
      roundsWonRef.current = roundsWonRef.current + 1
      setStreak((s) => s + 1)
      streakRef.current = streakRef.current + 1
      advancingRef.current = true
      const from = currentRef.current
      setFeedback({
        type: 'correct',
        msg: `Splash-free landing! ${event.answer} is right — star collected! +${SCORE_PER_CORRECT} points!`,
      })
      setTimeout(() => advanceFrom(from), 1700)
      return
    }
    if (event.kind === 'sank') {
      playSplash(readInteractiveSoundOn())
      loseLifeOnSplash(`Splash! The ${event.answer} pad sank — that is not the right answer. The crocodile says hello, and the frog hops back. Try another pad!`)
    }
  }, [advanceFrom, loseLifeOnSplash, showHowto])

  /** Hop to one lily pad. */
  const hop = useCallback((padId: string) => {
    if (shellStatusRef.current !== 'playing' || showHowto || finished) return
    if (advancingRef.current) return
    if (livesRef.current <= 0) return
    const g = gameRef.current
    if (!g) return
    const next = hopTo(g, padId)
    if (next === g) return
    playHopBoing(readInteractiveSoundOn())
    gameRef.current = next
    setGame(next)
    // The frog takes a moment to fly across the pond.
    setTimeout(resolveHopNow, 550)
  }, [showHowto, finished, resolveHopNow])

  // Keyboard: 1/2/3 or arrow keys (left / down / right) hop to
  // the left, middle, or right pad.
  useEffect(() => {
    if (shellStatus !== 'playing' || showHowto || finished) return
    function onKeyDown(e: KeyboardEvent) {
      const byNumber = ['1', '2', '3'].indexOf(e.key)
      const byArrow = ['ArrowLeft', 'ArrowDown', 'ArrowRight'].indexOf(e.key)
      const idx = byNumber >= 0 ? byNumber : byArrow
      if (idx < 0) return
      const pad = gameRef.current?.round.pads[idx]
      if (!pad) return
      e.preventDefault()
      hop(pad.id)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [shellStatus, showHowto, finished, hop])

  function startPlaying() {
    playEduSound('click', readInteractiveSoundOn())
    completedRef.current = false
    setShowHowto(false)
    setStarted(true)
  }

  function playAgain() {
    playEduSound('click', readInteractiveSoundOn())
    setShowHowto(false)
    setStarted(true)
    setCurrent(0)
    const first = roundsRef.current[0]
    if (first) {
      const fresh = newFrogJumpGame(first)
      gameRef.current = fresh
      setGame(fresh)
    }
    setLives(FROG_JUMP_LIVES)
    setScore(0)
    setRoundsWon(0)
    setStars(0)
    setStreak(0)
    setFeedback(null)
    setFinished(false)
    setWon(false)
    completedRef.current = false
    advancingRef.current = false
  }

  if (rounds.length === 0) {
    return (
      <div style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>
        This frog game has no pond to cross yet — it needs questions with at least two other different answers for the wrong lily pads.
      </div>
    )
  }

  // ---- How to Play: on demand, re-readable mid-game. ----
  if (showHowto) {
    return (
      <div dir={rtl ? 'rtl' : 'ltr'} style={{ padding: '1rem', maxWidth: '600px', margin: '0 auto', color: 'var(--color-text-primary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', justifyContent: 'flex-end', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
          Sound <InteractiveSoundToggle />
        </div>
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }} aria-hidden="true"><FrogArt size={72} /></div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', margin: '0.5rem 0 0.25rem' }}>How to play Frog Jump</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Help the frog hop across the pond — land on the lily pad with the right answer!
          </p>
        </div>
        <div style={{ display: 'grid', gap: '0.75rem', fontSize: '0.95rem', lineHeight: 1.5 }}>
          <p><strong>How to play:</strong> the frog waits on its start pad, and three lily pads float ahead, each carrying an answer. Read the question at the top — for example, &ldquo;2+6 = ?&rdquo; — and tap the pad that says 8. The frog hops across and collects a star. Some questions show a picture above them — look at it, it is part of the question.</p>
          <p><strong>How scores are given:</strong> a correct landing earns {FROG_JUMP_POINTS_PER_LANDING} points and 1 star — one crossing per round, so {FROG_JUMP_MAX_PER_ROUND} points a round at most and the game is scored out of {rounds.length * FROG_JUMP_MAX_PER_ROUND} ({rounds.length} {rounds.length === 1 ? 'round' : 'rounds'}).</p>
          <p><strong>Objective:</strong> cross every pond and collect every star — and keep your streak of landings in a row with no splash in between going!</p>
          <p><strong>Controls:</strong> tap (or click) a lily pad to hop, press 1, 2, or 3, or use the arrow keys — left, down, and right. One tap is all it takes: no steering and no timing. The big buttons under the pond work too.</p>
          <p><strong>Lives:</strong> you start with {FROG_JUMP_LIVES} lives. A splash costs 1 life.</p>
          <p><strong>Gentle splashes:</strong> land on a pad with the wrong answer and it sinks with a gentle splash — a sleepy crocodile snout pops up to say hello (it never bites), the pad stays sunk so you remember, and the frog hops back to try another pad. The round goes on, so a wrong hop never ends the round on its own.</p>
          <p><strong>Ponds:</strong> rounds 1 to 3 are Pond 1, rounds 4 to 7 are Pond 2, and rounds 8 to 10 are Pond 3. Later ponds have more reeds and gently drifting pads, but the rules, lives, and points never change.</p>
          <p><strong>Rounds:</strong> one pond crossing per question, in shuffled order. The right answer floats on a different pad each time.</p>
          <p><strong>How you win and finish:</strong> cross every pond with at least one life left and you win. Reach 0 lives and the game ends — your score still counts. The end screen shows your score, your stars, and how many lives are left. Your best score is kept on this device only — it is never saved on the server.</p>
        </div>
        <button
          onClick={startPlaying}
          style={{
            marginTop: '1.25rem', width: '100%', padding: '0.9rem', borderRadius: 'var(--radius-lg)', border: 'none',
            background: 'var(--color-primary)', color: '#fff', fontFamily: 'var(--font-display)',
            fontSize: '1.05rem', cursor: 'pointer',
          }}
        >
          {started ? 'Back to game' : 'Skip instructions — start playing'}
        </button>
        {!started && (
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '0.6rem' }}>
            You can re-read this page any time from the &ldquo;How to play&rdquo; button during the game.
          </p>
        )}
      </div>
    )
  }

  // ---- End screen ----
  if (finished) {
    return (
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }} aria-hidden="true">
          {won ? <FrogArt size={84} /> : <span style={{ fontSize: '3rem', lineHeight: 1 }}>💔</span>}
        </div>
        <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
          {won ? 'Frog Jump Complete!' : 'Out of lives!'}
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.25rem' }}>
          <ScorePill score={score} total={rounds.length * FROG_JUMP_MAX_PER_ROUND} big />
        </p>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
          {stars} of {rounds.length} stars collected
          {` · ${roundsWon} of ${rounds.length} ponds crossed`}
          {` · ${lives} ${lives === 1 ? 'life' : 'lives'} left`}
        </p>
        {best !== null && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Best on this device: {best} points
          </p>
        )}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.25rem' }}>
          <InteractiveSoundToggle />
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowHowto(true)}
            style={{
              padding: '0.8rem 1.25rem', borderRadius: 'var(--radius-lg)',
              border: '2px solid var(--color-border)', background: 'var(--color-surface)',
              color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', fontSize: '1rem', cursor: 'pointer',
            }}
          >
            How to play
          </button>
          <button
            onClick={playAgain}
            style={{
              padding: '0.8rem 1.5rem', borderRadius: 'var(--radius-lg)',
              border: 'none', background: 'var(--color-primary)', color: '#fff',
              fontFamily: 'var(--font-display)', fontSize: '1rem', cursor: 'pointer',
            }}
          >
            Play again
          </button>
        </div>
      </motion.div>
    )
  }

  const round = rounds[current]
  if (!round || !game) {
    return (
      <div style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>Loading…</div>
    )
  }

  const pond = frogJumpPond(current)
  const target = game.targetId
    ? round.pads.find((p) => p.id === game.targetId) ?? null
    : null
  const canHop = game.phase === 'waiting' && shellStatus === 'playing' && !showHowto && !finished && lives > 0
  const lastSank = game.lastEvent?.kind === 'sank' ? game.lastEvent : null
  // Frog position: on the target pad while hopping/landed, else
  // back on the start pad at the bottom centre of the pond.
  const frogX = target ? target.x : 50
  const frogY = target ? target.y - 6 : 86

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} style={{ padding: '1rem', maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', color: 'var(--color-text-muted)', fontSize: '0.85rem', flexWrap: 'wrap', gap: '0.4rem' }}>
        <ScorePill score={score} total={rounds.length * FROG_JUMP_MAX_PER_ROUND} />
        <span aria-live="polite">{'♥'.repeat(Math.max(0, lives))}{'♡'.repeat(Math.max(0, FROG_JUMP_LIVES - lives))} {lives} {lives === 1 ? 'life' : 'lives'}</span>
        <span aria-live="polite">⭐ {stars}</span>
        {streak >= 2 && (
          <span aria-live="polite" style={{ color: '#ea580c', fontWeight: 700 }}>🔥 streak x{streak}</span>
        )}
        <span aria-live="polite">Pond {pond} · Round {current + 1} of {rounds.length}</span>
        <button
          onClick={() => setShowHowto(true)}
          style={{
            padding: '0.35rem 0.7rem', borderRadius: 'var(--radius)', border: '2px solid var(--color-border)',
            background: 'var(--color-surface)', color: 'var(--color-text-primary)', fontSize: '0.85rem', cursor: 'pointer',
          }}
        >
          How to play
        </button>
        <InteractiveSoundToggle />
      </div>

      <div style={{
        background: 'var(--color-surface)', border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)', padding: '1rem', marginBottom: '1rem',
        color: 'var(--color-text-primary)', textAlign: 'center', boxShadow: 'var(--shadow-card)',
      }}>
        <p style={{ fontSize: '1.125rem', fontFamily: 'var(--font-display)', margin: 0 }}>
          {round.prompt}
        </p>
        {round.imageUrl && (
          <figure style={{ margin: '0.75rem 0 0' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={round.imageUrl} alt="" style={{ maxWidth: '100%', maxHeight: '180px', borderRadius: 'var(--radius)' }} />
            {round.imageCredit && (
              <figcaption style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                {round.imageCredit}
              </figcaption>
            )}
          </figure>
        )}
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', marginTop: '0.5rem', marginBottom: 0 }}>
          Tap the lily pad with the right answer — help the frog hop across!
        </p>
      </div>

      {/* The pond: three answer pads, the frog on its start pad. */}
      <div
        role="application"
        aria-label={`Frog Jump pond ${pond}, round ${current + 1} of ${rounds.length}. Question: ${round.prompt}. ${lives} lives left. Tap a lily pad to hop, or press 1, 2, 3 or the arrow keys. Land on the pad with the right answer to collect a star — a wrong pad sinks and costs a life, but the round goes on.`}
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '100 / 72',
          borderRadius: 'var(--radius-lg)',
          border: '2px solid var(--color-border)',
          overflow: 'hidden',
          userSelect: 'none',
          background: 'linear-gradient(to bottom, #bae6fd 0%, #7dd3fc 30%, #38bdf8 62%, #0284c7 100%)',
        }}
      >
        {/* Decorative pond — decoration only, never content. */}
        <span aria-hidden="true" style={{ position: 'absolute', left: '5%', top: '5%', fontSize: '1.4rem' }}>☀️</span>
        <span aria-hidden="true" style={{ position: 'absolute', left: '78%', top: '4%', fontSize: '1.1rem' }}>☁️</span>
        <span aria-hidden="true" style={{ position: 'absolute', left: '3%', top: '38%', fontSize: '1.2rem' }}>🌿</span>
        <span aria-hidden="true" style={{ position: 'absolute', left: '93%', top: '34%', fontSize: '1.2rem' }}>🌿</span>
        {pond >= 2 && (
          <>
            <span aria-hidden="true" style={{ position: 'absolute', left: '10%', top: '72%', fontSize: '1.1rem' }}>🌾</span>
            <span aria-hidden="true" style={{ position: 'absolute', left: '86%', top: '74%', fontSize: '1.1rem' }}>🌾</span>
          </>
        )}
        {pond >= 3 && (
          <>
            <span aria-hidden="true" style={{ position: 'absolute', left: '30%', top: '8%', fontSize: '1rem' }}>🦋</span>
            <span aria-hidden="true" style={{ position: 'absolute', left: '64%', top: '80%', fontSize: '1rem' }}>🪷</span>
          </>
        )}
        {/* Far bank the frog is crossing to. */}
        <div aria-hidden="true" style={{
          position: 'absolute', left: 0, right: 0, top: '16%', height: '7%',
          background: 'linear-gradient(to bottom, #4ade80, #22c55e)',
          borderRadius: '0 0 50% 50% / 0 0 100% 100%',
        }} />

        {round.pads.map((pad: FrogJumpPad, i: number) => {
          const isTarget = target?.id === pad.id
          const isLanded = game.phase === 'landed' && isTarget
          const isSunk = game.sunkIds.includes(pad.id)
          const place = ['left', 'middle', 'right'][i]
          return (
            <motion.button
              key={pad.id}
              type="button"
              onClick={() => hop(pad.id)}
              disabled={!canHop || isSunk}
              aria-label={isSunk
                ? `The ${place} lily pad sank — ${pad.answer} is not the right answer.`
                : isLanded
                  ? `The ${place} lily pad — landed! ${pad.answer} is the right answer, star collected!`
                  : `The ${place} lily pad says ${pad.answer}. Tap to hop here, or press ${i + 1}.`}
              animate={
                isSunk
                  ? { y: 14, opacity: 0.55 }
                  : pond >= 2 && game.phase === 'waiting'
                    ? { x: [0, i === 1 ? -5 : 5, 0], y: [0, -3, 0] }
                    : { y: [0, -3, 0] }
              }
              transition={
                isSunk
                  ? { duration: 0.5 }
                  : { duration: 2.2 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{
                position: 'absolute',
                left: `${pad.x}%`,
                top: `${pad.y}%`,
                marginLeft: '-62px',
                marginTop: '-46px',
                width: '124px',
                height: '92px',
                borderRadius: '50%',
                border: 'none',
                background: 'transparent',
                cursor: canHop && !isSunk ? 'pointer' : 'default',
                padding: 0,
              }}
            >
              <span style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
                <LilyPadArt sunk={isSunk} />
              </span>
              <span style={{
                position: 'relative',
                display: 'inline-block',
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.15rem', lineHeight: 1.1,
                background: isLanded ? '#16a34a' : isSunk ? '#6b7280' : '#ffffff',
                color: isLanded || isSunk ? '#fff' : '#14532d',
                borderRadius: '999px', padding: '0.3rem 0.8rem',
                boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                maxWidth: '112px',
                overflowWrap: 'anywhere',
              }}>
                {pad.answer}
              </span>
              {isLanded && (
                <span aria-hidden="true" style={{ position: 'absolute', top: '-22px', right: '6px', fontSize: '1.6rem' }}>⭐</span>
              )}
            </motion.button>
          )
        })}

        {/* The sleepy crocodile snout after a splash. */}
        <AnimatePresence>
          {lastSank && game.phase === 'waiting' && (
            <motion.div
              key={lastSank.padId}
              initial={{ y: 26, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 26, opacity: 0 }}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: `${round.pads.find((p) => p.id === lastSank.padId)?.x ?? 50}%`,
                top: `${(round.pads.find((p) => p.id === lastSank.padId)?.y ?? 58) + 8}%`,
                marginLeft: '-36px',
                pointerEvents: 'none',
              }}
            >
              <CrocSnoutArt />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Start pad + the frog. */}
        <div aria-hidden="true" style={{
          position: 'absolute', left: '50%', top: '92%',
          marginLeft: '-52px', marginTop: '-30px', width: '104px', height: '60px',
        }}>
          <LilyPadArt />
        </div>
        <motion.div
          aria-hidden="true"
          animate={{ left: `${frogX}%`, top: `${frogY}%` }}
          transition={{ duration: 0.55, ease: [0.3, 1.4, 0.5, 1] }}
          style={{
            position: 'absolute',
            marginLeft: '-32px',
            marginTop: '-58px',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          <motion.div
            animate={game.phase === 'hopping' ? { y: [0, -46, 0], scale: [1, 1.12, 1] } : { y: [0, -4, 0] }}
            transition={game.phase === 'hopping' ? { duration: 0.55 } : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <FrogArt size={64} />
          </motion.div>
        </motion.div>
      </div>

      {/* Big one-tap buttons under the pond for little hands. */}
      <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.75rem' }}>
        {round.pads.map((pad: FrogJumpPad, i: number) => {
          const isSunk = game.sunkIds.includes(pad.id)
          return (
            <button
              key={pad.id}
              type="button"
              onClick={() => hop(pad.id)}
              disabled={!canHop || isSunk}
              aria-label={`Hop to the ${['left', 'middle', 'right'][i]} pad: ${pad.answer}`}
              style={{
                flex: 1,
                minHeight: '56px',
                padding: '0.7rem 0.4rem',
                borderRadius: 'var(--radius-lg)',
                border: '3px solid #15803d',
                background: isSunk ? '#e5e7eb' : '#dcfce7',
                color: isSunk ? '#6b7280' : '#14532d',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '1.05rem',
                cursor: canHop && !isSunk ? 'pointer' : 'default',
                opacity: isSunk ? 0.65 : 1,
                overflowWrap: 'anywhere',
              }}
            >
              {['⬅️', '⬇️', '➡️'][i]} {pad.answer}
            </button>
          )
        })}
      </div>
      <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
        Tap a lily pad (or press 1, 2, 3 or the arrow keys) to hop — land on the right answer for +{FROG_JUMP_POINTS_PER_LANDING} points and a star! A wrong pad sinks and costs a life, but you keep hopping!
      </p>

      <AnimatePresence>
        {feedback && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}
            role="alert"
            style={{
              marginTop: '1rem', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)',
              background: feedback.type === 'correct' ? 'var(--color-success)' : 'var(--color-danger)',
              color: '#fff', textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '1rem',
            }}>
            {feedback.type === 'correct' ? '⭐ ' : '💦 '}{feedback.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FrogJumpActivity({ items, theme, locale, onComplete, autoStart }: ActivityProps) {
  const [shellScore, setShellScore] = useState(0)
  const [shellFinished, setShellFinished] = useState(false)
  const elapsedRef = useRef(0)
  const handleElapsed = useCallback((seconds: number) => { elapsedRef.current = seconds }, [])
  const handleComplete = useCallback((score: number, details?: { correctCount?: number; totalCount?: number; livesLeft?: number }) => {
    onComplete(score, { ...details, elapsedSeconds: elapsedRef.current })
  }, [onComplete])
  return (
    <PlayShell title="Frog Jump" score={shellScore} finished={shellFinished} onElapsed={handleElapsed} autoStart={autoStart}>
      <FrogJumpGame
        items={items}
        theme={theme}
        locale={locale}
        onComplete={handleComplete}
        onProgress={(s, f) => { setShellScore(s); setShellFinished(f) }}
      />
    </PlayShell>
  )
}
