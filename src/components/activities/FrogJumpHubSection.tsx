'use client'

import { useState } from 'react'
import FrogJumpActivity from '@/components/activity-types/FrogJumpActivity'
import type { ActivityItem, SupportedLocale } from '@/types'

/**
 * The playable default Frog Jump game on the type hub
 * (/en/activities/frog-jump): a built-in set of ten gentle
 * starter questions so the frog game plays immediately, with no
 * database row needed. The questions are ordinary counting,
 * adding, and word questions written here; every answer is
 * different, so each round's two wrong lily pads can borrow
 * real answers from the set. Nothing is saved: the score shows
 * on this page only, and the game's best score stays on the
 * player's own device.
 */
export const FROG_JUMP_DEFAULT_ITEMS: ActivityItem[] = [
  { prompt: 'What is 2 + 6?', answer: '8' },
  { prompt: 'What is 5 + 5?', answer: '10' },
  { prompt: 'Count the stars: ⭐ ⭐ ⭐ ⭐ ⭐ ⭐ ⭐', answer: '7' },
  { prompt: 'What is 9 - 4?', answer: '5' },
  { prompt: 'What comes after 11?', answer: '12' },
  { prompt: 'Which word is a colour?', answer: 'Green' },
  { prompt: 'Which animal says “ribbit”?', answer: 'Frog' },
  { prompt: 'What is 3 + 3?', answer: '6' },
  { prompt: 'How many legs does a spider have?', answer: '8 legs' },
  { prompt: 'Which shape has 3 sides?', answer: 'Triangle' },
]

export default function FrogJumpHubSection({ locale }: { locale: string }) {
  const [lastScore, setLastScore] = useState<number | null>(null)
  return (
    <div>
      <FrogJumpActivity
        items={FROG_JUMP_DEFAULT_ITEMS}
        theme="kids"
        locale={(['en', 'ur', 'ar', 'hi', 'es', 'fr', 'bn', 'pt', 'ru', 'id', 'zh'].includes(locale) ? locale : 'en') as SupportedLocale}
        onComplete={(score) => setLastScore(score)}
      />
      {lastScore !== null && (
        <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '0.95rem', marginTop: '0.75rem' }}>
          You scored {lastScore} points. Play again, or make your own frog game below with your own questions.
        </p>
      )}
    </div>
  )
}
