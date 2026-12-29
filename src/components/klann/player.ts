/* The robot on /n20_mini. One loop is one file: 48 pictures of one crank turn,
   back to back. No 3D on the device, only the pictures around the current one
   are unpacked, so a phone needs little memory. If anything fails, the still
   picture under the canvas stays. */

const FRAMES = 48
const KEEP = 10
/** pictures per second, one step of the robot takes two seconds */
const RATE = 24

const mod = (a: number, n: number) => ((a % n) + n) % n
/** shortest way from a to b on the loop */
const way = (a: number, b: number) => mod(b - a + FRAMES / 2, FRAMES) - FRAMES / 2

/** Every WebP says its own length in bytes 4 to 8. */
function split(buf: ArrayBuffer) {
  const v = new DataView(buf)
  const list: Blob[] = []
  for (let o = 0; o + 12 <= buf.byteLength; ) {
    const n = v.getUint32(o + 4, true) + 8
    list.push(new Blob([new Uint8Array(buf, o, n)], { type: 'image/webp' }))
    o += n
  }
  if (list.length !== FRAMES) throw new Error('incomplete loop')
  return list
}

export interface Player { view(name: string): void; stop(): void }

export function player(stage: HTMLElement, canvas: HTMLCanvasElement, first: string): Player {
  const ctx = canvas.getContext('2d')
  const dark = matchMedia('(prefers-color-scheme:dark)')
  const small = matchMedia('(max-width:767px)')
  const ac = new AbortController()
  const on = (t: EventTarget, k: string, f: (e: never) => void) => t.addEventListener(k, f as EventListener, { signal: ac.signal })

  let name = first
  let loop: Blob[] = []
  let run = 0 // goes up with every new loop, late pictures of the old one are thrown away
  let pos = 0
  let going = !matchMedia('(prefers-reduced-motion:reduce)').matches
  let shown = -1
  let near = true
  let drag: { x: number; id: number; far: number } | null = null
  const ready = new Map<number, ImageBitmap>()
  const busy = new Set<number>()

  const empty = () => {
    ready.forEach((b) => b.close())
    ready.clear()
    busy.clear()
    shown = -1
  }

  async function load() {
    const mine = ++run
    loop = []
    empty()
    canvas.hidden = true
    if (!ctx || !('createImageBitmap' in window)) return
    const url = `/n20_mini/${name}-${dark.matches ? 'dark' : 'light'}-${small.matches ? 's' : 'l'}.bin`
    for (let i = 0; i < 3 && mine === run; i++) {
      try {
        const r = await fetch(url, { signal: ac.signal })
        if (!r.ok) throw new Error(String(r.status))
        const list = split(await r.arrayBuffer())
        if (mine === run) {
          loop = list
          pos = name === 'print' ? FRAMES - 1 : 0
        }
        return
      } catch {
        if (ac.signal.aborted) return
        await new Promise((ok) => setTimeout(ok, 1500))
      }
    }
  }

  function unpack(i: number) {
    if (!loop.length || ready.has(i) || busy.has(i) || busy.size > 2) return
    const mine = run
    busy.add(i)
    createImageBitmap(loop[i]).then(
      (b) => {
        if (mine !== run) return b.close()
        busy.delete(i)
        ready.set(i, b)
        while (ready.size > KEEP) {
          const far = [...ready.keys()].reduce((a, c) => (Math.abs(way(c, pos)) > Math.abs(way(a, pos)) ? c : a))
          ready.get(far)!.close()
          ready.delete(far)
        }
      },
      () => mine === run && busy.delete(i),
    )
  }

  let raf = 0
  let last = 0
  let dir = 1
  function frame(now: number) {
    raf = near ? requestAnimationFrame(frame) : 0
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!loop.length) return
    // a print is slow, one bed takes four times as long as a step
    const move = drag || !going ? 0 : RATE * dt * (name === 'print' ? 0.25 : 1)
    if (move) dir = 1
    pos = mod(pos + move, FRAMES)
    const want = Math.floor(pos)
    for (let k = 0; k < 4; k++) unpack(mod(want + k * dir, FRAMES))
    let best = -1
    for (const i of ready.keys()) if (best < 0 || Math.abs(way(i, want)) < Math.abs(way(best, want))) best = i
    if (best < 0 || best === shown) return
    const b = ready.get(best)!
    if (canvas.width !== b.width || canvas.height !== b.height) {
      canvas.width = b.width
      canvas.height = b.height
    }
    ctx!.drawImage(b, 0, 0)
    canvas.hidden = false
    shown = best
  }

  // only runs while it can be seen
  const io = new IntersectionObserver(([e]) => {
    near = e.isIntersecting
    if (near && !raf) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  })
  io.observe(stage)

  // pull the robot sideways: the feet follow the finger. A tap stops or starts it
  on(stage, 'pointerdown', (e: PointerEvent) => {
    if (e.button || (e.target as Element).closest('a,button,label')) return
    drag = { x: e.clientX, id: e.pointerId, far: 0 }
    stage.classList.add('grabbing')
  })
  on(window, 'pointermove', (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x
    drag.x = e.clientX
    drag.far += Math.abs(dx)
    if (!dx) return
    dir = Math.sign(dx)
    // the picture is 125 mm high, one crank turn walks 46.5 mm
    pos = mod(pos + ((dx * 125) / canvas.clientHeight / 0.83 / 46.5) * FRAMES, FRAMES)
  })
  const release = () => {
    drag = null
    stage.classList.remove('grabbing')
  }
  on(window, 'pointerup', (e: PointerEvent) => {
    if (drag && e.pointerId === drag.id && drag.far < 5) going = !going
    release()
  })
  on(window, 'pointercancel', release)
  on(dark, 'change', load)
  on(small, 'change', load)
  load()

  return {
    view(n) {
      if (n === name) return
      name = n
      load()
    },
    stop() {
      run++
      cancelAnimationFrame(raf)
      ac.abort()
      io.disconnect()
      empty()
    },
  }
}
