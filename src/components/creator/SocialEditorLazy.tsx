'use client'

import dynamic from 'next/dynamic'

// Next 15: `ssr: false` with next/dynamic is only allowed inside a
// Client Component, so the lazy load lives here and the server page
// imports this wrapper. Behaviour unchanged: the editor only loads
// when the page opens.
const SocialEditorClient = dynamic(() => import('./SocialEditorClient'), { ssr: false })

export default function SocialEditorLazy({ locale }: { locale: string }) {
  return <SocialEditorClient locale={locale} />
}
