import type React from 'react'
// src/app/[locale]/join/page.tsx

import type { Metadata } from 'next'
import JoinGameScreen from '@/components/game/JoinGameScreen'

interface JoinPageProps {
  params: Promise<{
    locale: string
  }>
}

export const metadata: Metadata = {
  title: 'Join Game | EduPlay',
  description: 'Join an EduPlay game with a room code',
}

export default async function JoinPage({ params: paramsPromise }: JoinPageProps): Promise<React.JSX.Element> {
  const params = await paramsPromise
  const { locale } = params

  return (
    <div
      className="min-h-screen"
      style={{ background: 'var(--color-background)' }}
      role="main"
    >
      <JoinGameScreen locale={locale} />
    </div>
  )
}
