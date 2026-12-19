import type { Metadata } from 'next'
import WheelTool from '@/components/tools/WheelTool'
import WheelToolPage, {
  wheelToolMetadata,
  type WheelToolConfig,
} from '@/components/tools/WheelToolPage'

// Random name picker tool (2026-12-19) — the teacher side of the
// random-wheel intent: type class names, spin, and the wheel fairly
// picks one student. Names never leave the device and nothing is
// saved on the server, which the page says plainly. Original copy
// and art, no invented statistics.

export const revalidate = 604800

const CONFIG: WheelToolConfig = {
  slug: 'random-name-picker',
  title: 'Random Name Picker — Spin to Pick a Student',
  description:
    'Free random name picker wheel for teachers. Type your class names, tap spin, and the wheel fairly picks one student. Names stay on your device — nothing is saved on our server.',
  h1: 'Random Name Picker',
  intro:
    'Type your class names, tap spin, and let the wheel fairly pick one student — for answering questions, choosing a helper, or deciding who goes first. No hands-up arguments, just one fair random pick.',
  breadcrumbLabel: 'Random Name Picker',
  howToHeading: 'How to use the random name picker',
  howToSteps: [
    'Type or paste your class names in the box, one name per line (up to 40 names).',
    'Tap the big Spin button and watch the wheel turn.',
    'The pointer at the top shows the picked name when the wheel stops.',
    'Spin again for the next pick. Every spin is a fresh, fair random choice.',
  ],
  faqHeading: 'Random name picker questions, answered',
  faq: [
    {
      question: 'Are the names I type saved anywhere?',
      answer:
        'No. Names you type stay in your browser tab on this device. They are never sent to or saved on our server, and they disappear when you close the tab.',
    },
    {
      question: 'How many names can I add?',
      answer:
        'Up to 40 names, one per line. Commas work as separators too, so a pasted class list usually works as it is.',
    },
    {
      question: 'Is the pick really random and fair?',
      answer:
        'Yes. Each spin chooses one name completely at random, then the wheel turns until that name stops under the pointer. Every name has the same chance on every spin.',
    },
    {
      question: 'Is the random name picker free?',
      answer:
        'Yes. The wheel is free to use in class, with no account needed and no fullscreen ad before play. That is a rule of EduPlay, not a setting.',
    },
    {
      question: 'Can two students with the same name both be on the wheel?',
      answer:
        'Yes. Duplicate names are kept as separate slices, so two students who share a name each get their own fair chance.',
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

export default async function RandomNamePickerPage({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string }>
}) {
  const params = await paramsPromise
  return (
    <WheelToolPage config={CONFIG} locale={params.locale}>
      <WheelTool
        editableNames
        spinLabel="🎡 Spin the wheel"
        resultPrefix="The wheel picked"
        wheelLabel="A spinning wheel with the class names you typed"
      />
    </WheelToolPage>
  )
}
