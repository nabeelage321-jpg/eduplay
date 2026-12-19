import { Suspense } from 'react'
import { BrowseClient } from './BrowseClient'

export const metadata = {
  title: 'Browse Educational Games | EduPlay',
  description: 'Browse and play interactive educational games for all grades',
}

export default async function BrowsePage({ params: paramsPromise }: { params: Promise<{ locale: string }> }) {
  const params = await paramsPromise
  return (
    <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>Loading games…</div>}>
      <BrowseClient locale={params.locale} />
    </Suspense>
  )
}
