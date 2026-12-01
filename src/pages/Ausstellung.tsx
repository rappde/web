import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Head } from 'vite-react-ssg'
import { Link } from 'react-router-dom'
import { Shell } from '@/components/Shell'
import { SITE_URL, personRef } from '@/components/Seo'

/* /ausstellung: FRAGMENTE, 19. und 20.12.2026 im 3KOMMA1. Nur Deutsch.
   Nach der Ausstellung kann die Seite bleiben, die Leiste (ExhibitionBar)
   verschwindet von selbst. */

const PAGE_URL = `${SITE_URL}/ausstellung`
const POSTER = '/images/fragmente-plakat.jpg'
const OG = '/fragmente-og.jpg'
const MAIL = 'demien.rp@gmail.com'
const ADDRESS = '3KOMMA1, Schinkelstraße 43, 40211 Düsseldorf'
const STREET = 'Schinkelstraße 43, 40211 Düsseldorf'
const DEST = encodeURIComponent(STREET)

const ROUTE_GOOGLE = `https://www.google.com/maps/dir/?api=1&destination=${DEST}`
const ROUTE_APPLE = `https://maps.apple.com/?daddr=${DEST}`
// erst nach Klick als iframe geladen, frame-src in index.html erlaubt nur www.google.com
const MAP_EMBED = `https://www.google.com/maps?q=${DEST}&output=embed`

const TITLE = 'FRAGMENTE · Ausstellung in Düsseldorf, 19. und 20.12.2026'
const DESC =
  'FRAGMENTE: Ausstellung mit Christina Witthaus, Demien Rapp und Laura Maréchal. Samstag 19. und Sonntag 20. Dezember 2026, jeweils 12–20 Uhr, 3KOMMA1, Schinkelstraße 43, Düsseldorf. Eintritt frei.'

const POSTER_ALT =
  'Plakat der Ausstellung FRAGMENTE: Aufnahmen von Pilzen und Baumpilzen in Weiß, Grau und Violett, glitchartig zerrissen und seitlich verschmiert. Oben die Namen Laura Maréchal, Demien Rapp, Christina Witthaus. Unten groß FRAGMENTE, darunter 3KOMMA1, Schinkelstraße 43, 40211 Düsseldorf, 19.12.–20.12.2026, 12–20 Uhr.'

const ARTISTS = [
  {
    name: 'Christina Witthaus',
    href: 'https://www.instagram.com/christina_witthaus_jewelry/',
    text: 'zeigt Schmuck, der hier als eigenständige künstlerische Arbeit ausgestellt wird.',
  },
  {
    name: 'Demien Rapp',
    href: 'https://www.instagram.com/rappde_',
    text: 'zeigt technische Arbeiten, darunter zwei Röhrenfernseher, zwei kinetische Installationen und einige kleinere Stücke.',
  },
  {
    name: 'Laura Maréchal',
    href: 'https://www.instagram.com/studio.marechal/',
    text: 'stellt Stoffe her und beobachtet, wie sie sich mit der Zeit verändern.',
  },
]

const FAQ: [string, ReactNode][] = [
  ['Kostet die Ausstellung Eintritt?', 'Nein, der Eintritt ist frei.'],
  ['Muss ich mich anmelden?', 'Nein, eine Anmeldung ist nicht nötig. Kommt einfach vorbei.'],
  ['Wann ist geöffnet?', 'Samstag, 19. Dezember, und Sonntag, 20. Dezember 2026, jeweils von 12 bis 20 Uhr.'],
  ['Wo genau?', ADDRESS + '.'],
  [
    'Ich habe noch eine Frage.',
    <>
      Schreibt an <a href={`mailto:${MAIL}?subject=${encodeURIComponent('FRAGMENTE')}`}>{MAIL}</a>.
    </>,
  ],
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

function CopyAddress() {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS)
      setState('ok')
    } catch {
      // Fallback, wo die Clipboard-API fehlt oder gesperrt ist
      const ta = document.createElement('textarea')
      ta.value = ADDRESS
      ta.setAttribute('readonly', '')
      ta.className = 'vh'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      setState(ok ? 'ok' : 'fail')
    }
    setTimeout(() => setState('idle'), 3000)
  }

  return (
    <>
      <button type="button" onClick={copy}>
        Adresse kopieren
      </button>
      <span className="exStatus" role="status">
        {state === 'ok' && 'Adresse kopiert.'}
        {state === 'fail' && 'Kopieren hat nicht geklappt, bitte Adresse oben markieren.'}
      </span>
    </>
  )
}

function MapFacade() {
  const [on, setOn] = useState(false)
  if (on)
    return (
      <div className="exMap">
        <iframe src={MAP_EMBED} title={`Karte: ${ADDRESS}`} />
      </div>
    )
  return (
    <>
      <p className="hint">
        Die Karte kommt von Google Maps und wird erst nach einem Klick geladen. Dabei werden Daten an Google
        übertragen.
      </p>
      <div className="actions">
        <button type="button" onClick={() => setOn(true)}>
          Karte laden
        </button>
      </div>
    </>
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
          <p className="exInvite">Wir laden euch herzlich ein, an einem der beiden Tage vorbeizukommen.</p>

          <div className="rows">
            <div className="row">
              <p className="meta">Wann</p>
              <p>Samstag 19. und Sonntag 20. Dezember 2026, jeweils 12–20 Uhr</p>
            </div>
            <div className="row">
              <p className="meta">Wo</p>
              <p>{ADDRESS}</p>
            </div>
            <div className="row">
              <p className="meta">Eintritt</p>
              <p>frei, keine Anmeldung nötig</p>
            </div>
          </div>

          <div className="actions">
            <CopyAddress />
            <a href={ROUTE_GOOGLE} target="_blank" rel="noopener">
              Route: Google Maps
            </a>
            <a href={ROUTE_APPLE} target="_blank" rel="noopener">
              Route: Apple Karten
            </a>
            <a href="/fragmente.ics" download="fragmente.ics">
              In Kalender eintragen
            </a>
          </div>
        </div>
      </div>

      <section>
        <h2>Die Ausstellung</h2>
        <p>
          In FRAGMENTE treffen Natur und Technik aufeinander. Einzelne Teile, Materialien und Spuren werden
          zusammengesetzt, bis daraus etwas Neues entsteht, das mehr ist als die Summe seiner Bruchstücke. Uns
          interessiert dabei vor allem der Prozess: wie Dinge entstehen, wie sie sich verändern und wie man sie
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

      <section>
        <h2>Karte</h2>
        <MapFacade />
      </section>

      <section>
        <h2>Fragen</h2>
        <div className="faq">
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </Shell>
  )
}
