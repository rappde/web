import { Head } from 'vite-react-ssg'
import type { Lang } from '@/content/types'
import { home } from '@/content/home'
import { Shell } from '@/components/Shell'
import { SITE_URL, personRef } from '@/components/Seo'
import { Rich } from './Home'

/* PHOTO UNIT as its own page (exception to "works live on the start page"),
   text and photos come from the start page entry in content/home.ts. */

const META = {
  en: {
    title: 'PHOTO UNIT. Photo booth with thermal prints, Demien Rapp',
    description:
      'A photo booth built into a wine crate: press the button, get a dithered photo on thermal paper. Built by Demien Rapp in Düsseldorf, available to borrow for events.',
    back: 'Works',
  },
  de: {
    title: 'PHOTO UNIT. Fotobox mit Thermodruck, Demien Rapp',
    description:
      'Eine Fotobox in einer Weinkiste: Knopf drücken, gedithertes Foto auf Thermopapier. Gebaut von Demien Rapp in Düsseldorf, zum Ausleihen für Events.',
    back: 'Arbeiten',
  },
} as const

export default function PhotoUnit({ lang }: { lang: Lang }) {
  const work = home[lang].works.find((w) => w.id === 'photo-unit')!
  const m = META[lang]
  const de = lang === 'de'
  const enUrl = `${SITE_URL}/photo_unit`
  const deUrl = `${SITE_URL}/de/photo_unit`
  const url = de ? deUrl : enUrl
  const image = `${SITE_URL}${work.gallery![0].src}`

  const workLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: 'PHOTO UNIT',
    dateCreated: work.year,
    description: m.description,
    inLanguage: lang,
    creator: personRef,
    image: work.gallery!.map((g) => `${SITE_URL}${g.src}`),
    url,
  }

  return (
    <>
      <Head>
        <html lang={lang} />
        <title>{m.title}</title>
        <meta name="description" content={m.description} />
        <link rel="canonical" href={url} />
        <link rel="alternate" hrefLang="en" href={enUrl} />
        <link rel="alternate" hrefLang="de" href={deUrl} />
        <link rel="alternate" hrefLang="x-default" href={enUrl} />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Demien Rapp" />
        <meta property="og:locale" content={de ? 'de_DE' : 'en_US'} />
        <meta property="og:title" content={m.title} />
        <meta property="og:description" content={m.description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={image} />
        <meta name="twitter:card" content="summary_large_image" />

        <script type="application/ld+json">{JSON.stringify(workLd)}</script>
      </Head>

      <Shell
        lang={lang}
        title={
          <>
            <a href={`${de ? '/de' : '/'}#photo-unit`}>{m.back}</a> / PHOTO UNIT
          </>
        }
      >
        <article className="photoUnit">
          <h1>{work.title}</h1>
          <p className="meta">{work.year}</p>
          {work.desc.map((d, i) => (
            <p key={i} className={d.big ? 'lede' : undefined}>
              <Rich text={d.text} />
            </p>
          ))}
          {work.gallery!.map((g) => (
            <figure key={g.src}>
              <img src={g.src} alt={g.alt} loading="lazy" />
            </figure>
          ))}
        </article>
      </Shell>
    </>
  )
}
