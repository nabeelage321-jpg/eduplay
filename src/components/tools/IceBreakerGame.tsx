'use client'

import { useEffect, useState } from 'react'
import {
  ICE_BREAKER_CATEGORIES,
  buildIceBreakerRound,
  iceBreakerPromptLine,
  type IceBreakerCategory,
  type IceBreakerQuestion,
} from '@/lib/ice-breaker-questions'
import { playEduSound, readSoundOn, storeSoundOn } from '@/lib/game-sound'

/**
 * IceBreakerGame — the playable picker on
 * /tools/ice-breaker-questions. One big question card at a time,
 * category chips for get-to-know-you, funny, school, dreams and
 * quick this-or-that questions. Ten questions a round, shuffled
 * every time, answered out loud.
 *
 * There is no score and no wrong answer, so nothing is saved —
 * not on the server, not on the device. Sound is synthesized,
 * default ON, with the same toggle storage as the wheel tools.
 */

const CARD_COLOURS = [
  { bg: '#e3f2fd', border: '#1e88e5' },
  { bg: '#fff3e0', border: '#fb8c00' },
  { bg: '#e8f5e9', border: '#43a047' },
  { bg: '#fce4ec', border: '#d81b60' },
  { bg: '#f3e5f5', border: '#8e24aa' },
]

export default function IceBreakerGame() {
  const [category, setCategory] = useState<IceBreakerCategory | 'all'>('all')
  const [round, setRound] = useState<IceBreakerQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  const [soundOn, setSoundOn] = useState(true)

  // First round is built on the client so the shuffle is fresh and
  // the server-rendered page stays identical for every visitor.
  useEffect(() => {
    setSoundOn(readSoundOn())
    setRound(buildIceBreakerRound('all'))
  }, [])

  const question = round[index]
  const colours = CARD_COLOURS[index % CARD_COLOURS.length]

  function startRound(nextCategory: IceBreakerCategory | 'all') {
    setCategory(nextCategory)
    setRound(buildIceBreakerRound(nextCategory))
    setIndex(0)
    setFinished(false)
    playEduSound('click', readSoundOn())
  }

  function next() {
    playEduSound('click', readSoundOn())
    if (index + 1 >= round.length) {
      setFinished(true)
      playEduSound('win', readSoundOn())
    } else {
      setIndex(index + 1)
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
      aria-label="Ice breaker questions picker"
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
        {ICE_BREAKER_CATEGORIES.map((c) => (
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
          <div
            aria-live="polite"
            style={{
              padding: '2rem 1.5rem',
              minHeight: '220px',
              borderRadius: '20px',
              border: `3px solid ${colours.border}`,
              background: colours.bg,
              color: '#263238',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: '3rem', marginBottom: '0.75rem' }} aria-hidden="true">
              {question.emoji}
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.4rem, 3.5vw, 2rem)',
                lineHeight: 1.35,
                margin: 0,
              }}
            >
              {question.text}
            </h2>
          </div>

          <p style={{ color: 'var(--color-text-secondary)', margin: '1.25rem 0 1rem' }}>
            {iceBreakerPromptLine(index)}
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
            {index + 1 >= round.length ? 'Finish round 🏁' : 'New question ➡️'}
          </button>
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
