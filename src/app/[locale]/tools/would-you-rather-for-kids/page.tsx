import type { Metadata } from 'next'
import WheelToolPage, {
  wheelToolMetadata,
  type WheelToolConfig,
} from '@/components/tools/WheelToolPage'
import WouldYouRatherGame from '@/components/tools/WouldYouRatherGame'
import { WYR_CATEGORIES, wyrQuestionsFor } from '@/lib/would-you-rather'

// Would You Rather for Kids (2026-12-19) — targets the "would you
// rather for kids" classroom search intent: silly either/or
// questions children answer out loud. Playable game at the top
// plus a readable example list for teachers who want questions to
// read from the board. All questions original, no invented
// statistics, nothing saved on the server.

export const revalidate = 604800

const CONFIG: WheelToolConfig = {
  slug: 'would-you-rather-for-kids',
  title: 'Would You Rather for Kids — 72 Silly Questions to Play',
  description:
    'Free would you rather questions for kids. Play ten shuffled questions about animals, food, superpowers and school fun, or read the example list aloud in class. No account needed.',
  h1: 'Would You Rather for Kids',
  intro:
    'Would you rather ride a friendly elephant or swim with dolphins? Tap your favourite, say why, and move to the next silly choice. Seventy-two kid-safe questions, shuffled fresh every round — perfect for classroom warm-ups, family time and rainy days.',
  breadcrumbLabel: 'Would You Rather for Kids',
  howToHeading: 'How to play would you rather',
  howToSteps: [
    'Pick a category — animals, food, superpowers, school and fun — or keep all questions mixed.',
    'Read the two choices out loud, then tap the card you like more.',
    'Say your reason in one sentence. There is no wrong answer, so every reason counts.',
    'Tap Next question and keep going. A round is ten questions, then shuffle for a fresh set.',
  ],
  faqHeading: 'Would you rather questions, answered',
  faq: [
    {
      question: 'What age are these would you rather questions for?',
      answer:
        'They are written for primary-school children. Every question is a simple, silly choice between two friendly options, with short words a young reader can manage and a picture on each card.',
    },
    {
      question: 'How many questions are there?',
      answer:
        'There are 72 questions in four categories: animals, food, superpowers, and school and fun. Each round shuffles ten of them, so rounds rarely repeat in the same order.',
    },
    {
      question: 'Is would you rather for kids free?',
      answer:
        'Yes. The game is free to use, with no account needed and no fullscreen ad before play. That is a rule of EduPlay, not a setting.',
    },
    {
      question: 'Can I use it with a whole class?',
      answer:
        'Yes. Show it on the classroom screen, read the question aloud, and let children vote by raising hands or moving to a side of the room. Then ask two or three children to explain their choice.',
    },
    {
      question: 'Are answers saved anywhere?',
      answer:
        'No. There is no score and no wrong answer, so nothing is saved on our server or on your device. A round lives only in your browser tab.',
    },
  ],
}

export async function generateMetadata({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const params = await paramsPromise
  return wheelToolMetadata(CONFIG, params.locale)
}

export default async function WouldYouRatherForKidsPage({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string }>
}) {
  const params = await paramsPromise
  const exampleGroups = WYR_CATEGORIES.filter((c) => c.id !== 'all').map((c) => ({
    ...c,
    questions: wyrQuestionsFor(c.id).slice(0, 6),
  }))

  return (
    <WheelToolPage config={CONFIG} locale={params.locale}>
      <WouldYouRatherGame />

      <section style={{ marginTop: '3rem' }} aria-labelledby="example-questions-heading">
        <h2
          id="example-questions-heading"
          style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '0.75rem' }}
        >
          Example would you rather questions for kids
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          Prefer to read questions aloud yourself? Here are six from each category.
          The game above shuffles all 72, so there is always a fresh round ready.
        </p>
        {exampleGroups.map((group) => (
          <div key={group.id} style={{ marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.6rem' }}>
              {group.emoji} {group.label}
            </h3>
            <ol style={{ fontSize: '1.05rem', lineHeight: 1.7, paddingLeft: '1.5rem', margin: 0 }}>
              {group.questions.map((q) => (
                <li key={q.a} style={{ marginBottom: '0.4rem' }}>
                  Would you rather {q.a.charAt(0).toLowerCase() + q.a.slice(1)}, or{' '}
                  {q.b.charAt(0).toLowerCase() + q.b.slice(1)}?
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <section
        style={{
          marginTop: '2.5rem',
          padding: '1.25rem 1.5rem',
          borderRadius: '16px',
          border: '2px solid var(--color-border, #e5e5e5)',
        }}
        aria-labelledby="teacher-note-heading"
      >
        <h2
          id="teacher-note-heading"
          style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: '0.6rem' }}
        >
          A note for teachers
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.65, margin: 0 }}>
          Would you rather works well as a five-minute speaking warm-up: every child
          can answer, and the interesting part is the reason. Try asking for one
          sentence beginning with “I would rather… because…”, then let a partner
          agree or disagree politely. The category chips let you match the questions
          to your lesson — animals for science, food for a healthy-eating talk,
          superpowers for story writing.
        </p>
      </section>
    </WheelToolPage>
  )
}
