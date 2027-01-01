import { useEffect, useRef, useState } from 'react'
import { Head } from 'vite-react-ssg'
import { Link } from 'react-router-dom'
import { ITCH_URL } from '@/content/mosh-unit'
import { SITE_URL } from '@/components/Seo'

/* Four rows to pick from, then the tool fills the window. A narrow bar at the
   bottom switches between them. Panels switch via :target. */

const TOOLS_URL = `${SITE_URL}/tools`
const TOOLS_DESC = 'Self-built tools by Demien Rapp. Datamosh, compression, displacement and painting utilities.'
const OG_IMAGE = `${SITE_URL}/og-image.jpg`

interface BrowserTool {
  id: string
  name: string
  what: string
  url: string
  source: string
  camera: boolean
}

const BROWSER_TOOLS: BrowserTool[] = [
  {
    id: 'compression-unit',
    name: 'Compression Unit',
    what: 'Wrecks pictures, video or your camera with JPEG compression.',
    url: 'https://rappde.github.io/compression_unit/',
    source: 'https://github.com/rappde/compression_unit',
    camera: true,
  },
  {
    id: 'displacement-unit',
    name: 'Displacement Unit',
    what: 'Pushes pixels around by how bright they are.',
    url: 'https://rappde.github.io/displacement_unit/',
    source: 'https://github.com/rappde/displacement_unit',
    camera: true,
  },
  {
    id: 'paint-unit',
    name: 'Paint Unit',
    what: 'Smears, slides and stamps the pixels of a picture.',
    url: 'https://rappde.github.io/paint_unit/',
    source: 'https://github.com/rappde/paint_unit',
    camera: false,
  },
]

const EFFECTS = [
  { name: 'Melt', file: 'v2-melt' },
  { name: 'Meltdown', file: 'v2-meltdown' },
  { name: 'Bloom', file: 'v2-bloom' },
  { name: 'Pixel Sort', file: 'v2-pixelsort' },
  { name: 'Time Slip', file: 'v2-timeslip' },
]

/* Nur ein video-Element, der Klick tauscht die Quelle (fuenf wuerden fuenf
   Dateien laden). Kein Autoplay bei prefers-reduced-motion. */
function MoshDemo() {
  const video = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(EFFECTS[0])
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('ready')

  const play = () => {
    const v = video.current
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    v.play().catch(() => {})
  }

  useEffect(() => {
    const sync = () => {
      if (location.hash === '#mosh-unit') play()
      else video.current?.pause()
    }
    window.addEventListener('hashchange', sync)
    sync()
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const pick = (fx: (typeof EFFECTS)[number]) => {
    setActive(fx)
    setState('loading')
    requestAnimationFrame(play)
  }

  return (
    <>
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="metadata"
        poster={`/mosh/${active.file}.jpg`}
        src={`/mosh/${active.file}.mp4`}
        aria-label={`MOSH_UNIT effect demo: ${active.name}`}
        hidden={state === 'missing'}
        onError={() => setState('missing')}
        onLoadedMetadata={() => setState('ready')}
      />
      {state !== 'ready' && <p className="demoHold">{state === 'missing' ? 'Clip not uploaded yet' : 'Loading'}</p>}
      <div className="toolEffects" role="group" aria-label="Effects">
        {EFFECTS.map((fx) => (
          <button key={fx.file} type="button" aria-pressed={fx === active} onClick={() => pick(fx)}>
            {fx.name}
          </button>
        ))}
      </div>
    </>
  )
}

const ALL = [
  ...BROWSER_TOOLS.map(({ id, name, what, url }) => ({ id, name, what, href: url })),
  { id: 'mosh-unit', name: 'MOSH_UNIT', what: 'Datamoshes your videos, on Windows.', href: '/mosh_unit' },
]

export default function Tools() {
  const [open, setOpen] = useState('')
  const [canFill, setCanFill] = useState(false) // iPhones have no fullscreen for pages

  /* src erst beim Anwaehlen setzen: sonst laden alle versteckten iframes
     sofort, und ohne Klick geht keine IP an github.io (kein Consent noetig). */
  useEffect(() => {
    setCanFill(!!document.fullscreenEnabled)
    const onHash = () => {
      const id = location.hash.slice(1)
      setOpen(ALL.some((t) => t.id === id) ? id : '')
      const frame = document.getElementById(id)?.querySelector<HTMLIFrameElement>('iframe[data-src]')
      if (!frame) return
      frame.src = frame.dataset.src as string
      frame.removeAttribute('data-src')
    }
    window.addEventListener('hashchange', onHash)
    onHash()
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const tool = BROWSER_TOOLS.find((t) => t.id === open)

  return (
    <div className="tools">
      <Head>
        <html lang="en" />
        <title>Tools. Demien Rapp</title>
        <meta name="description" content={TOOLS_DESC} />
        <link rel="canonical" href={TOOLS_URL} />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Demien Rapp" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:title" content="Tools. Demien Rapp" />
        <meta property="og:description" content={TOOLS_DESC} />
        <meta property="og:url" content={TOOLS_URL} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <h1 className="vh">Tools</h1>

      <main>
        <ul className="toolStart">
          {ALL.map((t) => (
            <li key={t.id}>
              {/* a real link for crawlers and new tabs, a plain click opens the tool in here */}
              <a
                href={t.href}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return
                  e.preventDefault()
                  location.hash = t.id
                }}
              >
                {t.name} <span>{t.what}</span>
              </a>
            </li>
          ))}
        </ul>

        {BROWSER_TOOLS.map((t) => (
          <section className="toolPanel" id={t.id} key={t.id} aria-label={t.name}>
            <iframe
              title={t.name}
              data-src={t.url}
              sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
              allow={t.camera ? 'camera; fullscreen; web-share' : 'fullscreen; web-share'}
              referrerPolicy="no-referrer"
            />
          </section>
        ))}

        {/* Desktop-Programm, kein iframe. Kauf ueber itch.io (nur ein Link). */}
        <section className="toolPanel toolMosh" id="mosh-unit" aria-label="MOSH_UNIT">
          <MoshDemo />
          <div className="say">
            <p>
              Break videos. Create something new. Drop in a clip, click an effect, watch it fall apart.
            </p>
            <p>
              Version 2.0: 13 effects and 4 ready-made looks, melt one clip into the next, glitches that hit
              with your music. Exports MP4, runs offline on Windows 10/11 64-bit.
            </p>
            <p>7.99 USD, one-time. Sold and handled by itch.io.</p>
            <div className="actions">
              <a className="buy" href={ITCH_URL} target="_blank" rel="noopener">
                Buy on itch.io
              </a>
              <Link to="/mosh_unit">Product page</Link>
            </div>
          </div>
        </section>
      </main>

      <nav className="toolBar" aria-label="Tools">
        {open ? <a href="#">← Tools</a> : <Link to="/">← Works</Link>}
        <div className="toolTabs">
          {open &&
            ALL.map((t) => (
              <a key={t.id} href={`#${t.id}`} aria-current={t.id === open || undefined}>
                {t.name}
              </a>
            ))}
        </div>
        {tool && canFill && (
          <button
            type="button"
            className="wideOnly"
            onClick={() => document.getElementById(open)?.requestFullscreen().catch(() => {})}
          >
            Fullscreen
          </button>
        )}
        {tool && (
          <a className="wideOnly" href={tool.source} target="_blank" rel="noopener">
            GitHub
          </a>
        )}
        {!open && <Link to="/datamoshing">Datamoshing</Link>}
        {!open && <Link to="/impressum">Impressum</Link>}
        {!open && <Link className="wideOnly" to="/datenschutz">Privacy</Link>}
      </nav>
    </div>
  )
}
