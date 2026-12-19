'use client'

import dynamic from 'next/dynamic'
import type { SupportedLocale } from '@/types'

// Next 15: `ssr: false` with next/dynamic is only allowed inside a
// Client Component, so the lazy load lives here and the server page
// imports this wrapper. Behaviour unchanged: the video box only
// loads when the page opens.
const VideoToGameClient = dynamic(() => import('./VideoToGameClient'), { ssr: false })

export default function VideoToGameLazy({ locale }: { locale: SupportedLocale }) {
  return <VideoToGameClient locale={locale} />
}
