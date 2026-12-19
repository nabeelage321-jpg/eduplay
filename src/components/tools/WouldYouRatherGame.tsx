'use client'

import { useEffect, useState } from 'react'
import {
  WYR_CATEGORIES,
  buildWyrRound,
  wyrResultLine,
  type WyrCategory,
  type WyrQuestion,
} from '@/lib/would-you-rather'
import { playEduSound, readSoundOn, storeSoundOn } from '@/lib/game-sound'

/**
 * WouldYouRatherGame — the playable game on
 * /tools/would-you-rather-for-kids. Two big choice cards, tap one,
 * a fun line appears, then the next question. Ten questions a
 * round, shuffled every time, with category chips for animals,
 * food, superpowers and school fun.
 *
 * There is no score and no wrong answer, so nothing is saved —
 * not on the server, not on the device. Sound is synthesized,
 * default ON, with the same toggle storage as the wheel tools.
 */

const CARD_COLOURS = [
  { bg: '#e3f2fd', border: '#1e88e5', picked: '#bbdefb' },
  { bg: '#fff3e0', border: '#fb8c00', picked: '#ffe0b2' },
]

export default function WouldYouRatherGame() {
  const [category, setCategory] = useState<WyrCategory | 'all'>('all')
  const [round, setRound] = useState<WyrQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<'a' | 'b' | null>(null)
  const [finished, setFinished] = useState(false)
  const [soundOn, setSoundOn] = useState(true)

  // First round is built on the client so the shuffle is fresh and
  // the server-rendered page stays identical for every visitor.
  useEffect(() => {
    setSoundOn(readSoundOn())
    setRound(buildWyrRound('all'))
  }, [])

  const question = round[index]

  function startRound(nextCategory: WyrCategory | 'all') {
    setCategory(nextCategory)
    setRound(buildWyrRound(nextCategory))
    setIndex(0)
    setPicked(null)
    setFinished(false)
  }

  function choose(side: 'a' | 'b') {
    if (picked) return
    setPicked(side)
    playEduSound('win', readSoundOn())
  }

  function next() {
    playEduSound('click', readSoundOn())
    if (index + 1 >= round.length) {
      setFinished(true)
    } else {
      setIndex(index + 1)
      setPicked(null)
    }
  }

  function toggleSound() {
    const nextValue = !soundOn
    setSoundOn(nextValue)
    storeSoundOn(nextValue)
    if (nextValue) playEduSound('click', true)
  }

  return (
    <section
      aria-label="Would you rather game"
      style={{
        maxWidth: '760px',
        margin: '0 auto',
        textAlign: 'center',
      }}
    >
      <div
        role="group"
        aria-label="Choose a question category"
        style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1.25rem' }}
      >
        {WYR_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => startRound(c.id)}
            aria-pressed={category === c.id}
            style={{
              padding: '0.6rem 1.1rem',
              minHeight: '48px',
              borderRadius: '999px',
              border: `2px solid ${category === c.id ? 'var(--color-primary, #1e88e5)' : 'var(--color-border, #ddd)'}`,
              background: category === c.id ? 'var(--color-primary, #1e88e5)' : 'transparent',
              color: category === c.id ? '#fff' : 'var(--color-text-primary)',
              fontWeight: 600,
              fontSize: '1rem',
              cursor: 'pointer',
            }}
          >
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      {finished ? (
        <div style={{ padding: '2rem 1rem' }}>
          <p style={{ fontSize: '2.5rem', margin: '0 0 0.5rem' }} aria-hidden="true">🎉</p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', marginBottom: '0.5rem' }}>
            Round finished!
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
            You answered {round.length} questions. There are no wrong answers — play
            again for a fresh shuffle, or try another category.
          </p>
          <button
            type="button"
            onClick={() => startRound(category)}
            style={{
              padding: '0.9rem 2rem',
              minHeight: '56px',
              borderRadius: '999px',
              border: 'none',
              background: 'var(--gradient-btn)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '1.1rem',
              cursor: 'pointer',
            }}
          >
            🔀 Play again
          </button>
        </div>
      ) : question ? (
        <>
          <p style={{ fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>
            Question {index + 1} of {round.length}
          </p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.4rem, 3.5vw, 2rem)', marginBottom: '1.25rem' }}>
            Would you rather…
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1rem',
            }}
          >
            {(
              [
                { side: 'a' as const, text: question.a, emoji: question.emojiA },
                { side: 'b' as const, text: question.b, emoji: question.emojiB },
              ]
            ).map((choice, i) => {
              const isPicked = picked === choice.side
              const colours = CARD_COLOURS[i]
              return (
                <button
                  key={choice.side}
                  type="button"
                  onClick={() => choose(choice.side)}
                  aria-pressed={isPicked}
                  style={{
                    padding: '1.75rem 1.25rem',
                    minHeight: '180px',
                    borderRadius: '20px',
                    border: `3px solid ${colours.border}`,
                    background: isPicked ? colours.picked : colours.bg,
                    color: '#263238',
                    fontSize: '1.3rem',
                    fontWeight: 700,
                    lineHeight: 1.35,
                    cursor: picked ? 'default' : 'pointer',
                    transform: isPicked ? 'scale(1.03)' : 'none',
                    transition: 'transform 0.15s ease, background 0.15s ease',
                    opacity: picked && !isPicked ? 0.55 : 1,
                  }}
                >
                  <span style={{ display: 'block', fontSize: '3rem', marginBottom: '0.75rem' }} aria-hidden="true">
                    {choice.emoji}
                  </span>
                  {choice.text}
                  {isPicked ? <span style={{ display: 'block', marginTop: '0.5rem' }}>✅ Your pick</span> : null}
                </button>
              )
            })}
          </div>

          <div aria-live="polite" style={{ minHeight: '3.5rem', marginTop: '1.25rem' }}>
            {picked ? (
              <>
                <p style={{ fontSize: '1.15rem', fontWeight: 600, margin: '0 0 1rem' }}>
                  {wyrResultLine(index)}
                </p>
                <button
                  type="button"
                  onClick={next}
                  style={{
                    padding: '0.9rem 2rem',
                    minHeight: '56px',
                    borderRadius: '999px',
                    border: 'none',
                    background: 'var(--gradient-btn)',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    cursor: 'pointer',
                  }}
                >
                  {index + 1 >= round.length ? 'Finish round 🏁' : 'Next question ➡️'}
                </button>
              </>
            ) : (
              <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
                Tap the one you like more. There is no wrong answer!
              </p>
            )}
          </div>
        </>
      ) : (
        <p style={{ padding: '2rem', color: 'var(--color-text-secondary)' }}>Loading questions…</p>
      )}

      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => startRound(category)}
          style={{
            padding: '0.7rem 1.4rem',
            minHeight: '48px',
            borderRadius: '999px',
            border: '2px solid var(--color-border, #ddd)',
            background: 'transparent',
            color: 'var(--color-text-primary)',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          🔀 Shuffle new round
        </button>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          style={{
            padding: '0.7rem 1.4rem',
            minHeight: '48px',
            borderRadius: '999px',
            border: '2px solid var(--color-border, #ddd)',
            background: 'transparent',
            color: 'var(--color-text-primary)',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {soundOn ? '🔊 Sound on' : '🔇 Sound off'}
        </button>
      </div>
    </section>
  )
}
