import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import type { SupportedLocale } from '@/types'
import { RTL_LOCALES } from '@/types'
import AuthProvider from '@/components/auth/AuthProvider'
import HelperMascot from '@/components/home/v0/HelperMascot'
import '@/styles/globals.css'

const locales: SupportedLocale[] = [
  'en', 'ur', 'ar', 'hi', 'es', 'fr', 'bn', 'pt', 'ru', 'id', 'zh'
]

interface RootLayoutProps {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export async function generateMetadata({
  params: paramsPromise
}: RootLayoutProps): Promise<Metadata> {
  const { locale } = await paramsPromise
  const t = await getTranslations({ locale, namespace: 'seo' })
  return {
    // Every child title already carries the brand ("... | EduPlay" or
    // "EduPlay - ..."), so the template must NOT append it again —
    // that produced "Browse Educational Games | EduPlay | EduPlay".
    // The default is the branded home title, not the unbranded label.
    title: { default: t('title'), template: '%s' },
    description: t('homePageDesc'),
    metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? 'https://eduplay-self.vercel.app'),
    openGraph: {
      siteName: 'EduPlay',
      locale,
      type: 'website',
    },
    robots: { index: true, follow: true },
    verification: {
      google: 'nrQfXDbfR7qFDIjiFgoF47jMFAa8myV4cVgzyKtlU64',
    },
  }
}

export default async function LocaleLayout({
  children,
  params: paramsPromise,
}: RootLayoutProps) {
  const { locale } = await paramsPromise
  if (!locales.includes(locale as SupportedLocale)) notFound()
  const messages = await getMessages()
  const direction = RTL_LOCALES.includes(locale as SupportedLocale) ? 'rtl' : 'ltr'
  return (
    <html
      lang={locale}
      dir={direction}
      data-theme="ladies"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var kids = ['space','ocean','jungle','princess','superhero','dinosaur','candy','farm','robot','magic','astronaut','garden','mountains','sky','waterfall'];
                  var roles = ['teacher','student','parent','creator'];
                  var palettes = ['sunset','forest','ocean-blue','plum','slate','gold'];
                  var variants = ['clean-minimal','calm-focused','warm-nature','professional-trust','soft-classroom','gaming-world','superheroes','cute-creatures','dinosaurs','space-adventure','dopamine-brights','y2k-aero','dark-luxe','maximalism','anime-cyberpunk'];
                  function apply(data) {
                    if (!data || !data.state) return;
                    var state = data.state;
                    if (state.audience) document.documentElement.setAttribute('data-theme', state.audience);
                    if (state.audience === 'kids' && kids.indexOf(state.kidsTheme) >= 0) {
                      document.documentElement.setAttribute('data-kids-theme', state.kidsTheme);
                    }
                    if (roles.indexOf(state.roleTheme) >= 0) {
                      document.documentElement.setAttribute('data-role-theme', state.roleTheme);
                    }
                    if (palettes.indexOf(state.creatorPalette) >= 0) {
                      document.documentElement.setAttribute('data-creator-palette', state.creatorPalette);
                    }
                    if (variants.indexOf(state.themeVariant) >= 0) {
                      document.documentElement.setAttribute('data-theme-variant', state.themeVariant);
                    }
                  }
                  // Current store name (theme-store) first, legacy key second.
                  var current = localStorage.getItem('theme-store');
                  if (current) apply(JSON.parse(current));
                  var legacy = localStorage.getItem('edtech-theme');
                  if (legacy) apply(JSON.parse(legacy));
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="theme-transition antialiased" suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            {children}
            <HelperMascot locale={locale} />
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
