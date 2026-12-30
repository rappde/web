import { Head } from 'vite-react-ssg'
import type { GeoPageContent } from '@/content/datamoshing'
import type { Lang } from '@/content/types'
import { SITE_URL, personRef } from './Seo'

const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`

/** Head for the article pages. hreflang only names a language that exists. */
export function GeoSeo({ content }: { content: GeoPageContent }) {
  const lang = content.lang ?? 'en'
  const paths: Partial<Record<Lang, string>> = content.paths ?? { [lang]: content.path }
  const url = `${SITE_URL}${content.path}`
  const OG_IMAGE = content.image ? `${SITE_URL}${content.image}` : DEFAULT_IMAGE

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: content.headline,
    description: content.meta.description,
    inLanguage: lang,
    datePublished: content.datePublished,
    dateModified: content.dateModified,
    author: personRef,
    publisher: personRef,
    mainEntityOfPage: url,
    image: OG_IMAGE,
    url,
  }

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: content.breadcrumb.map((b, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: b.name,
      item: `${SITE_URL}${b.path}`,
    })),
  }

  const faqLd = content.faq && {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }

  const howToLd = content.howTo && {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: content.howTo.name,
    description: content.howTo.description,
    step: content.howTo.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  }

  return (
    <Head>
      <html lang={lang} />
      <title>{content.meta.title}</title>
      <meta name="description" content={content.meta.description} />
      <link rel="canonical" href={url} />
      {paths.en && <link rel="alternate" hrefLang="en" href={`${SITE_URL}${paths.en}`} />}
      {paths.de && <link rel="alternate" hrefLang="de" href={`${SITE_URL}${paths.de}`} />}
      <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${paths.en ?? content.path}`} />

      <meta property="og:type" content="article" />
      <meta property="og:site_name" content="Demien Rapp" />
      <meta property="og:locale" content={lang === 'de' ? 'de_DE' : 'en_US'} />
      <meta property="og:title" content={content.meta.ogTitle} />
      <meta property="og:description" content={content.meta.ogDescription} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={OG_IMAGE} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="article:published_time" content={content.datePublished} />
      <meta property="article:modified_time" content={content.dateModified} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={content.meta.ogTitle} />
      <meta name="twitter:description" content={content.meta.ogDescription} />
      <meta name="twitter:image" content={OG_IMAGE} />

      <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbLd)}</script>
      {faqLd && <script type="application/ld+json">{JSON.stringify(faqLd)}</script>}
      {howToLd && <script type="application/ld+json">{JSON.stringify(howToLd)}</script>}
    </Head>
  )
}
