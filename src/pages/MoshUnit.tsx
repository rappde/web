import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Lang } from '@/content/types'
import type { MoshUnitContent } from '@/content/mosh-unit'
import { moshUnit, ITCH_URL } from '@/content/mosh-unit'
import { MoshUnitSeo } from '@/components/MoshUnitSeo'
import { SiteFooter } from '@/components/Shell'
import { startFilm, type Film } from '@/components/moshFilm'

/* MOSH_UNIT als Verkaufsseite: ein fensterfuellender Mosh-Film aus den Clips
   der App, darueber nur Name, Satz und Kaufen. */

const AUTO_MS = 5000 // der naechste Clip bricht von selbst durch

/* Kauf nur ueber itch.io, hier nur ein Link: kein Vertragsschluss auf dieser
   Seite, keine Anfrage an itch.io vor dem Klick. */
function Buy({ children }: { children: string }) {
  return (
    <a className="buy" href={ITCH_URL} target="_blank" rel="noopener noreferrer">
      {children} →
    </a>
  )
}

function Stage({ c }: { c: MoshUnitContent }) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const probe = useRef<HTMLDivElement>(null)
  const film = useRef<Film | null>(null)
  const [at, setAt] = useState(0)
  const from = useRef<{ x: number; y: number } | undefined>(undefined)
  const clips = c.demo.effects

  /* Ohne WebGL oder mit reduzierter Bewegung bleibt das Standbild stehen. */
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const scenes = clips.map((e) => ({
      id: e.id,
      title: '',
      shots: [{ src: e.poster as string, video: e.video, alt: e.blurb }],
    }))
    film.current = startFilm(root.current!, canvas.current!, probe.current!, scenes, 0)
    return () => {
      film.current?.stop()
      film.current = null
    }
  }, [clips])

  useEffect(() => {
    const r = canvas.current!.getBoundingClientRect()
    const p = from.current
    film.current?.go(at, p && { x: p.x - r.left, y: p.y - r.top })
    from.current = undefined
    const timer = setTimeout(() => {
      if (!film.current || document.hidden) return
      from.current = { x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height }
      setAt((i) => (i + 1) % clips.length)
    }, AUTO_MS)
    return () => clearTimeout(timer)
  }, [at, clips.length])

  return (
    <div
      className="moshStage"
      ref={root}
      onClick={(e) => {
        if ((e.target as Element).closest('a,button')) return
        from.current = { x: e.clientX, y: e.clientY }
        setAt((i) => (i + 1) % clips.length)
      }}
    >
      <img src={clips[at].poster} alt={clips[at].blurb} />
      <canvas ref={canvas} aria-hidden="true" />
      <div className="moshProbe" ref={probe} aria-hidden="true" />

      <p className="moshNow">
        <button type="button" onClick={() => setAt((i) => (i + 1) % clips.length)}>
          {clips[at].name} →
        </button>
        <span>{c.hero.hint}</span>
      </p>

      <div className="moshPitch">
        <h1>MOSH_UNIT</h1>
        <p>{c.hero.tagline}</p>
        <div className="actions">
          <Buy>{c.pricing.cta}</Buy>
        </div>
        <p className="meta">{c.hero.priceNote}</p>
      </div>
    </div>
  )
}

export default function MoshUnit({ lang }: { lang: Lang }) {
  const c = moshUnit[lang]
  const de = lang === 'de'
  const shot = c.screenshots.items[0]

  return (
    <div className="product">
      <MoshUnitSeo content={c} />
      <a className="skip" href="#main">
        {de ? 'Zum Inhalt' : 'Skip to content'}
      </a>

      <header className="winbar productBar">
        <Link to={de ? '/de' : '/'}>← Demien Rapp</Link>
      </header>

      <main id="main">
        <Stage key={lang} c={c} />

        <section className="moshApp" aria-labelledby="app-title">
          <h2 id="app-title">{c.demo.title}</h2>
          <img src={shot.image} alt={shot.alt} width={1600} height={900} loading="lazy" />
          <p>{c.meta.description}</p>
          <ol>
            {c.workflow.steps.map((s) => (
              <li key={s.name}>{s.body}</li>
            ))}
          </ol>
          <div className="actions">
            <Buy>{c.pricing.cta}</Buy>
          </div>
          <p className="hint">{c.pricing.requirements}</p>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </div>
  )
}
