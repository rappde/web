import { useEffect, type RefObject } from 'react'

/* Silent clips take turns: of all clips that can be seen, one plays, then the
   next one. With reduced motion they get controls instead. */
export function useTurns(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const clips = [...root.current!.querySelectorAll('video')]
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      clips.forEach((v) => (v.controls = true))
      return
    }
    const seen = new Set<Element>()
    let now: HTMLVideoElement | null = null
    const next = () => {
      const row = clips.filter((v) => seen.has(v))
      now = row.length ? row[(row.indexOf(now!) + 1) % row.length] : null
      if (!now) return
      now.currentTime = 0
      now.play().catch(() => {})
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)))
        if (now && !seen.has(now)) {
          now.pause()
          now = null
        }
        if (!now) next()
      },
      { threshold: 0.5 },
    )
    clips.forEach((v) => {
      v.muted = true
      v.addEventListener('ended', next)
      io.observe(v)
    })
    return () => {
      io.disconnect()
      clips.forEach((v) => {
        v.removeEventListener('ended', next)
        v.pause()
      })
    }
  }, [root])
}
