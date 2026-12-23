import { useEffect, useRef, useState } from 'react'

/* The start picture. It behaves like a video stream without keyframes: moving
   the pointer drags the pixels along in blocks, and blocks of the next work
   slip in underneath. Once enough have arrived, the next work takes over.
   Nothing moves unless the visitor does (no permanent animation).
   The <img> and the label below the canvas are the fallback: no JS, reduced
   motion, screen readers. */

export interface StageWork {
  id: string
  title: string
  year: string
  src: string
}

const BLOCK = 16 // macroblock in CSS px, like in MPEG
const REACH = 0.3 // radius of the pointer, share of the shorter side
const PUSH = 56 // max. shift per frame in CSS px
const LEAK = 0.16 // how fast the next work slips in
const TAKEOVER = 0.42 // share of new blocks after which the next work takes over
const FLUSH_MS = 620

export function MoshStage({
  works,
  start,
  want,
  hint,
}: {
  works: StageWork[]
  start: number
  /** id of the work hovered in the taskbar */
  want: string | null
  hint: { mouse: string; touch: string }
}) {
  const [cur, setCur] = useState(start)
  const [live, setLive] = useState(false)
  const box = useRef<HTMLAnchorElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const show = useRef<((i: number) => void) | null>(null)

  useEffect(() => {
    const el = box.current
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!el || !cv || !ctx) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show.current = setCur
      return () => void (show.current = null)
    }

    const scratch = document.createElement('canvas')
    const sctx = scratch.getContext('2d')!
    const images = new Map<number, Promise<HTMLImageElement>>()
    const frames = new Map<number, HTMLCanvasElement>() // rendered at stage size
    let dead = false
    let W = 0
    let H = 0
    let dpr = 1
    let B = BLOCK
    let cols = 0
    let rows = 0
    let taken = new Uint8Array(0) // 1 = block already shows the incoming work
    let count = 0
    let now = start
    let build = 0 // invalidates frames that finish after a resize
    let raf = 0
    let flush: { to: number; order: number[]; pos: number; t0: number; vy: number } | null = null
    let ptr: { x: number; y: number } | null = null
    let move = { x: 0, y: 0, dx: 0, dy: 0 }

    const after = (i: number) => (i + 1) % works.length

    const load = (i: number) => {
      let p = images.get(i)
      if (!p) {
        p = new Promise((ok, no) => {
          const im = new Image()
          im.onload = () => ok(im)
          im.onerror = no
          im.src = works[i].src
        })
        images.set(i, p)
        p.catch(() => images.delete(i))
      }
      return p
    }

    /* Picture plus title as one frame. The title is part of the picture, so it
       gets dragged along with it. */
    const frame = async (i: number) => {
      const done = frames.get(i)
      if (done) return done
      const id = build
      const [im] = await Promise.all([load(i), document.fonts.load('64px Endless').catch(() => null)])
      if (dead || id !== build || !W) return null
      const c = document.createElement('canvas')
      c.width = W
      c.height = H
      const g = c.getContext('2d')!
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight)
      const w = im.naturalWidth * s
      const h = im.naturalHeight * s
      g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h)

      const css = getComputedStyle(el)
      const pad = 12 * dpr
      const left = (parseFloat(css.getPropertyValue('--labelX')) || 0) * dpr
      const { title, year } = works[i]
      let size = Math.min(72 * dpr, W * 0.115)
      const widths = () => {
        g.font = `${size}px Endless, Arial, sans-serif`
        const a = g.measureText(title).width
        g.font = `${size / 2}px Endless, Arial, sans-serif`
        return [a, g.measureText(year).width]
      }
      let [a, b] = widths()
      const room = W - left - pad * 2 - size / 4
      if (a + b > room) {
        size *= room / (a + b)
        ;[a, b] = widths()
      }
      const top = H - size * 1.2
      g.fillStyle = css.getPropertyValue('--paper')
      g.fillRect(0, top, left + a + b + size / 4 + pad * 1.5, H - top)
      g.fillStyle = css.getPropertyValue('--ink')
      g.textBaseline = 'alphabetic'
      const base = H - size * 0.3
      g.font = `${size}px Endless, Arial, sans-serif`
      g.fillText(title, left, base)
      g.font = `${size / 2}px Endless, Arial, sans-serif`
      g.fillText(year, left + a + size / 4, base)
      frames.set(i, c)
      return c
    }

    const reset = () => {
      taken = new Uint8Array(cols * rows)
      count = 0
    }

    const put = (from: HTMLCanvasElement, b: number) => {
      const x = (b % cols) * B
      const y = ((b / cols) | 0) * B
      ctx.drawImage(from, x, y, B, B, x, y, B, B)
      if (!taken[b]) {
        taken[b] = 1
        count++
      }
    }

    /* shift one block: take the old pixels from (x - ox, y - oy) */
    const drag = (x: number, y: number, ox: number, oy: number) => {
      const sx = Math.max(0, Math.min(W - B, x - ox))
      const sy = Math.max(0, Math.min(H - B, y - oy))
      ctx.drawImage(scratch, sx, sy, B, B, x, y, B, B)
    }

    const smear = () => {
      const { x, y, dx, dy } = move
      move = { x, y, dx: 0, dy: 0 }
      if (!dx && !dy) return
      const max = PUSH * dpr
      const vx = Math.max(-max, Math.min(max, dx))
      const vy = Math.max(-max, Math.min(max, dy))
      const r = Math.min(W, H) * REACH
      const speed = Math.min(1, Math.hypot(vx, vy) / (24 * dpr))
      const next = frames.get(after(now))
      sctx.drawImage(cv, 0, 0)
      const c0 = Math.max(0, Math.floor((x - r) / B))
      const c1 = Math.min(cols - 1, Math.floor((x + r) / B))
      const r0 = Math.max(0, Math.floor((y - r) / B))
      const r1 = Math.min(rows - 1, Math.floor((y + r) / B))
      for (let j = r0; j <= r1; j++) {
        for (let i = c0; i <= c1; i++) {
          const fall = 1 - Math.hypot(i * B + B / 2 - x, j * B + B / 2 - y) / r
          if (fall <= 0) continue
          const b = j * cols + i
          if (next && !taken[b] && Math.random() < fall * speed * LEAK) put(next, b)
          else drag(i * B, j * B, Math.round(vx * fall), Math.round(vy * fall))
        }
      }
      if (next && count > cols * rows * TAKEOVER) begin(after(now), vy * 0.3, true)
    }

    /* let the rest of a work break through, patch by patch */
    const begin = (to: number, vy: number, keep = false) => {
      if (!keep) reset()
      const seeds = Array.from({ length: 6 }, () => [Math.random() * cols, Math.random() * rows])
      const order = Array.from({ length: cols * rows }, (_, b) => b)
        .filter((b) => !taken[b])
        .map((b) => {
          const near = Math.min(...seeds.map(([sx, sy]) => Math.hypot((b % cols) - sx, ((b / cols) | 0) - sy)))
          return [b, near * (0.4 + Math.random())]
        })
        .sort((p, q) => p[1] - q[1])
        .map((p) => p[0])
      flush = { to, order, pos: 0, t0: performance.now(), vy }
      now = to
      setCur(to)
      wake()
    }

    const stepFlush = (t: number) => {
      const f = flush!
      const src = frames.get(f.to)
      if (!src) return void (flush = null)
      const p = Math.min(1, Math.max(0, (t - f.t0) / FLUSH_MS))
      const upTo = Math.floor(f.order.length * p * p)
      sctx.drawImage(cv, 0, 0)
      for (let k = upTo; k < f.order.length; k++) {
        if (Math.random() < 0.5) continue
        const b = f.order[k]
        drag((b % cols) * B, ((b / cols) | 0) * B, 0, Math.round(f.vy * Math.random()))
      }
      for (; f.pos < upTo; f.pos++) put(src, f.order[f.pos])
      if (p === 1) {
        ctx.drawImage(src, 0, 0)
        flush = null
        reset()
        frame(after(now)).catch(() => {})
      }
    }

    const tick = (t: number) => {
      raf = 0
      if (flush) stepFlush(t)
      else smear()
      if (flush) wake()
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    let asked = -1
    show.current = async (i) => {
      asked = i
      if (i === now) return
      const f = await frame(i).catch(() => null)
      // the pointer may have moved on while the picture was loading
      if (!f || dead || asked !== i || i === now) return
      begin(i, (i > now ? 1 : -1) * 14 * dpr)
    }

    const rebuild = async () => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return // hidden while a work is open
      dpr = Math.min(2, window.devicePixelRatio || 1)
      B = Math.round(BLOCK * dpr)
      const w = Math.round(r.width * dpr)
      const h = Math.round(r.height * dpr)
      build++
      frames.clear()
      flush = null
      W = w
      H = h
      cols = Math.ceil(W / B)
      rows = Math.ceil(H / B)
      reset()
      const first = await frame(now).catch(() => null)
      if (!first || dead) return
      cv.width = scratch.width = W
      cv.height = scratch.height = H
      ctx.drawImage(first, 0, 0)
      setLive(true)
      frame(after(now)).catch(() => {})
    }

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      const x = (e.clientX - r.left) * dpr
      const y = (e.clientY - r.top) * dpr
      if (ptr) {
        move = { x, y, dx: move.dx + x - ptr.x, dy: move.dy + y - ptr.y }
        wake()
      }
      ptr = { x, y }
    }
    const onLeave = () => (ptr = null)

    let size = ''
    const ro = new ResizeObserver(([e]) => {
      const key = `${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`
      if (key === size || key === '0x0') return
      size = key
      rebuild()
    })
    ro.observe(el)
    const scheme = matchMedia('(prefers-color-scheme: dark)')
    scheme.addEventListener('change', rebuild)
    cv.addEventListener('pointermove', onMove)
    cv.addEventListener('pointerleave', onLeave)
    cv.addEventListener('pointercancel', onLeave)
    return () => {
      dead = true
      show.current = null
      cancelAnimationFrame(raf)
      ro.disconnect()
      scheme.removeEventListener('change', rebuild)
      cv.removeEventListener('pointermove', onMove)
      cv.removeEventListener('pointerleave', onLeave)
      cv.removeEventListener('pointercancel', onLeave)
    }
  }, [works, start])

  // short delay, so crossing the list does not trigger every single work
  useEffect(() => {
    if (!want) return
    const t = setTimeout(() => show.current?.(works.findIndex((w) => w.id === want)), 70)
    return () => clearTimeout(t)
  }, [want, works])

  const w = works[cur]
  return (
    <div className="stage">
      <a className="stagePic" ref={box} href={`#${w.id}`} aria-label={`${w.title}, ${w.year}`} draggable={false}>
        <img src={w.src} alt="" draggable={false} />
        <span className="stageLabel">
          {w.title} <span className="workYear">{w.year}</span>
        </span>
        <canvas ref={canvas} hidden={!live} aria-hidden="true" />
      </a>
      <p className="stageHint">
        <span className="forMouse">{hint.mouse}</span>
        <span className="forTouch">{hint.touch}</span>
      </p>
    </div>
  )
}
