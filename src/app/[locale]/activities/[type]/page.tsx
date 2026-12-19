import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { generatePageMetadata } from '@/lib/seo/metadata'
import { ACTIVITY_TYPES_SEED, getActivityTypeLabel } from '@/lib/supabase/seed/activity-types'
import { ALL_LOCALES } from '@/lib/seo/metadata'
import JsonLd from '@/components/seo/JsonLd'
import Breadcrumb from '@/components/seo/Breadcrumb'
import EmptyActivitiesCTA from '@/components/activities/EmptyActivitiesCTA'
import FrogJumpHubSection from '@/components/activities/FrogJumpHubSection'
import { generateWebPageSchema } from '@/lib/seo/schema'
import { fetchProgrammaticActivities, isIndexable } from '@/lib/seo/programmatic'

// ─── Frog Jump hub (type 66, "frog game" landing) ─────────────────────────────
// The frog hub carries a playable built-in game, a how-to-play
// section, and the FAQ below, so it is a real content page even
// before any frog games exist in the database. Other hubs keep
// the generic template untouched. The FAQ text here is the
// single source for both the visible section and the FAQPage
// schema, so the two always match.
const FROG_JUMP_FAQ = [
  {
    question: 'How do you play the frog game?',
    answer:
      'Read the question at the top of the pond, then tap the lily pad that carries the right answer. The frog hops across, lands on the pad, and collects a star. You can also press 1, 2, or 3, or use the left, down, and right arrow keys. One tap is the whole control scheme, so little kids can play it on a phone, tablet, or computer.',
  },
  {
    question: 'Is the frog game free?',
    answer:
      'Yes. Frog Jump on EduPlay is completely free to play, with no adverts before or during the game and no sign-up needed to play the game on this page.',
  },
  {
    question: 'What happens if the frog lands on the wrong lily pad?',
    answer:
      'The pad sinks with a gentle splash and a sleepy crocodile snout pops up to say hello — it never bites. You lose 1 of your 3 lives, the pad stays sunk so you remember, and the frog hops back to try another pad. The round goes on, so one wrong hop never ends the game.',
  },
  {
    question: 'Can teachers make their own frog game with their own questions?',
    answer:
      'Yes. Tap “Make a Frog Jump game” on this page and add your own questions and answers for any subject or grade — maths, English, science, or anything else. The pond, lily pads, and wrong answers are built for you from your question list.',
  },
  {
    question: 'What ages is the frog game for?',
    answer:
      'The starter game on this page uses gentle counting, adding, and word questions for young children. Because teachers can add their own questions, the same frog game works for older children too — the pond stays friendly while the questions grow with the class.',
  },
]


// ─── Weak-keyword target hubs (SEO/AEO batch 2026-12-19) ─────────────────────
// Educaplay ranks weakly (positions 7-10) for "fill in the blank",
// "unscramble me", and map-quiz searches. These three hubs get the
// same treatment as the frog hub: keyword-true title and H1, a
// short how-to-play section, related-hub links, and a 5-question
// FAQ whose single source array feeds both the visible section
// and the FAQPage schema. Every other hub keeps the generic
// template untouched, and the indexability rule (real games in
// the database) is unchanged for these hubs.
interface TargetHubSeo {
  title: string
  description: string
  keywords: string
  h1: string
  heroText: string
  howToHeading: string
  howToSteps: string[]
  howToNote: string
  faqHeading: string
  faq: { question: string; answer: string }[]
  related: { slug: string; anchor: string }[]
}

const TARGET_HUB_SEO: Record<string, TargetHubSeo> = {
  'fill-blank': {
    title: 'Fill in the Blank Games — Free Online | EduPlay',
    description:
      'Play free fill in the blank games online: read the sentence, type or tap the missing word, and score points. No adverts and no sign-up to play — and teachers can make their own fill in the blank game in minutes.',
    keywords:
      'fill in the blank, fill in the blank games, fill in the blanks, complete the sentence game, missing word game, free fill in the blank for kids',
    h1: 'Fill in the Blank — Complete the Sentence',
    heroText:
      'Read the sentence, work out the missing word, and fill in the blank to score. Play a ready-made game below, or make your own fill in the blank game with your own sentences — free, with no adverts.',
    howToHeading: 'How to play Fill in the Blank',
    howToSteps: [
      'Read the sentence and look at the blank — for example, “The cat sat on the ___.”',
      'Type the missing word, or tap one of the answer choices when they are shown.',
      'A right word scores points and moves you to the next sentence.',
      'A wrong word does not end the game — read the sentence again and have another go.',
      'Finish every sentence to see your score at the end.',
    ],
    howToNote:
      'Teachers can turn any word list or chapter into a fill in the blank game: write the sentences, mark the missing word, and the game is ready for the class. It works for English grammar, vocabulary, science facts, and any other subject or grade, and results are never saved on the server.',
    faqHeading: 'Fill in the blank questions, answered',
    faq: [
      {
        question: 'How do you play a fill in the blank game?',
        answer:
          'Each round shows a sentence with one word missing. Read the whole sentence, think about which word makes it correct, then type that word or tap it from the choices. Right answers score points, and you can try again after a wrong one, so the game keeps moving.',
      },
      {
        question: 'Is the fill in the blank game free?',
        answer:
          'Yes. Fill in the Blank games on EduPlay are completely free to play, with no adverts before or during the game and no sign-up needed to play.',
      },
      {
        question: 'What is the difference between Fill in the Blank and Missing Word?',
        answer:
          'In Fill in the Blank you type the missing word yourself, which practises spelling as well as meaning. In Missing Word you choose the correct word from options, which is gentler for younger children. Both games live on EduPlay, so a teacher can pick the level that fits the class.',
      },
      {
        question: 'Can teachers make their own fill in the blank game?',
        answer:
          'Yes. Tap “Make a Fill in the Blank game” on this page, add your own sentences and missing words for any subject or grade, and share the game with your class. No questions need to be written by hand for a ready-made game — those are already below.',
      },
      {
        question: 'What ages are fill in the blank games for?',
        answer:
          'Young children can start with simple sentences and answer choices, while older students can type answers for grammar, vocabulary, and exam-style sentences. Because teachers choose the sentences, the same game type grows with the class.',
      },
    ],
    related: [
      { slug: 'missing-word', anchor: 'Missing Word games with answer choices' },
      { slug: 'unjumble', anchor: 'Unjumble games that rebuild whole sentences' },
      { slug: 'quiz', anchor: 'free quiz games for any subject' },
    ],
  },
  anagram: {
    title: 'Unscramble Words — Free Anagram Game | EduPlay',
    description:
      'Unscramble the letters to form the word in this free anagram game online. Tap the letters into place, use a hint when you are stuck, and score points — no adverts, no sign-up, and teachers can make their own word list.',
    keywords:
      'unscramble, unscramble me, anagram game, unscramble the word, word scramble game, free anagram game for kids',
    h1: 'Unscramble the Word — Free Anagram Game',
    heroText:
      'The letters are all mixed up — can you unscramble them into the right word? Play a ready-made anagram game below, or make your own with your own word list. Free, with no adverts.',
    howToHeading: 'How to play the unscramble game',
    howToSteps: [
      'Look at the mixed-up letters and the clue — for example, T-A-C with a picture or hint about a pet.',
      'Tap the letters in the right order to build the word in the slots.',
      'Stuck? Use the hint and one letter is revealed in its correct place.',
      'A wrong word simply shuffles the letters again — no life is lost, so keep trying.',
      'Unscramble every word in the set to finish and see your score.',
    ],
    howToNote:
      'Teachers can turn any spelling or vocabulary list into an unscramble game: add the words, and the letters are mixed up for you. It suits phonics practice, weekly spellings, and new vocabulary in any subject, and results are never saved on the server.',
    faqHeading: 'Unscramble and anagram questions, answered',
    faq: [
      {
        question: 'How do you play an unscramble game?',
        answer:
          'You are shown the letters of a word in the wrong order. Tap the letters one by one in the order that spells the word, using the clue to help you. When the word is right you score points and move to the next one.',
      },
      {
        question: 'Is the anagram game free?',
        answer:
          'Yes. Anagram games on EduPlay are completely free to play, with no adverts before or during the game and no sign-up needed to play.',
      },
      {
        question: 'What happens if I unscramble the letters into the wrong word?',
        answer:
          'Nothing bad — the letters shuffle again and you try once more. There is no life to lose in this game, and the hint button can reveal one letter in its correct place whenever you are stuck.',
      },
      {
        question: 'Can teachers make their own unscramble game?',
        answer:
          'Yes. Tap “Make an Anagram game” on this page and add your own words for spelling practice, phonics, or vocabulary in any subject or grade. The game mixes the letters up for the class automatically.',
      },
      {
        question: 'What is the difference between Anagram and Unjumble?',
        answer:
          'Anagram unscrambles the letters inside one word. Unjumble rearranges whole words to rebuild a correct sentence. Both are free on EduPlay, so letter practice and sentence practice sit side by side.',
      },
    ],
    related: [
      { slug: 'unjumble', anchor: 'Unjumble games for whole sentences' },
      { slug: 'wordsearch', anchor: 'free word search games' },
      { slug: 'hangman', anchor: 'Hangman word games' },
    ],
  },
  'map-quiz': {
    title: 'Map Quiz — Free Geography Map Games | EduPlay',
    description:
      'Play free map quiz games online: the game names a place and you tap where it is on the map. Score points for every place you find — no adverts, no sign-up, and teachers can build a map quiz for their own lesson.',
    keywords:
      'map quiz, geography map quiz, map games for kids, find it on the map, free map quiz online, countries map quiz',
    h1: 'Map Quiz — Find It on the Map',
    heroText:
      'The game names a place — can you tap exactly where it is on the map? Play a ready-made map quiz below, or make your own for your geography lesson. Free, with no adverts.',
    howToHeading: 'How to play the map quiz',
    howToSteps: [
      'Read the name of the place the game asks for — for example, “Where is the capital city?”',
      'Tap the spot on the map where you think that place is. There is no typing, just one tap.',
      'A tap close to the real point counts as correct and scores points.',
      'A tap too far away shows you how far off you were, so you learn the map as you play.',
      'Find every place in the set to finish and see your score out of 100.',
    ],
    howToNote:
      'Teachers can build a map quiz around their own lesson — countries, capitals, rivers, landmarks, or places in the local area — by marking the points on the map. Students just tap to answer, on a phone, tablet, or computer, and results are never saved on the server.',
    faqHeading: 'Map quiz questions, answered',
    faq: [
      {
        question: 'How do you play a map quiz?',
        answer:
          'The game names one place at a time and shows you a map. Tap where you believe that place is. A tap near the real point scores, and the game then asks for the next place until the set is finished.',
      },
      {
        question: 'Is the map quiz free?',
        answer:
          'Yes. Map Quiz games on EduPlay are completely free to play, with no adverts before or during the game and no sign-up needed to play.',
      },
      {
        question: 'Do I have to type the names of places?',
        answer:
          'No. The game gives you the name and you answer with one tap on the map, so spelling never gets in the way of learning geography. That makes it friendly for younger children and for quick class warm-ups.',
      },
      {
        question: 'Can teachers make their own map quiz?',
        answer:
          'Yes. Tap “Make a Map Quiz game” on this page, mark the points your class is learning — countries, capitals, rivers, or local landmarks — and share the game. Students tap the map to answer each one.',
      },
      {
        question: 'What ages are map quiz games for?',
        answer:
          'Young children can find big, familiar places on a simple map, while older students can hunt for capitals, rivers, and landmarks. Because teachers choose the points, the same map quiz type fits many grades.',
      },
    ],
    related: [
      { slug: 'quiz', anchor: 'free quiz games for any subject' },
      { slug: 'true-false', anchor: 'True or False games' },
      { slug: 'labelled-diagram', anchor: 'labelled diagram games for science and geography' },
    ],
  },
}

// ─── Static params: 20 types × 11 locales ────────────────────────────────────

export async function generateStaticParams() {
  const locale = 'en'
  return ACTIVITY_TYPES_SEED.map((actType) => ({
    locale,
    type: actType.slug,
  }))
}

export const dynamicParams = true
export const revalidate = 604800

// ─── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string; type: string }>
}): Promise<Metadata> {
  const params = await paramsPromise
  const actType = ACTIVITY_TYPES_SEED.find((t) => t.slug === params.type)
  if (!actType) return {}

  const typeLabel = getActivityTypeLabel(actType, params.locale)

  // SEO batch 2026-10-30: index only when real games of this type exist;
  // description comes from real games, never invented copy.
  const { activities, count } = await fetchProgrammaticActivities({
    typeSlug: params.type,
    limit: 100,
  })
  const base = generatePageMetadata({
    template: 'T1',
    locale: params.locale,
    type: params.type,
    typeLabel,
  })
  // Frog Jump hub: a playable game, how-to-play, and FAQ live on
  // the page itself, so it is indexable on its own real content
  // even while the database count is still zero.
  if (params.type === 'frog-jump') {
    const title = 'Frog Game — Free Frog Jump Game for Kids | EduPlay'
    const description =
      'Play the free frog game online: help the frog hop across the pond onto the lily pad with the right answer and collect stars. No adverts, no sign-up — and teachers can make their own frog game with their own questions.'
    return {
      ...base,
      title,
      description,
      keywords: 'frog game, frog jump game, free frog game for kids, frog game online, lily pad game, frog maths game',
      openGraph: { ...base.openGraph, title, description },
      twitter: { ...base.twitter, title, description },
      robots: { index: true, follow: true },
    }
  }
  const targetHub = TARGET_HUB_SEO[params.type]
  if (targetHub) {
    return {
      ...base,
      title: targetHub.title,
      description: targetHub.description,
      keywords: targetHub.keywords,
      openGraph: { ...base.openGraph, title: targetHub.title, description: targetHub.description },
      twitter: { ...base.twitter, title: targetHub.title, description: targetHub.description },
      robots: { index: isIndexable(count), follow: true },
    }
  }
  if (!isIndexable(count)) {
    return { ...base, robots: { index: false, follow: true } }
  }
  const realDescription = activities
    .slice(0, 3)
    .map((a) => (a.description ? `${a.title}: ${a.description}` : a.title))
    .join(' ')
  return {
    ...base,
    description: realDescription,
    openGraph: { ...base.openGraph, description: realDescription },
    twitter: { ...base.twitter, description: realDescription },
    robots: { index: true, follow: true },
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function ActivityTypeHubPage({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string; type: string }>
}) {
  const params = await paramsPromise
  const actType = ACTIVITY_TYPES_SEED.find((t) => t.slug === params.type)
  if (!actType) notFound()

  const typeLabel = getActivityTypeLabel(actType, params.locale)
  const pageUrl = `${process.env.NEXT_PUBLIC_BASE_URL ?? 'https://eduplay-self.vercel.app'}/${params.locale}/activities/${params.type}`
  const { activities, count } = await fetchProgrammaticActivities({
    typeSlug: params.type,
    limit: 100,
  })

  const jsonLd = generateWebPageSchema({
    url: pageUrl,
    name: `Free ${typeLabel} maker for teachers | EduPlay`,
    description: `Create and play free ${typeLabel} activities for any subject or grade on EduPlay.`,
    locale: params.locale,
  })

  const targetHub = TARGET_HUB_SEO[params.type]
  const faqJsonLd = targetHub
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: targetHub.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      }
    : params.type === 'frog-jump'
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FROG_JUMP_FAQ.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        }
      : null

  return (
    <>
      <JsonLd data={jsonLd} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}

      <main
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '1.5rem 1rem',
          color: 'var(--color-text-primary)',
        }}
      >
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Home', href: `/${params.locale}` },
            { label: 'Activities', href: `/${params.locale}/activities` },
            { label: typeLabel },
          ]}
        />

        {/* Hero */}
        <section
          style={{
            textAlign: 'center',
            padding: '3rem 1rem',
            background: 'var(--gradient-hero)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '2rem',
          }}
          aria-labelledby="hero-heading"
        >
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }} aria-hidden="true">
            {actType.icon}
          </div>
          <h1
            id="hero-heading"
            style={{
              fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
              fontFamily: 'var(--font-display)',
              color: 'var(--color-text-primary)',
              marginBottom: '1rem',
            }}
          >
            {params.type === 'frog-jump'
              ? 'Frog Game — Help the Frog Hop Across the Pond'
              : targetHub
                ? targetHub.h1
                : `Free ${typeLabel} Activities for Teachers`}
          </h1>
          <p
            style={{
              fontSize: '1.125rem',
              color: 'var(--color-text-secondary)',
              maxWidth: '600px',
              margin: '0 auto 1.5rem',
            }}
          >
            {params.type === 'frog-jump'
              ? 'Play the free frog game right here: read the question, tap the lily pad with the right answer, and collect a star for every crossing. No adverts and no sign-up — or make your own frog game with your own questions in minutes.'
              : targetHub
                ? targetHub.heroText
                : `${actType.description_en}. Browse the ${typeLabel.toLowerCase()}s below or create your own in minutes — completely free.`}
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href={`/${params.locale}/create?type=${params.type}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.5rem',
                background: 'var(--gradient-btn)',
                color: '#fff',
                borderRadius: 'var(--radius)',
                textDecoration: 'none',
                fontWeight: 600,
              }}
              aria-label={`Make a ${typeLabel} game`}
            >
              + Make a {typeLabel} game
            </a>
            <a
              href={`/${params.locale}/activities`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.75rem 1.5rem',
                background: 'var(--color-surface)',
                color: 'var(--color-primary)',
                borderRadius: 'var(--radius)',
                textDecoration: 'none',
                fontWeight: 600,
                border: '2px solid var(--color-primary)',
              }}
            >
              Browse all activities
            </a>
          </div>
        </section>

        {params.type === 'frog-jump' ? (
          <>
            <section aria-labelledby="frog-play-heading" style={{ marginBottom: '2rem' }}>
              <h2
                id="frog-play-heading"
                style={{
                  fontSize: '1.5rem',
                  fontFamily: 'var(--font-display)',
                  marginBottom: '0.5rem',
                  color: 'var(--color-text-primary)',
                }}
              >
                Play the frog game now
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                Ten gentle starter questions — counting, adding, and words. Tap Start, read
                each question, and tap the lily pad with the right answer. Your best score is
                kept on this device only.
              </p>
              <div
                style={{
                  background: 'var(--color-surface)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <FrogJumpHubSection locale={params.locale} />
              </div>
            </section>

            <section aria-labelledby="frog-howto-heading" style={{ marginBottom: '2rem' }}>
              <h2
                id="frog-howto-heading"
                style={{
                  fontSize: '1.5rem',
                  fontFamily: 'var(--font-display)',
                  marginBottom: '0.75rem',
                  color: 'var(--color-text-primary)',
                }}
              >
                How to play Frog Jump
              </h2>
              <ol style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, paddingLeft: '1.25rem', margin: 0 }}>
                <li>Read the question at the top of the pond — for example, “What is 2 + 6?”</li>
                <li>Tap the lily pad that carries the right answer (8), or press 1, 2, or 3, or use the arrow keys. The big buttons under the pond work too.</li>
                <li>The frog hops across, lands on the pad, and collects a star worth 10 points.</li>
                <li>Land on a wrong pad and it sinks with a gentle splash: you lose 1 of your 3 lives, the pad stays sunk, and the frog hops back so you can try another pad.</li>
                <li>Cross all 10 ponds to finish. Rounds 1 to 3 are Pond 1, rounds 4 to 7 are Pond 2, and rounds 8 to 10 are Pond 3 — later ponds have more reeds and drifting pads, but the rules never change.</li>
              </ol>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginTop: '0.75rem' }}>
                Teachers can turn any question list into a frog game: add questions and answers
                for maths, English, science, or any subject and grade, and the pond and wrong
                lily pads are built for you. The game is ad-free, and results are never saved
                on the server — a child&apos;s best score stays on their own device.
              </p>
            </section>

            <section aria-labelledby="frog-faq-heading" style={{ marginBottom: '2rem' }}>
              <h2
                id="frog-faq-heading"
                style={{
                  fontSize: '1.5rem',
                  fontFamily: 'var(--font-display)',
                  marginBottom: '0.75rem',
                  color: 'var(--color-text-primary)',
                }}
              >
                Frog game questions, answered
              </h2>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {FROG_JUMP_FAQ.map((item) => (
                  <div
                    key={item.question}
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 'var(--radius)',
                      border: '1px solid var(--color-border)',
                      padding: '1rem 1.25rem',
                    }}
                  >
                    <h3 style={{ fontSize: '1.05rem', fontFamily: 'var(--font-display)', margin: '0 0 0.4rem', color: 'var(--color-text-primary)' }}>
                      {item.question}
                    </h3>
                    <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.65, margin: 0 }}>
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : null}

        {targetHub ? (
          <>
            <section aria-labelledby="hub-howto-heading" style={{ marginBottom: '2rem' }}>
              <h2
                id="hub-howto-heading"
                style={{
                  fontSize: '1.5rem',
                  fontFamily: 'var(--font-display)',
                  marginBottom: '0.75rem',
                  color: 'var(--color-text-primary)',
                }}
              >
                {targetHub.howToHeading}
              </h2>
              <ol style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, paddingLeft: '1.25rem', margin: 0 }}>
                {targetHub.howToSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginTop: '0.75rem' }}>
                {targetHub.howToNote}
              </p>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginTop: '0.75rem' }}>
                You might also like{' '}
                {targetHub.related.map((rel, i) => (
                  <span key={rel.slug}>
                    {i > 0 ? (i === targetHub.related.length - 1 ? ' and ' : ', ') : ''}
                    <a href={`/${params.locale}/activities/${rel.slug}`} style={{ color: 'var(--color-primary)' }}>
                      {rel.anchor}
                    </a>
                  </span>
                ))}
                .
              </p>
            </section>

            <section aria-labelledby="hub-faq-heading" style={{ marginBottom: '2rem' }}>
              <h2
                id="hub-faq-heading"
                style={{
                  fontSize: '1.5rem',
                  fontFamily: 'var(--font-display)',
                  marginBottom: '0.75rem',
                  color: 'var(--color-text-primary)',
                }}
              >
                {targetHub.faqHeading}
              </h2>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {targetHub.faq.map((item) => (
                  <div
                    key={item.question}
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 'var(--radius)',
                      border: '1px solid var(--color-border)',
                      padding: '1rem 1.25rem',
                    }}
                  >
                    <h3 style={{ fontSize: '1.05rem', fontFamily: 'var(--font-display)', margin: '0 0 0.4rem', color: 'var(--color-text-primary)' }}>
                      {item.question}
                    </h3>
                    <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.65, margin: 0 }}>
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : null}

        {/* Stats bar — hidden on the frog hub, whose playable
            game above is the real content; a zero count there
            would read as an empty page. */}
        {params.type !== 'frog-jump' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem',
          }}
          role="list"
          aria-label="Activity statistics"
        >
          {[
            { label: `${typeLabel}s available`, value: count.toLocaleString() },
            { label: 'Subjects with this type', value: '15' },
            { label: 'Grade levels', value: '14' },
            { label: 'Shown on this page', value: String(activities.length) },
          ].map((stat) => (
            <div
              key={stat.label}
              role="listitem"
              style={{
                background: 'var(--color-surface)',
                borderRadius: 'var(--radius)',
                padding: '1.25rem',
                textAlign: 'center',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                style={{
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                  fontFamily: 'var(--font-display)',
                }}
              >
                {stat.value}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
        ) : null}

        <section aria-labelledby="activities-heading">
          <h2
            id="activities-heading"
            style={{
              fontSize: '1.5rem',
              fontFamily: 'var(--font-display)',
              marginBottom: '1rem',
              color: 'var(--color-text-primary)',
            }}
          >
            Featured {typeLabel}s
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '1rem',
            }}
            aria-label={`${typeLabel} activities grid`}
          >
            {activities.length > 0 ? (
              activities.map((activity) => (
                <a
                  key={activity.id}
                  href={`/${params.locale}/activity/${activity.id}`}
                  style={{
                    display: 'block',
                    padding: '1rem',
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius)',
                    textDecoration: 'none',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>{activity.title}</h3>
                  {activity.description ? (
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                      {activity.description}
                    </p>
                  ) : null}
                  <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                    {activity.subject} · {activity.grade} · {activity.type}
                  </span>
                </a>
              ))
            ) : (
              <EmptyActivitiesCTA locale={params.locale} typeSlug={params.type} typeLabel={typeLabel} />
            )}
          </div>
        </section>

        {/* Related activity types */}
        <section
          style={{ marginTop: '3rem' }}
          aria-labelledby="related-types-heading"
        >
          <h2
            id="related-types-heading"
            style={{
              fontSize: '1.25rem',
              fontFamily: 'var(--font-display)',
              marginBottom: '1rem',
              color: 'var(--color-text-primary)',
            }}
          >
            Other activity types you might like
          </h2>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
            role="list"
          >
            {ACTIVITY_TYPES_SEED.filter((t) => t.slug !== params.type)
              .slice(0, 8)
              .map((t) => (
                <a
                  key={t.slug}
                  href={`/${params.locale}/activities/${t.slug}`}
                  role="listitem"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    padding: '0.5rem 0.875rem',
                    background: 'var(--color-surface-alt)',
                    color: 'var(--color-text-primary)',
                    borderRadius: 'var(--radius)',
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <span aria-hidden="true">{t.icon}</span>
                  {getActivityTypeLabel(t, params.locale)}
                </a>
              ))}
          </div>
        </section>
      </main>
    </>
  )
}
