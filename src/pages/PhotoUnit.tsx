import { Head } from 'vite-react-ssg'
import { Link } from 'react-router-dom'
import type { Lang } from '@/content/types'
import { home } from '@/content/home'
import { SITE_URL, personRef } from '@/components/Seo'

/* PHOTO UNIT als eigene Landingpage. Ziel des QR-Codes auf der Fotobox:
   ohne Taskbar und Werkliste, nur die Box und der Weg zur Anfrage.
   Fotos kommen aus dem Startseiten-Eintrag in content/home.ts. */

const MAIL = 'demien.rp@gmail.com'
const INSTA = 'rappde_'

const TEXT = {
  en: {
    title: 'PHOTO UNIT. Photo booth for your event, Demien Rapp',
    description:
      'A photo booth built into a wine crate: press the button, get a dithered photo on thermal paper. Get it for your party, birthday, wedding or event in and around Düsseldorf.',
    kicker: 'PHOTO UNIT · the photo booth in a wine crate',
    head: 'LIKE THIS BOX?',
    lede: 'Get it for your party, birthday, wedding or event. Your guests press the button and take a print home.',
    mail: 'Write me',
    dm: 'DM me on Instagram',
    later: 'No time right now? Take a screenshot.',
    stepsHead: 'How it works',
    steps: [
      ['Write me', 'Date, place and what you are celebrating.'],
      ['We sort it out', 'The price depends on your event. We talk it through and keep it simple.'],
      ['Press the button', 'Your guests take photos all night and keep every print.'],
    ],
    goodHead: 'Good to know',
    good: [
      'Your event name and date on every print',
      'Around 300 prints per label roll',
      'Plug it in and it runs',
      'Black and white, dithered, on thermal paper',
    ],
    again: 'Want it at your event?',
    ticker: ['PRESS THE BUTTON', 'TAKE YOUR PRINT HOME', 'SMILE', 'LIKE THIS BOX?'],
    subject: 'PHOTO UNIT for my event',
    body: 'Date:\nPlace:\nWhat are you celebrating:\nGuests (roughly):\n',
    by: 'Built by',
    other: { href: '/de/photo_unit', label: 'Deutsch' },
  },
  de: {
    title: 'PHOTO UNIT. Fotobox für dein Event, Demien Rapp',
    description:
      'Eine Fotobox in einer Weinkiste: Knopf drücken, gedithertes Foto auf Thermopapier. Für deine Party, deinen Geburtstag, deine Hochzeit oder dein Event in und um Düsseldorf.',
    kicker: 'PHOTO UNIT · die Fotobox in der Weinkiste',
    head: 'LIKE THIS BOX?',
    lede: 'Hol sie dir für deine Party, deinen Geburtstag, deine Hochzeit oder dein Event. Deine Gäste drücken den Knopf und nehmen ihr Foto mit nach Hause.',
    mail: 'Schreib mir',
    dm: 'Schreib mir auf Instagram',
    later: 'Gerade keine Zeit? Mach einen Screenshot.',
    stepsHead: 'So läuft es',
    steps: [
      ['Schreib mir', 'Datum, Ort und was du feierst.'],
      ['Wir klären den Rest', 'Der Preis hängt von deinem Event ab. Wir sprechen kurz und halten es einfach.'],
      ['Knopf drücken', 'Deine Gäste machen den ganzen Abend Fotos und behalten jeden Druck.'],
    ],
    goodHead: 'Gut zu wissen',
    good: [
      'Dein Eventname und Datum auf jedem Foto',
      'Rund 300 Fotos pro Etikettenrolle',
      'Einstecken, läuft',
      'Schwarz-weiß, gedithert, auf Thermopapier',
    ],
    again: 'Willst du sie auf deinem Event?',
    ticker: ['PRESS THE BUTTON', 'TAKE YOUR PRINT HOME', 'SMILE', 'LIKE THIS BOX?'],
    subject: 'PHOTO UNIT für mein Event',
    body: 'Datum:\nOrt:\nWas feierst du:\nGäste (ungefähr):\n',
    by: 'Gebaut von',
    other: { href: '/photo_unit', label: 'English' },
  },
} as const

function InstaIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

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

  const cta = (
    <div className="puCta">
      <a className="puBtn" href={mailto}>
        {t.mail} →
      </a>
      <a className="puBtn puGhost" href={`https://ig.me/m/${INSTA}`} target="_blank" rel="noopener">
        <InstaIcon /> {t.dm}
      </a>
    </div>
  )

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

      <div className="pu">
        <div className="puTicker" aria-hidden="true">
          <div>
            {[...t.ticker, ...t.ticker].map((s, i) => (
              <span key={i}>✦ {s}</span>
            ))}
          </div>
        </div>

        <main>
          <header className="puHero">
            <p className="puKicker">{t.kicker}</p>
            <h1 aria-label={t.head}>
              {[...t.head].map((c, i) => (
                <span key={i} style={{ animationDelay: `${i * 0.08}s` }} aria-hidden="true">
                  {c === ' ' ? ' ' : c}
                </span>
              ))}
            </h1>
            <p className="puLede">{t.lede}</p>
            {cta}
            <p className="puLater">{t.later}</p>
          </header>

          <div className="puGallery">
            {work.gallery!.map((g) => (
              <figure key={g.src}>
                <img src={g.src} alt={g.alt} loading="lazy" />
              </figure>
            ))}
          </div>

          <section>
            <h2>{t.stepsHead}</h2>
            <ol className="puSteps">
              {t.steps.map(([h, p]) => (
                <li key={h}>
                  <strong>{h}</strong>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2>{t.goodHead}</h2>
            <ul className="puGood">
              {t.good.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </section>

          <section className="puAgain">
            <p className="puLede">{t.again}</p>
            {cta}
          </section>
        </main>

        <footer className="puFoot">
          <p>
            {t.by} <Link to={de ? '/de' : '/'}>Demien Rapp</Link> ·{' '}
            <a href={`https://www.instagram.com/${INSTA}`} target="_blank" rel="noopener">
              @{INSTA}
            </a>{' '}
            · <Link to={t.other.href}>{t.other.label}</Link>
          </p>
          <p>
            <Link to="/impressum">Impressum</Link> · <Link to="/datenschutz">Datenschutzerklärung</Link>
          </p>
        </footer>
      </div>
    </>
  )
}
