import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Seo } from '@/components/Seo'
import type { Lang } from '@/content/types'
import { home, STAGE, STAGE_START, type HomeWork, type HomePara } from '@/content/home'
import { startFilm, type Film, type Scene, type Shot } from '@/components/moshFilm'
import { SiteFooter } from '@/components/Shell'

/* Startseite, EN unter "/" und DE unter "/de". Inhalte in content/home.ts.
   One film that fills the window: a click or tap anywhere brings the next
   work with title and text. Its pictures wait in a strip at the bottom: once
   one is picked, the same click goes through them and ends back at the text.
   Phones and tablets get a calm page to scroll instead: portrait, text, then
   every work with its pictures in the open. So does everyone without JS or
   WebGL or with reduced motion. */

/** [Wort](https://…) im Text wird zum Link in einem neuen Tab. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g)
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        return m ? (
          <a key={i} href={m[2]} target="_blank" rel="noopener">
            {m[1]}
          </a>
        ) : (
          part
        )
      })}
    </>
  )
}

function Para({ p }: { p: HomePara }) {
  if (!p.lead) return <Rich text={p.text} />
  return (
    <>
      <em>
        <Rich text={p.lead} />
      </em>
      {p.break ? <br /> : ' '}
      <Rich text={p.text} />
    </>
  )
}

type Media = { src: string; alt: string; caption?: string; poster?: string }

/* All pictures and videos of a work, whichever field they are in. */
function mediaOf(w: HomeWork): Media[] {
  if (w.gallery) return w.gallery
  if (w.video) return [{ src: w.video.src, poster: w.video.poster, alt: w.video.label }]
  return w.image ? [w.image] : []
}

/* Title picture first, then everything there is to see. */
function shotsOf(w: HomeWork): Shot[] {
  return [
    { src: STAGE[w.id], alt: '' },
    ...mediaOf(w).map((m) => (m.poster ? { src: m.poster, video: m.src, alt: m.alt } : { src: m.src, alt: m.alt })),
  ]
}

/* Where the film runs; site.css and the portrait below follow the same split. */
const FILM = '(min-width:768px) and (hover:hover) and (prefers-reduced-motion:no-preference)'
const CALM = '(max-width:767px),(hover:none)'
const WHEEL_REST = 500 // ms, one turn of the wheel is one step on every device

/* A picture in the plain page. Small ones are cropped, a tap shows them whole. */
function Shown({ m, small = false }: { m: Media; small?: boolean }) {
  const [big, setBig] = useState(false)
  return (
    <figure className={big ? 'big' : undefined}>
      {m.poster ? (
        <video src={m.src} poster={m.poster} muted loop playsInline controls preload="none" aria-label={m.alt} />
      ) : small ? (
        <button type="button" aria-pressed={big} onClick={() => setBig(!big)}>
          <img src={m.src} alt={m.alt} loading="lazy" />
        </button>
      ) : (
        <img src={m.src} alt={m.alt} loading="lazy" />
      )}
    </figure>
  )
}

/* Title picture of the work first, if it is among its pictures. */
function leadFirst(w: HomeWork): Media[] {
  const all = mediaOf(w)
  const lead = all.find((m) => (m.poster ?? m.src) === STAGE[w.id]) ?? all[0]
  return lead ? [lead, ...all.filter((m) => m !== lead)] : []
}

export default function Home({ lang = 'en' }: { lang?: Lang }) {
  const c = home[lang]
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const probe = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)
  const film = useRef<Film | null>(null)
  const [pos, setPos] = useState(0)
  const [list, setList] = useState(false) // phone: works list unfolded

  const scenes = useMemo<Scene[]>(
    () => [
      { id: 'intro', title: 'Demien Rapp', shots: [{ src: STAGE[STAGE_START], alt: '' }] },
      ...c.works.map((w) => ({ id: w.id, title: w.title, year: w.year, shots: shotsOf(w) })),
    ],
    [c],
  )

  /* Every picture of the film in order, with its work and its place in it. */
  const frames = useMemo(() => scenes.flatMap((s) => s.shots.map((shot, n) => ({ id: s.id, n, of: s.shots.length, alt: shot.alt }))), [scenes])
  const now = frames[pos]
  const first = pos - now.n // title picture of this work
  const upcoming = (c.works[c.works.findIndex((w) => w.id === now.id) + 1] ?? { label: 'Demien Rapp' }).label
  const at = useRef(0)
  const picked = useRef<number | null>(null) // picture chosen by click, stays after hovering
  const [viewing, setViewing] = useState(false) // same as picked !== null, for the layout
  const pick = useCallback((i: number | null) => {
    picked.current = i
    setViewing(i !== null)
  }, [])

  const go = useCallback(
    (i: number, from?: { x: number; y: number }) => {
      const to = (i + frames.length) % frames.length
      if (to === at.current) return
      at.current = to
      setPos(to)
      setList(false)
      film.current?.go(to, from)
      const { id } = frames[to]
      // sound goes on through the pictures of its own work, not beyond
      root.current?.querySelectorAll<HTMLAudioElement>(`.scene:not([data-scene="${id}"]) audio`).forEach((a) => a.pause())
      history.replaceState(history.state, '', id === 'intro' ? location.pathname : `#${id}`)
    },
    [frames],
  )

  /* The one step of the page: next or previous work. */
  const goWork = useCallback(
    (d: 1 | -1, from?: { x: number; y: number }) => {
      const starts = frames.flatMap((f, i) => (f.n ? [] : [i]))
      const n = starts.filter((s) => s <= at.current).length - 1
      pick(null)
      go(starts[(n + d + starts.length) % starts.length], from)
    },
    [frames, go, pick],
  )

  /* While looking at pictures: the next one, past either end back to the text. */
  const goPic = useCallback(
    (d: 1 | -1) => {
      const { n, of } = frames[at.current]
      const to = (n + d) % of
      pick(to ? at.current + d : null)
      go(at.current - n + to)
    },
    [frames, go, pick],
  )

  useEffect(() => {
    const wide = matchMedia(FILM)
    const el = root.current!
    const linked = () => Math.max(0, frames.findIndex((f) => f.id === location.hash.slice(1)))
    const step = (d: 1 | -1, from?: { x: number; y: number }) => (picked.current === null ? goWork(d, from) : goPic(d))
    const run = () => {
      film.current?.stop()
      film.current = null
      pick(null)
      at.current = linked()
      setPos(at.current)
      // set directly, the film measures the page in its final layout
      el.classList.toggle('live', wide.matches)
      if (wide.matches) film.current = startFilm(el, canvas.current!, probe.current!, scenes, at.current)
      el.classList.toggle('live', !!film.current)
      setLive(!!film.current)
    }

    const busy = (e: PointerEvent) =>
      e.pointerType === 'touch' || !!(e.target as Element).closest?.('a,button,audio,.filmIndex,.filmNav,.thumbs,.say')
    let down: { x: number; y: number } | null = null
    const onDown = (e: PointerEvent) => {
      down = e.button === 0 && e.isPrimary && !busy(e) ? { x: e.clientX, y: e.clientY } : null
    }
    const onUp = (e: PointerEvent) => {
      if (!down || !film.current) return
      const dx = e.clientX - down.x
      const dy = e.clientY - down.y
      down = null
      if (Math.hypot(dx, dy) < 10) step(1, { x: e.clientX, y: e.clientY })
    }
    const onCancel = () => (down = null)
    let rest = 0
    const onWheel = (e: WheelEvent) => {
      if (!film.current || e.ctrlKey || (e.target as Element).closest('.filmIndex')) return
      const text = (e.target as Element).closest('.say')
      if (text && text.scrollHeight > text.clientHeight + 1) return
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (e.timeStamp < rest || Math.abs(d) < 4) return
      rest = e.timeStamp + WHEEL_REST
      step(d > 0 ? 1 : -1, { x: e.clientX, y: e.clientY })
    }
    const onKey = (e: KeyboardEvent) => {
      if (!film.current || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('audio')) return
      if (e.key === 'Escape') {
        setList(false)
        if (picked.current !== null) {
          pick(null)
          go(at.current - frames[at.current].n)
        }
      }
      if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) step(1)
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) step(-1)
      else return
      e.preventDefault()
    }
    const onHash = () => {
      pick(null)
      if (film.current) go(linked())
    }

    // the graphics card may drop the canvas: plain page until it is back
    const cv = canvas.current!
    const onLost = (e: Event) => {
      e.preventDefault()
      film.current?.stop()
      film.current = null
      setLive(false)
    }
    // without this Chrome swallows the first tap after a fast swipe
    const onTouchMove = (e: TouchEvent) => e.cancelable && e.preventDefault()
    cv.addEventListener('touchmove', onTouchMove, { passive: false })
    cv.addEventListener('webglcontextlost', onLost)
    cv.addEventListener('webglcontextrestored', run)

    run()
    wide.addEventListener('change', run)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('hashchange', onHash)
    return () => {
      wide.removeEventListener('change', run)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('hashchange', onHash)
      film.current?.stop()
      film.current = null
      cv.removeEventListener('touchmove', onTouchMove)
      cv.removeEventListener('webglcontextlost', onLost)
      cv.removeEventListener('webglcontextrestored', run)
      // browsers allow only a few canvases at a time, give this one back
      cv.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [scenes, frames, go, goWork, goPic, pick])

  const cls = (id: string, extra = '') => `scene${extra}${live && now.id === id ? (now.n ? ' on' : ' on first') : ''}`

  return (
    <div className={`film${live ? ' live' : ''}${viewing ? ' viewing' : ''}`} ref={root}>
      <Seo c={c} />
      <a className="skip" href={`#${c.works[0].id}`}>
        {c.skip}
      </a>
      <canvas key={lang} className="filmCanvas" ref={canvas} aria-hidden="true" />
      <div className="filmProbe" ref={probe} aria-hidden="true" />

      <nav className={list ? 'filmIndex open' : 'filmIndex'} aria-label={c.worksLabel}>
        <button type="button" aria-expanded={list} onClick={() => setList(!list)}>
          {list ? c.close : c.worksLabel}
        </button>
        <ul onClick={() => setList(false)}>
          {c.works.map((w) => (
            <li key={w.id}>
              <a href={`#${w.id}`} aria-current={(live && now.id === w.id) || undefined}>
                {w.label}
              </a>
            </li>
          ))}
          <li className="apart"><Link to="/tools">Tools</Link></li>
          <li><Link to="/datamoshing">Datamoshing</Link></li>
          <li className="apart small"><Link to="/impressum">Impressum</Link></li>
          <li className="small"><Link to="/datenschutz">{lang === 'de' ? 'Datenschutz' : 'Privacy'}</Link></li>
          {/* kein Router-Link, /eisbaer ist statisch (public/eisbaer.html) */}
          <li className="small"><a href="/eisbaer">{c.surprise}</a></li>
        </ul>
      </nav>

      {/* Hovering shows a picture, a click opens it for looking through them. */}
      {live && pos > 0 && (
        <div
          className="thumbs"
          key={now.id}
          onPointerLeave={(e) => e.pointerType === 'mouse' && go(picked.current ?? first)}
        >
          {scenes.find((s) => s.id === now.id)!.shots.map((shot, n) => (
            <button
              type="button"
              key={n}
              aria-label={shot.alt || undefined}
              aria-pressed={now.n === n}
              onPointerEnter={(e) => e.pointerType === 'mouse' && go(first + n)}
              onClick={() => {
                pick(n ? first + n : null)
                go(first + n)
              }}
            >
              {n ? <img src={shot.src} alt="" draggable={false} /> : 'Text'}
            </button>
          ))}
        </div>
      )}
      <div className="filmNav">
        {viewing ? (
          <>
            <button type="button" onClick={() => goPic(-1)} aria-label={c.backPicture}>←</button>
            <button type="button" onClick={() => goPic(1)} aria-label={c.nextPicture}>
              {now.n} / {now.of - 1} →
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => goWork(-1)} aria-label={c.back}>←</button>
            <button type="button" onClick={() => goWork(1)} aria-label={`${c.next}: ${upcoming}`}>
              {pos ? upcoming : c.begin} →
            </button>
          </>
        )}
      </div>
      <p className="vh" aria-live="polite">{live && now.n > 0 ? now.alt : ''}</p>

      <main>
        <section className={cls('intro', ' intro')} data-scene="intro">
          <picture>
            <source media={CALM} srcSet="/images/demien-portrait-glitch.jpg" />
            <img className="introPic" src={STAGE[STAGE_START]} alt="" />
          </picture>
          <h1 className="sceneTitle">Demien Rapp</h1>
          <div className="say">
            {c.intro.map((p, i) => (
              <p key={i}><span>{p}</span></p>
            ))}
            <p>
              <span>
                {c.contact.text} <Link to="/manifest">{c.contact.link}</Link>.
              </span>
            </p>
            <ul className="socials" aria-label={c.profilesLabel}>
              <li><a href="https://github.com/rappde" target="_blank" rel="me noopener">GitHub</a></li>
              <li><a href="https://www.youtube.com/@demienrapp" target="_blank" rel="me noopener">YouTube</a></li>
              <li><a href="https://www.linkedin.com/in/demien-rapp-983b8a1ab/" target="_blank" rel="me noopener">LinkedIn</a></li>
              <li><a href="https://www.instagram.com/rappde_" target="_blank" rel="me noopener">Instagram</a></li>
              <li><a href="mailto:demien.rp@gmail.com">Mail</a></li>
            </ul>
            <a className="qr" href="/images/demien-portrait.jpg" target="_blank" rel="noopener" aria-label={c.qrLabel}>
              <img src="/images/qr-code.png" alt={c.qrAlt} />
            </a>
          </div>
        </section>

        {c.works.map((w) => (
          <article className={cls(w.id)} id={w.id} data-scene={w.id} key={w.id}>
            <h2 className="sceneTitle">
              {w.title} <span className="workYear">{w.year}</span>
            </h2>
            <div className="shots">
              {leadFirst(w).slice(0, 1).map((m) => <Shown key={m.src} m={m} />)}
            </div>
            <div className="say">
              {w.desc.map((d, i) => (
                <Fragment key={i}>
                  <p className={d.big ? 'big' : undefined}>
                    <span><Para p={d} /></span>
                  </p>
                  {d.audio && <audio src={d.audio} controls preload="none" aria-label={d.lead} />}
                </Fragment>
              ))}
              {w.page && (
                <p>
                  <span><Link to={w.page.href}>{w.page.label} →</Link></span>
                </p>
              )}
            </div>
            <div className="shots more">
              {leadFirst(w).slice(1).map((m) => <Shown key={m.src} m={m} small />)}
            </div>
          </article>
        ))}
      </main>

      <SiteFooter lang={lang}>
        {/* kein Router-Link, /eisbaer ist statisch (public/eisbaer.html) */}
        <a id="surprise" href="/eisbaer">
          {c.surprise}
        </a>
      </SiteFooter>
    </div>
  )
}
