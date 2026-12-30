import { useEffect, useRef, useState } from 'react'

export interface Media {
  src: string
  alt: string
  /** `src` is a silent video, this is its first picture */
  poster?: string
}

const PHOTO_MS = 3500
const VIDEO_MS = 7000

/* The pictures of a work in one frame. They change by themselves while the
   frame is in the middle of the window, with a plain cut. Whoever swipes, taps
   or uses the arrows takes over, then nothing changes by itself any more.
   Without JS and with reduced motion it is a row to swipe. On wide windows
   several works stand next to each other, there nothing moves by itself. */
export function Slides({ media, off, next, back }: { media: Media[]; off: boolean; next: string; back: string }) {
  const row = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const shown = useRef(0) // where we scrolled to ourselves
  const [seen, setSeen] = useState(false)
  const [auto, setAuto] = useState(false)
  const many = media.length > 1

  const show = (i: number) => {
    const el = row.current!
    shown.current = (i + media.length) % media.length
    setAt(shown.current)
    el.scrollTo({ left: shown.current * el.clientWidth, behavior: 'instant' })
  }

  useEffect(() => {
    if (off) return
    setAuto(!matchMedia('(prefers-reduced-motion: reduce), (min-width: 1024px)').matches)
    // only the band in the middle of the window counts
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '-40% 0px -40% 0px' })
    io.observe(row.current!)
    return () => {
      io.disconnect()
      setSeen(false)
    }
  }, [off])

  useEffect(() => {
    if (!seen || off) return
    const slide = (i: number) => row.current!.children[i % media.length].firstElementChild as HTMLElement
    const video = slide(at) instanceof HTMLVideoElement ? (slide(at) as HTMLVideoElement) : null
    if (auto) video?.play().catch(() => {})
    const coming = slide(at + 1)
    if (coming instanceof HTMLImageElement) coming.loading = 'eager'
    const timer =
      auto && many
        ? setInterval(
            () => {
              // wait for a slow connection instead of showing an empty frame
              if (!document.hidden && !(coming instanceof HTMLImageElement && !coming.complete)) show(at + 1)
            },
            video ? VIDEO_MS : PHOTO_MS,
          )
        : 0
    return () => {
      clearInterval(timer)
      video?.pause()
    }
  }, [seen, off, auto, at, many, media])

  const onScroll = () => {
    const el = row.current!
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i === shown.current || i >= media.length) return
    shown.current = i
    setAt(i)
    setAuto(false)
  }
  const step = (d: 1 | -1) => {
    setAuto(false)
    show(at + d)
  }

  return (
    <div className={many ? 'shots many' : 'shots'}>
      <div className="slides" ref={row} onScroll={many ? onScroll : undefined} onClick={many ? () => setAuto(false) : undefined}>
        {media.map((m) => (
          <figure key={m.src}>
            {m.poster ? (
              <video src={m.src} poster={m.poster} muted loop playsInline controls={!auto} preload="none" aria-label={m.alt} />
            ) : (
              <img src={m.src} alt={m.alt} loading="lazy" />
            )}
          </figure>
        ))}
      </div>
      {many && (
        <div className="slideNav">
          <button type="button" onClick={() => step(-1)} aria-label={back}>←</button>
          <span>{at + 1} / {media.length}</span>
          <button type="button" onClick={() => step(1)} aria-label={next}>→</button>
        </div>
      )}
    </div>
  )
}
