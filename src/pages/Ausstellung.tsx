import { useEffect, useRef } from 'react'
import { Head } from 'vite-react-ssg'
import { Link } from 'react-router-dom'
import { Shell } from '@/components/Shell'
import { SITE_URL, personRef } from '@/components/Seo'

/* /ausstellung: FRAGMENTE, 19. und 20.12.2026 im 3KOMMA1. Nur Deutsch.
   Rueckblick, die Einladung (Route, Kalender, Karte, Fragen) ist raus. */

const PAGE_URL = `${SITE_URL}/ausstellung`
const POSTER = '/images/fragmente-plakat.jpg'
const OG = '/fragmente-og.jpg'
const ADDRESS = '3KOMMA1, Schinkelstraße 43, 40211 Düsseldorf'

const TITLE = 'FRAGMENTE · Ausstellung in Düsseldorf, 19. und 20.12.2026'
const DESC =
  'FRAGMENTE: Ausstellung mit Christina Witthaus, Demien Rapp und Laura Maréchal. 19. und 20. Dezember 2026 im 3KOMMA1, Schinkelstraße 43, Düsseldorf.'

const POSTER_ALT =
  'Plakat der Ausstellung FRAGMENTE: Aufnahmen von Pilzen und Baumpilzen in Weiß, Grau und Violett, glitchartig zerrissen und seitlich verschmiert. Oben die Namen Laura Maréchal, Demien Rapp, Christina Witthaus. Unten groß FRAGMENTE, darunter 3KOMMA1, Schinkelstraße 43, 40211 Düsseldorf, 19.12.–20.12.2026, 12–20 Uhr.'

const ARTISTS = [
  {
    name: 'Christina Witthaus',
    href: 'https://www.instagram.com/christina_witthaus_jewelry/',
    text: 'zeigte Schmuck, der hier als eigenständige künstlerische Arbeit ausgestellt wurde.',
  },
  {
    name: 'Demien Rapp',
    href: 'https://www.instagram.com/rappde_',
    text: 'zeigte technische Arbeiten, darunter zwei Röhrenfernseher, zwei kinetische Installationen und einige kleinere Stücke.',
  },
  {
    name: 'Laura Maréchal',
    href: 'https://www.instagram.com/studio.marechal/',
    text: 'stellt Stoffe her und beobachtet, wie sie sich mit der Zeit verändern.',
  },
]

const eventLd = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'FRAGMENTE',
  description: DESC,
  inLanguage: 'de',
  url: PAGE_URL,
  startDate: '2026-12-19T12:00:00+01:00',
  endDate: '2026-12-20T20:00:00+01:00',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  isAccessibleForFree: true,
  location: {
    '@type': 'Place',
    name: '3KOMMA1',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Schinkelstraße 43',
      postalCode: '40211',
      addressLocality: 'Düsseldorf',
      addressCountry: 'DE',
    },
  },
  image: [`${SITE_URL}${POSTER}`, `${SITE_URL}${OG}`],
  performer: [
    { '@type': 'Person', name: 'Christina Witthaus', sameAs: ARTISTS[0].href },
    { ...personRef, sameAs: ARTISTS[1].href },
    { '@type': 'Person', name: 'Laura Maréchal', sameAs: ARTISTS[2].href },
  ],
}

/* Plakat mit Streifen-Glitch. Grundidee aus Smear_Unit.html: das Bild wird
   aus sich selbst versetzt kopiert. Hier in waagerechten Streifen, deren
   Versatz von selbst wieder auf 0 abklingt. Das <img> bleibt darunter als
   Fallback (ohne JS, reduced motion, Screenreader). */
const STRIP = 8 // Streifenhoehe in Bild-px
const REACH = 96 // so weit ober-/unterhalb des Zeigers wirkt der Effekt
const MAX = 140 // maximaler Versatz
const DECAY = 0.88 // pro 60-Hz-Frame, nach ca. 0,7 s wieder sauber

function GlitchPoster() {
  const imgRef = useRef<HTMLImageElement>(null)
  const cvRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const img = imgRef.current!
    const cv = cvRef.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    let off = new Float32Array(0)
    let raf = 0
    let last = 0
    let px: number | null = null
    let py = 0
    let sy = window.scrollY

    const start = () => {
      cv.width = img.naturalWidth
      cv.height = img.naturalHeight
      off = new Float32Array(Math.ceil(cv.height / STRIP))
      ctx.drawImage(img, 0, 0)
      cv.hidden = false
    }

    const frame = (t: number) => {
      const k = Math.pow(DECAY, last ? (t - last) / 16.7 : 1)
      last = t
      const w = cv.width
      ctx.drawImage(img, 0, 0)
      let moving = false
      for (let i = 0; i < off.length; i++) {
        const o = off[i]
        if (Math.abs(o) < 0.5) {
          off[i] = 0
          continue
        }
        const y = i * STRIP
        ctx.drawImage(img, 0, y, w, STRIP, Math.round(o), y, w, STRIP)
        off[i] = o * k
        moving = true
      }
      raf = moving ? requestAnimationFrame(frame) : 0
      if (!moving) last = 0
    }

    // y und dx in Bild-px
    const kick = (y: number, dx: number) => {
      if (!off.length) return
      const from = Math.max(0, Math.floor((y - REACH) / STRIP))
      const to = Math.min(off.length - 1, Math.floor((y + REACH) / STRIP))
      for (let i = from; i <= to; i++) {
        const fall = 1 - Math.abs(i * STRIP - y) / REACH
        if (fall <= 0) continue
        const v = off[i] + dx * fall * (0.4 + Math.random() * 1.2)
        off[i] = Math.max(-MAX, Math.min(MAX, v))
      }
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const scale = () => cv.width / cv.getBoundingClientRect().width

    // Maus: Bewegung ueber dem Plakat
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const r = cv.getBoundingClientRect()
      const s = cv.width / r.width
      const x = (e.clientX - r.left) * s
      const y = (e.clientY - r.top) * s
      if (px !== null) kick(y, (x - px) + (y - py) * 0.5)
      px = x
      py = y
    }
    const onLeave = () => (px = null)

    // Handy: Scrollen verschiebt die Streifen auf Hoehe der Bildschirmmitte
    const touch = matchMedia('(hover: none)').matches
    const onScroll = () => {
      const d = window.scrollY - sy
      sy = window.scrollY
      const r = cv.getBoundingClientRect()
      if (r.bottom < 0 || r.top > innerHeight) return
      kick((innerHeight / 2 - r.top) * scale(), d * 1.5)
    }

    if (img.complete && img.naturalWidth) start()
    else img.addEventListener('load', start, { once: true })
    cv.addEventListener('pointermove', onMove)
    cv.addEventListener('pointerleave', onLeave)
    if (touch) addEventListener('scroll', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      img.removeEventListener('load', start)
      cv.removeEventListener('pointermove', onMove)
      cv.removeEventListener('pointerleave', onLeave)
      removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <figure className="exPoster">
      <img ref={imgRef} src={POSTER} width={848} height={1200} alt={POSTER_ALT} />
      <canvas ref={cvRef} hidden aria-hidden="true" />
    </figure>
  )
}

export default function Ausstellung() {
  return (
    <Shell
      lang="de"
      title={
        <>
          <Link to="/de">Demien Rapp</Link> · Ausstellung
        </>
      }
    >
      <Head>
        <html lang="de" />
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={PAGE_URL} />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Demien Rapp" />
        <meta property="og:locale" content="de_DE" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:image" content={`${SITE_URL}${OG}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content={`${SITE_URL}${OG}`} />

        <script type="application/ld+json">{JSON.stringify(eventLd)}</script>
      </Head>

      <div className="exHero">
        <GlitchPoster />

        <div>
          <h1>FRAGMENTE</h1>
          <p className="lede">Ausstellung mit Christina Witthaus, Demien Rapp und Laura Maréchal.</p>
          <div className="rows">
            <div className="row">
              <p className="meta">Wann</p>
              <p>19. und 20. Dezember 2026</p>
            </div>
            <div className="row">
              <p className="meta">Wo</p>
              <p>{ADDRESS}</p>
            </div>
          </div>
        </div>
      </div>

      <section>
        <h2>Die Ausstellung</h2>
        <p>
          In FRAGMENTE trafen Natur und Technik aufeinander. Einzelne Teile, Materialien und Spuren wurden
          zusammengesetzt, bis daraus etwas Neues entstand, das mehr war als die Summe seiner Bruchstücke. Uns
          interessierte dabei vor allem der Prozess: wie Dinge entstehen, wie sie sich verändern und wie man sie
          anders betrachten kann.
        </p>
        <ul className="plain exArtists">
          {ARTISTS.map((a) => (
            <li key={a.name}>
              <a href={a.href} target="_blank" rel="noopener">
                {a.name}
              </a>{' '}
              {a.text}
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  )
}
