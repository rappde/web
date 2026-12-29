import * as THREE from 'three'
import { film, outline } from './materials'

/* Technical drawing of the robot, live: side view, the view from the left next
   to it, the view from above below it. Length and height are measured while it walks. */

type Parts = Record<string, { mesh: THREE.Mesh; edges: THREE.LineSegments; pose: THREE.Matrix4 }>
type P = [number, number]

/** Free nut pockets in the lid, body coordinates. */
const MOUNTS: THREE.Vector3[] = [new THREE.Vector3(-11.4, 14.7, 27.4), new THREE.Vector3(11.4, 14.7, 27.4)]
const WIDTH = 78

export function sheet(renderer: THREE.WebGLRenderer, geo: Record<string, THREE.BufferGeometry>) {
  /* the points of a part that can be outermost, seen from the side */
  const rim = (g: THREE.BufferGeometry) => {
    const pos = g.attributes.position
    const found = new Set<number>()
    for (let a = 0; a < 48; a++) {
      const c = Math.cos((a / 24) * Math.PI)
      const s = Math.sin((a / 24) * Math.PI)
      let best = -Infinity
      let at = 0
      for (let i = 0; i < pos.count; i++) {
        const v = pos.getX(i) * c + pos.getZ(i) * s
        if (v > best) [best, at] = [v, i]
      }
      found.add(at)
    }
    return [...found].map((i) => new THREE.Vector3().fromBufferAttribute(pos, i))
  }
  const foot = rim(geo.fu)
  const lid = rim(geo.deckel)

  const views = ([[0, -1, 0], [-1, 0, 0], [0, 0, 1]] as const).map((d, i) => {
    const c = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000)
    c.up.set(0, i === 2 ? 1 : 0, i === 2 ? 0 : 1)
    c.position.set(d[0] * 400, d[1] * 400, d[2] * 400)
    c.lookAt(0, 0, 0)
    return c
  })

  /* dimension lines and numbers, in pixels of the page */
  const flat = new THREE.Scene()
  const page = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10)
  const MAX = 400
  const lines = [0, 0xf5220b].map((color) => {
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3))
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, toneMapped: false, depthTest: false }))
    l.frustumCulled = false
    flat.add(l)
    return l
  })
  const labels = [0, 1, 2, 3].map(() => {
    const cv = document.createElement('canvas')
    cv.width = 192
    cv.height = 72
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    const m = new THREE.Mesh(new THREE.PlaneGeometry(76, 28.5), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, depthTest: false, side: THREE.DoubleSide }))
    m.scale.y = -1
    m.renderOrder = 2
    m.frustumCulled = false
    flat.add(m)
    return { m, cv, tex, text: '' }
  })
  function write(i: number, text: string, at: P) {
    const l = labels[i]
    l.m.position.set(at[0], at[1], 0)
    if (l.text === text) return
    l.text = text
    const c = l.cv.getContext('2d')!
    c.fillStyle = film.value ? '#fff' : '#000'
    c.fillRect(0, 0, 192, 72)
    c.fillStyle = i === 3 ? '#f5220b' : film.value ? '#000' : '#fff'
    c.font = `54px ${getComputedStyle(document.body).fontFamily}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, 96, 38)
    l.tex.needsUpdate = true
  }

  const v = new THREE.Vector3()
  return {
    theme() {
      ;(lines[0].material as THREE.LineBasicMaterial).color.set(film.value ? 0 : 0xffffff)
      labels.forEach((l) => (l.text = ''))
    },
    /** `left`: right edge of the text beside the drawing, null when the text is below. */
    render(world: THREE.Scene, parts: Parts, hull: THREE.Material, W: number, H: number, left: number | null) {
      const box = left === null ? { x: 8, y: 12, w: W - 16, h: H * 0.52 - 12 } : { x: left + 24, y: 24, w: W - left - 48, h: H - 60 - 48 }
      const s = Math.min(box.w / 226, box.h / 186) // pixels per mm
      const x0 = box.x + (box.w - 226 * s) / 2 + 74 * s
      const x1 = x0 + 110 * s
      const y0 = box.y + (box.h - 186 * s) / 2 + 60 * s
      const y1 = y0 + 78 * s
      const origin: P[] = [[x0, y0], [x1, y0], [x0, y1]]
      outline.value = 1.3 / s

      /* one colour for ink, then paper on top of it */
      const edges = Object.values(parts).map((p) => p.edges)
      views.forEach((c, i) => {
        const [cx, cy] = origin[i]
        Object.assign(c, { left: -cx / s, right: (W - cx) / s, top: cy / s, bottom: (cy - H) / s })
        c.updateProjectionMatrix()
        edges.forEach((e) => (e.visible = false))
        world.overrideMaterial = hull
        renderer.render(world, c)
        world.overrideMaterial = null
        edges.forEach((e) => (e.visible = true))
        renderer.render(world, c)
        renderer.clearDepth()
      })

      let [lo, hi, top] = [Infinity, -Infinity, 0]
      const reach = (pts: THREE.Vector3[], m: THREE.Matrix4) => {
        for (const p of pts) {
          v.copy(p).applyMatrix4(m)
          lo = Math.min(lo, v.x)
          hi = Math.max(hi, v.x)
          top = Math.max(top, v.z)
        }
      }
      for (let i = 0; i < 4; i++) reach(foot, parts[`fu${i}`].pose)
      reach(lid, parts.deckel.pose)

      const black: number[] = []
      const red: number[] = []
      const line = (to: number[], a: P, b: P) => to.push(...a, 0, ...b, 0)
      const across = (to: number[], a: number, b: number, y: number, from: number) => {
        line(to, [a, y], [b, y])
        for (const x of [a, b]) {
          line(to, [x, from], [x, y + Math.sign(y - from) * 5])
          line(to, [x - 4, y + 4], [x + 4, y - 4])
        }
      }
      across(black, x0 + lo * s, x0 + hi * s, y0 + 15 * s, y0 + 3 * s)
      across(black, x1 - (WIDTH / 2) * s, x1 + (WIDTH / 2) * s, y0 + 15 * s, y0 + 3 * s)
      line(black, [x0 - 56 * s, y0], [x0 + 56 * s, y0])
      line(black, [x1 - 44 * s, y0], [x1 + 44 * s, y0])
      const hx = x0 - 60 * s
      const hy = y0 - top * s
      line(black, [hx, y0], [hx, hy])
      line(black, [hx - 5, y0], [x0 - 56 * s, y0])
      line(black, [hx - 5, hy], [x0 - 30 * s, hy])
      for (const y of [y0, hy]) line(black, [hx - 4, y + 4], [hx + 4, y - 4])

      /* the two mounts */
      const at = MOUNTS.map((m) => v.copy(m).applyMatrix4(parts.deckel.pose).clone())
      const my = y1 - 48 * s
      for (const p of at) {
        for (let k = 0; k < 24; k++) {
          const ring = (n: number): P => [x0 + (p.x + 2.6 * Math.cos((n / 12) * Math.PI)) * s, y1 - (p.y + 2.6 * Math.sin((n / 12) * Math.PI)) * s]
          line(red, ring(k), ring(k + 1))
        }
        line(red, [x0 + p.x * s, y0 - p.z * s], [x0 + p.x * s, y0 - (p.z + 9) * s])
      }
      across(red, x0 + at[0].x * s, x0 + at[1].x * s, my, y1 - (at[0].y + 2.6) * s)

      ;[black, red].forEach((p, i) => {
        const a = lines[i].geometry.attributes.position as THREE.BufferAttribute
        a.array.set(p)
        a.needsUpdate = true
        lines[i].geometry.setDrawRange(0, p.length / 3)
      })
      write(0, String(Math.round(hi - lo)), [x0 + ((lo + hi) / 2) * s, y0 + 15 * s])
      write(1, String(WIDTH), [x1, y0 + 15 * s])
      write(2, String(Math.round(top)), [hx, (y0 + hy) / 2])
      write(3, document.documentElement.lang === 'de' ? '22,8' : '22.8', [x0 + 11.4 * s + 46, my])
      Object.assign(page, { left: 0, right: W, top: 0, bottom: H })
      page.updateProjectionMatrix()
      renderer.render(flat, page)
    },
  }
}
