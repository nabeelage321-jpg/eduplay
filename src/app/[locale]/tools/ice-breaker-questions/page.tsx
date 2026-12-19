import type { Metadata } from 'next'
import WheelToolPage, {
  wheelToolMetadata,
  type WheelToolConfig,
} from '@/components/tools/WheelToolPage'
import IceBreakerGame from '@/components/tools/IceBreakerGame'
import {
  ICE_BREAKER_CATEGORIES,
  iceBreakerQuestionsFor,
} from '@/lib/ice-breaker-questions'

// Ice Breaker Questions (2026-12-19) — targets the "ice breaker
// questions" classroom search intent: friendly questions that get
// children talking at the start of a lesson or a new term.
// Playable picker at the top plus a readable example list for
// teachers who want questions to read from the board or print.
// All questions original, no invented statistics, nothing saved
// on the server.

export const revalidate = 604800

const CONFIG: WheelToolConfig = {
  slug: 'ice-breaker-questions',
  title: 'Ice Breaker Questions — 90 Fun Questions for Kids & Class',
  description:
    'Free ice breaker questions for kids and classrooms. Pick a shuffled question about favourites, silly ideas, school and dreams, or read the example list aloud. No account needed.',
  h1: 'Ice Breaker Questions',
  intro:
    'What food could you happily eat every single day? Tap for a fresh question, answer out loud in one sentence, and pass it to a friend. Ninety kid-safe ice breaker questions, shuffled every round — perfect for morning meetings, the first day of term and speaking practice.',
  breadcrumbLabel: 'Ice Breaker Questions',
  howToHeading: 'How to use these ice breaker questions',
  howToSteps: [
    'Pick a category — get to know you, funny and silly, school and learning, dreams, or quick this-or-that — or keep all questions mixed.',
    'Read the question on the card out loud, then answer it in one sentence.',
    'Ask a partner the same question and listen to their answer. There is no wrong answer.',
    'Tap New question and keep going. A round is ten questions, then shuffle for a fresh set.',
  ],
  faqHeading: 'Ice breaker questions, answered',
  faq: [
    {
      question: 'What are ice breaker questions?',
      answer:
        'They are short, friendly questions that help people start talking and feel comfortable in a group. In a classroom they work well at the start of a lesson, in a morning meeting, or on the first day with a new class.',
    },
    {
      question: 'How many questions are there?',
      answer:
        'There are 90 questions in five categories: get to know you, funny and silly, school and learning, dreams and imagination, and quick this-or-that. Each round shuffles ten of them, so rounds rarely repeat in the same order.',
    },
    {
      question: 'What age are these ice breaker questions for?',
      answer:
        'They are written for primary-school children. Every question is simple and positive, with short words a young reader can manage, and each one can be answered in a single sentence.',
    },
    {
      question: 'Can I use them with a whole class?',
      answer:
        'Yes. Show a question on the classroom screen, read it aloud, and let children answer a partner first, then share a few answers with the class. The example list below is handy if you prefer to read questions from the board or print them.',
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

export default async function IceBreakerQuestionsPage({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string }>
}) {
  const params = await paramsPromise
  const exampleGroups = ICE_BREAKER_CATEGORIES.filter((c) => c.id !== 'all').map((c) => ({
    ...c,
    questions: iceBreakerQuestionsFor(c.id).slice(0, 6),
  }))

  return (
    <WheelToolPage config={CONFIG} locale={params.locale}>
      <IceBreakerGame />

      <section style={{ marginTop: '3rem' }} aria-labelledby="example-questions-heading">
        <h2
          id="example-questions-heading"
          style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '0.75rem' }}
        >
          Example ice breaker questions to read aloud
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          Prefer to read questions yourself, or print a list for the classroom wall?
          Here are six from each category. The picker above shuffles all 90, so there
          is always a fresh round ready.
        </p>
        {exampleGroups.map((group) => (
          <div key={group.id} style={{ marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.6rem' }}>
              {group.emoji} {group.label}
            </h3>
            <ol style={{ fontSize: '1.05rem', lineHeight: 1.7, paddingLeft: '1.5rem', margin: 0 }}>
              {group.questions.map((q) => (
                <li key={q.text} style={{ marginBottom: '0.4rem' }}>
                  {q.text}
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
          Ice breaker questions earn their keep in the first five minutes: they settle
          a class, give every child a successful speaking turn, and surface interests
          you can use in later lessons. In a morning meeting, try one question a day
          with partner talk first, so shy speakers rehearse before sharing. For
          speaking practice, ask for a full sentence plus a reason — “My favourite
          season is winter because…” — and let children interview each other with the
          get-to-know-you questions. When the class wants a sillier round, our{' '}
          <a href={`/${params.locale}/tools/would-you-rather-for-kids`}>
            would you rather questions for kids
          </a>{' '}
          make a good next step.
        </p>
      </section>
    </WheelToolPage>
  )
}
