import type { CSSProperties } from 'react'
import { Head } from 'vite-react-ssg'
import { Link } from 'react-router-dom'
import type { Lang } from '@/content/types'
import { home } from '@/content/home'
import { SITE_URL, personRef } from '@/components/Seo'
import '@/styles/n20.css'
import '@/styles/article.css'

/* PHOTO UNIT als eigene Landingpage. Ziel des QR-Codes auf der Fotobox:
   nur die Box und der Weg zur Anfrage, im Rahmen der N20-Mini-Seite.
   Fotos kommen aus dem Startseiten-Eintrag in content/home.ts. */

const MAIL = 'demien.rp@gmail.com'
const INSTA = 'rappde_'

const TEXT = {
  en: {
    title: 'PHOTO UNIT. Photo booth for your event, Demien Rapp',
    description:
      'A photo booth built into a wine crate: press the button, get a dithered photo on thermal paper. Get it for your party, birthday, wedding or event in and around Düsseldorf.',
    head: 'LIKE THIS BOX?',
    lede: 'PHOTO UNIT is a photo booth in a wine crate. Get it for your party, wedding or event in and around Düsseldorf. Your guests press the button and take a print home.',
    write: 'Write me',
    home: 'Works',
    facts: [
      ['Prints', 'Black and white, dithered, on thermal paper.'],
      ['On every print', 'Your event name and the date.'],
      ['Enough for', 'Around 300 prints per label roll.'],
      ['Setup', 'Plug it in and it runs.'],
      ['Price', 'Depends on your event. Tell me the date, the place and what you are celebrating.'],
    ],
    privacy: 'Privacy',
    subject: 'PHOTO UNIT for my event',
    body: 'Date:\nPlace:\nWhat are you celebrating:\nGuests (roughly):\n',
    other: { href: '/de/photo_unit', label: 'Deutsch' },
  },
  de: {
    title: 'PHOTO UNIT. Fotobox für dein Event, Demien Rapp',
    description:
      'Eine Fotobox in einer Weinkiste: Knopf drücken, gedithertes Foto auf Thermopapier. Für deine Party, deinen Geburtstag, deine Hochzeit oder dein Event in und um Düsseldorf.',
    head: 'LIKE THIS BOX?',
    lede: 'PHOTO UNIT ist eine Fotobox in einer Weinkiste. Hol sie dir für deine Party, deine Hochzeit oder dein Event in und um Düsseldorf. Deine Gäste drücken den Knopf und nehmen ihr Foto mit nach Hause.',
    write: 'Schreib mir',
    home: 'Arbeiten',
    facts: [
      ['Fotos', 'Schwarz-weiß, gedithert, auf Thermopapier.'],
      ['Auf jedem Foto', 'Dein Eventname und das Datum.'],
      ['Reicht für', 'Rund 300 Fotos pro Etikettenrolle.'],
      ['Aufbau', 'Einstecken, läuft.'],
      ['Preis', 'Hängt von deinem Event ab. Schreib mir Datum, Ort und was du feierst.'],
    ],
    privacy: 'Datenschutz',
    subject: 'PHOTO UNIT für mein Event',
    body: 'Datum:\nOrt:\nWas feierst du:\nGäste (ungefähr):\n',
    other: { href: '/photo_unit', label: 'English' },
  },
} as const

export default function PhotoUnit({ lang }: { lang: Lang }) {
  const work = home[lang].works.find((w) => w.id === 'photo-unit')!
  const t = TEXT[lang]
  const de = lang === 'de'
  const enUrl = `${SITE_URL}/photo_unit`
  const deUrl = `${SITE_URL}/de/photo_unit`
  const url = de ? deUrl : enUrl
  const image = `${SITE_URL}${work.gallery![0].src}`
  const mailto = `mailto:${MAIL}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(t.body)}`

  const workLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: 'PHOTO UNIT',
    dateCreated: work.year,
    description: t.description,
    inLanguage: lang,
    creator: personRef,
    image: work.gallery!.map((g) => `${SITE_URL}${g.src}`),
    url,
  }

  const [box, prints, button, party, guest] = work.gallery!

  return (
    <>
      <Head>
        <html lang={lang} />
        <title>{t.title}</title>
        <meta name="description" content={t.description} />
        <link rel="canonical" href={url} />
        <link rel="alternate" hrefLang="en" href={enUrl} />
        <link rel="alternate" hrefLang="de" href={deUrl} />
        <link rel="alternate" hrefLang="x-default" href={enUrl} />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Demien Rapp" />
        <meta property="og:locale" content={de ? 'de_DE' : 'en_US'} />
        <meta property="og:title" content={t.title} />
        <meta property="og:description" content={t.description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={image} />
        <meta name="twitter:card" content="summary_large_image" />

        <script type="application/ld+json">{JSON.stringify(workLd)}</script>
      </Head>

      <div className="km art photo" lang={lang}>
        <main>
          <div className="kmFirst">
            <div className="kmStage">
              {[box, prints, party].map((g) => (
                <img src={g.src} alt={g.alt} key={g.src} />
              ))}
              <Link className="kmHome" to={de ? '/de' : '/'}>{t.home}</Link>
            </div>
            <div className="kmBand"><div>
              <h1 style={{ '--em': 6.73 } as CSSProperties}>{t.head}</h1>
              <div className="artSay">
                <p>{t.lede}</p>
                <details className="kmGet">
                  <summary>{t.write}</summary>
                  <ul>
                    <li><a href={mailto}>Mail</a></li>
                    <li><a href={`https://ig.me/m/${INSTA}`} target="_blank" rel="noopener">Instagram</a></li>
                  </ul>
                </details>
              </div>
            </div></div>
          </div>

          <div className="artGrid">
            {[button, guest].map((g) => (
              <section key={g.src}>
                <img src={g.src} alt={g.alt} loading="lazy" />
              </section>
            ))}
            <section>
              <dl>
                {t.facts.map(([name, text]) => (
                  <div key={name}><dt>{name}</dt><dd>{text}</dd></div>
                ))}
              </dl>
            </section>
          </div>
        </main>
        <nav className="artWays" aria-label={de ? 'Mehr' : 'More'}>
          <Link to={t.other.href}>{t.other.label}</Link>
          <Link to="/impressum">Impressum</Link>
          <Link to="/datenschutz">{t.privacy}</Link>
        </nav>
      </div>
    </>
  )
}
