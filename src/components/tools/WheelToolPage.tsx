import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { generateWebPageSchema } from '@/lib/seo/schema'
import { buildHreflangAlternates } from '@/lib/seo/metadata'
import { getBaseUrl } from '@/lib/seo/base-url'
import JsonLd from '@/components/seo/JsonLd'
import Breadcrumb from '@/components/seo/Breadcrumb'

/**
 * WheelToolPage — shared shell for the standalone wheel tool pages
 * (/tools/color-wheel-spinner, /tools/country-wheel,
 * /tools/random-name-picker), 2026-12-19.
 *
 * Same pattern as the Frog Jump / target hubs: a playable tool at
 * the top, a how-to section, and a five-question FAQ whose single
 * source array feeds both the visible section and the FAQPage
 * schema, so the counts can never disagree. Copy is original,
 * professional English, no invented statistics. These pages are
 * deliberately not added to sitemap.xml (standalone SEO pages stay
 * out of the sitemap by site policy); they are discovered through
 * internal links from play-games and each other.
 */

export interface WheelToolFaq {
  question: string
  answer: string
}

export interface WheelToolConfig {
  /** Route slug under /tools/, e.g. 'color-wheel-spinner'. */
  slug: string
  /** Title tag without the | EduPlay suffix. */
  title: string
  description: string
  h1: string
  intro: string
  breadcrumbLabel: string
  howToHeading: string
  howToSteps: string[]
  faqHeading: string
  faq: WheelToolFaq[]
}

export function wheelToolMetadata(
  config: WheelToolConfig,
  locale: string,
): Metadata {
  const path = `/tools/${config.slug}`
  const titleTag = `${config.title} | EduPlay`
  const url = `${getBaseUrl()}/${locale}${path}`
  return {
    title: titleTag,
    description: config.description,
    alternates: {
      canonical: url,
      languages: buildHreflangAlternates(path),
    },
    openGraph: {
      title: titleTag,
      description: config.description,
      url,
      siteName: 'EduPlay',
      type: 'website',
    },
    twitter: { card: 'summary', title: titleTag, description: config.description },
    robots: { index: true, follow: true },
  }
}

const OTHER_TOOLS = [
  { slug: 'color-wheel-spinner', label: 'Color wheel spinner' },
  { slug: 'country-wheel', label: 'Country wheel' },
  { slug: 'random-name-picker', label: 'Random name picker' },
]

export default function WheelToolPage({
  config,
  locale,
  children,
}: {
  config: WheelToolConfig
  locale: string
  children: ReactNode
}) {
  const pageUrl = `${getBaseUrl()}/${locale}/tools/${config.slug}`
  const webPageJsonLd = generateWebPageSchema({
    url: pageUrl,
    name: config.h1,
    description: config.description,
    locale,
  })
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: config.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }

  return (
    <>
      <JsonLd data={[webPageJsonLd, faqJsonLd]} />
      <main
        style={{
          maxWidth: '900px',
          margin: '0 auto',
          padding: '1.5rem 1rem 3rem',
          color: 'var(--color-text-primary)',
        }}
      >
        <Breadcrumb
          items={[
            { label: 'Home', href: `/${locale}` },
            { label: 'Play Games', href: `/${locale}/play-games` },
            { label: config.breadcrumbLabel },
          ]}
        />

        <section style={{ textAlign: 'center', margin: '1.5rem 0 2rem' }}>
          <h1
            style={{
              fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
              fontFamily: 'var(--font-display)',
              marginBottom: '0.75rem',
            }}
          >
            {config.h1}
          </h1>
          <p
            style={{
              fontSize: '1.125rem',
              color: 'var(--color-text-secondary)',
              maxWidth: '640px',
              margin: '0 auto',
            }}
          >
            {config.intro}
          </p>
        </section>

        {children}

        <section style={{ marginTop: '3rem' }} aria-labelledby="how-to-heading">
          <h2
            id="how-to-heading"
            style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '1rem' }}
          >
            {config.howToHeading}
          </h2>
          <ol style={{ fontSize: '1.05rem', lineHeight: 1.7, paddingLeft: '1.5rem' }}>
            {config.howToSteps.map((step) => (
              <li key={step} style={{ marginBottom: '0.5rem' }}>
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section style={{ marginTop: '2.5rem' }} aria-labelledby="faq-heading">
          <h2
            id="faq-heading"
            style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '1rem' }}
          >
            {config.faqHeading}
          </h2>
          {config.faq.map((item) => (
            <div key={item.question} style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.35rem' }}>{item.question}</h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                {item.answer}
              </p>
            </div>
          ))}
        </section>

        <nav
          aria-label="More free classroom tools"
          style={{
            marginTop: '3rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--color-border, #e5e5e5)',
            textAlign: 'center',
          }}
        >
          <p style={{ fontWeight: 600, marginBottom: '0.75rem' }}>More free classroom tools</p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {OTHER_TOOLS.filter((t) => t.slug !== config.slug).map((t) => (
              <a
                key={t.slug}
                href={`/${locale}/tools/${t.slug}`}
                style={{
                  padding: '0.7rem 1.4rem',
                  borderRadius: '999px',
                  border: '2px solid var(--color-border, #ddd)',
                  textDecoration: 'none',
                  color: 'var(--color-text-primary)',
                  fontWeight: 600,
                }}
              >
                {t.label}
              </a>
            ))}
            <a
              href={`/${locale}/play-games`}
              style={{
                padding: '0.7rem 1.4rem',
                borderRadius: '999px',
                background: 'var(--gradient-btn)',
                textDecoration: 'none',
                color: '#fff',
                fontWeight: 600,
              }}
            >
              Play free games
            </a>
          </div>
        </nav>
      </main>
    </>
  )
}
