import type { Metadata } from 'next'
import WheelTool from '@/components/tools/WheelTool'
import WheelToolPage, {
  wheelToolMetadata,
  type WheelToolConfig,
} from '@/components/tools/WheelToolPage'
import { COLOR_WHEEL_SEGMENTS } from '@/lib/wheel-tools'

// Colour wheel spinner tool (2026-12-19) — targets the "color wheel
// spinner" classroom search intent: a teacher or child spins and the
// wheel fairly picks one of twelve colours. Original copy and art,
// no invented statistics, nothing saved on the server.

export const revalidate = 604800

const CONFIG: WheelToolConfig = {
  slug: 'color-wheel-spinner',
  title: 'Color Wheel Spinner — Spin to Pick a Colour',
  description:
    'Free color wheel spinner for the classroom. Tap spin and the wheel picks one of twelve colours at random — perfect for art, games and fair choices. No account needed.',
  h1: 'Color Wheel Spinner',
  intro:
    'Tap spin and let the wheel choose a colour for you. Twelve bright colours, one fair random pick — great for art lessons, classroom games and settling “which colour first?” without arguments.',
  breadcrumbLabel: 'Color Wheel Spinner',
  howToHeading: 'How to use the color wheel spinner',
  howToSteps: [
    'Tap the big Spin button and watch the wheel turn.',
    'The pointer at the top shows the winning colour when the wheel stops.',
    'Use the colour for your drawing, your team, your turn order — whatever you are deciding.',
    'Spin again any time. Every spin is a fresh, fair random pick.',
  ],
  faqHeading: 'Color wheel spinner questions, answered',
  faq: [
    {
      question: 'How does the color wheel spinner pick a colour?',
      answer:
        'Each spin chooses one of the twelve colours completely at random, then the wheel turns until that colour stops under the pointer. Every colour has the same chance on every spin.',
    },
    {
      question: 'Is the color wheel spinner free?',
      answer:
        'Yes. The wheel is free to use, with no account needed and no fullscreen ad before play. That is a rule of EduPlay, not a setting.',
    },
    {
      question: 'Can I use it on a classroom screen or a phone?',
      answer:
        'Yes. The wheel and spin button are sized for classroom displays, tablets and phones, and the result is announced in large text so the whole class can see it.',
    },
    {
      question: 'Can I turn the sound off?',
      answer:
        'Yes. Tap the Sound button next to Spin to mute the ticking and winning sounds. Your choice is remembered on this device.',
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

export default async function ColorWheelSpinnerPage({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string }>
}) {
  const params = await paramsPromise
  return (
    <WheelToolPage config={CONFIG} locale={params.locale}>
      <WheelTool
        segments={COLOR_WHEEL_SEGMENTS}
        spinLabel="🎡 Spin the wheel"
        resultPrefix="The wheel picked"
        wheelLabel="A spinning wheel with twelve colours: red, orange, yellow, green, teal, blue, purple, pink, brown, grey, black and white"
      />
    </WheelToolPage>
  )
}
