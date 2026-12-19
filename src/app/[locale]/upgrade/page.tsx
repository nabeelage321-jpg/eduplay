import { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import UpgradePage from '@/components/upgrade/UpgradePage'

interface PageProps {
  params: Promise<{
    locale: string
  }>
}

export async function generateMetadata({ params: paramsPromise }: PageProps): Promise<Metadata> {
  const params = await paramsPromise
  return {
    title: 'Upgrade to Premium | EduPlay',
    description: 'Unlock unlimited activities, AI generations, and live games with EduPlay Premium',
    alternates: {
      canonical: `https://edplay.com/${params.locale}/upgrade`,
    },
  }
}

export default async function Page({ params: paramsPromise }: PageProps) {
  const params = await paramsPromise
  return <UpgradePage locale={params.locale} />
}
