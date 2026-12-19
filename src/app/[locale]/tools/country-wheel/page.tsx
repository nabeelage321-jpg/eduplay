import type { Metadata } from 'next'
import WheelTool from '@/components/tools/WheelTool'
import WheelToolPage, {
  wheelToolMetadata,
  type WheelToolConfig,
} from '@/components/tools/WheelToolPage'
import { COUNTRY_WHEEL_SEGMENTS } from '@/lib/wheel-tools'

// Country wheel tool (2026-12-19) — targets the "country wheel"
// classroom search intent: spin and the wheel fairly picks one of
// twenty-four countries, a starter for geography talk, map work and
// "where in the world?" games. Original copy and art, no invented
// statistics, nothing saved on the server.

export const revalidate = 604800

const CONFIG: WheelToolConfig = {
  slug: 'country-wheel',
  title: 'Country Wheel — Spin to Pick a Country',
  description:
    'Free country wheel for geography lessons. Tap spin and the wheel picks one of twenty-four countries at random — find it on the map, name its capital, start the discussion. No account needed.',
  h1: 'Country Wheel',
  intro:
    'Tap spin and let the wheel choose a country. Twenty-four countries from every continent, one fair random pick — then find it on the map, name its capital, or start a geography discussion wherever it lands.',
  breadcrumbLabel: 'Country Wheel',
  howToHeading: 'How to use the country wheel',
  howToSteps: [
    'Tap the big Spin button and watch the wheel turn.',
    'The pointer at the top shows the winning country when the wheel stops.',
    'Find the country on a map or globe, name its capital, or share one fact about it.',
    'Spin again for the next round. Every spin is a fresh, fair random pick.',
  ],
  faqHeading: 'Country wheel questions, answered',
  faq: [
    {
      question: 'Which countries are on the wheel?',
      answer:
        'Twenty-four countries spread across every continent, including Pakistan, India, China, Japan, Australia, Egypt, Kenya, France, Germany, the United Kingdom, Canada, the United States, Mexico, Brazil and New Zealand.',
    },
    {
      question: 'How does the country wheel pick a country?',
      answer:
        'Each spin chooses one of the twenty-four countries completely at random, then the wheel turns until that country stops under the pointer. Every country has the same chance on every spin.',
    },
    {
      question: 'Is the country wheel free for teachers?',
      answer:
        'Yes. The wheel is free to use in class, with no account needed and no fullscreen ad before play. That is a rule of EduPlay, not a setting.',
    },
    {
      question: 'Can I use it on a classroom screen or a phone?',
      answer:
        'Yes. The wheel and spin button are sized for classroom displays, tablets and phones, and the result is announced in large text so the whole class can see it.',
    },
    {
      question: 'Are my spins saved anywhere?',
      answer:
        'No. A spin lives only in your browser tab. Nothing about your spins is saved on our server.',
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

export default async function CountryWheelPage({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string }>
}) {
  const params = await paramsPromise
  return (
    <WheelToolPage config={CONFIG} locale={params.locale}>
      <WheelTool
        segments={COUNTRY_WHEEL_SEGMENTS}
        spinLabel="🌍 Spin the wheel"
        resultPrefix="The wheel picked"
        wheelLabel="A spinning wheel with twenty-four country names from every continent"
      />
    </WheelToolPage>
  )
}
