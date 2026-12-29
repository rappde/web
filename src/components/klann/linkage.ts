/* Klann linkage of the printed robot. All points in mm, crank at 180 degrees,
   x = walking direction, z = up, origin on the crank axle. */

export type P2 = [number, number]
export type Mods = { crank: number; upper: number; foot: number }
export const PLAIN: Mods = { crank: 1, upper: 1, foot: 1 }

export const G = {
  A: [-6.72, 15.69] as P2, // upper rocker, fixed
  B: [-15.63, -5.1] as P2, // lower rocker, fixed
  C: [-7, 0] as P2, // crank pin
  E: [-23.11, 0.61] as P2, // lower rocker to coupler
  K: [-34.57, 2.42] as P2, // coupler to foot
  H: [-20.09, 20.79] as P2, // upper rocker to foot
  F: [-42.47, -16.35] as P2, // centre of the foot bar
}
export const YM = 19.6 // half the distance between the side walls
export const FOOT_R = 3.25
const BAR: P2 = [-15.4, 26.1] // the foot bar reaches across the belly

const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]]
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]]
const mul = (a: P2, b: P2): P2 => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const div = (a: P2, b: P2): P2 => {
  const d = b[0] * b[0] + b[1] * b[1]
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]
}
const len = (a: P2) => Math.hypot(a[0], a[1])
const cross = (a: P2, b: P2) => a[0] * b[1] - a[1] * b[0]
export const along = (a: P2, b: P2, s: number): P2 => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]

/** Intersection of two circles, null when the bars cannot reach each other. */
function meet(p: P2, q: P2, r: number, s: number, side: number): P2 | null {
  const v = sub(q, p)
  const d = len(v)
  const t = (r * r - s * s + d * d) / (2 * d)
  const h = r * r - t * t
  if (h < 0) return null
  return add(p, mul([v[0] / d, v[1] / d], [t, side * Math.sqrt(h)]))
}

const SIDE_E = Math.sign(cross(sub(G.C, G.B), sub(G.E, G.B)))
const SIDE_H = Math.sign(cross(sub(G.K, G.A), sub(G.H, G.A)))
const KC = div(sub(G.K, G.C), sub(G.E, G.C))

export interface Leg { C: P2; E: P2; K: P2; H: P2; F: P2 }

export function leg(th: number, m: Mods): Leg | null {
  const r = -G.C[0] * m.crank
  const C: P2 = [r * Math.cos(th), r * Math.sin(th)]
  const E = meet(G.B, C, len(sub(G.E, G.B)), len(sub(G.E, G.C)), SIDE_E)
  if (!E) return null
  const K = add(C, mul(sub(E, C), KC))
  const H = meet(G.A, K, len(sub(G.H, G.A)) * m.upper, len(sub(G.H, G.K)), SIDE_H)
  if (!H) return null
  const foot = along(G.K, G.F, m.foot)
  const F = add(K, mul(sub(H, K), div(sub(foot, G.K), sub(G.H, G.K))))
  return { C, E, K, H, F }
}

/** The four legs in body coordinates: right P, right Q, left P, left Q.
    Q is P mirrored front to back, the left side is the right one turned by 180 degrees. */
export const LEGS = [
  { left: false, q: false },
  { left: false, q: true },
  { left: true, q: false },
  { left: true, q: true },
] as const

export function legAngle(i: number, th: number) {
  const t = LEGS[i].left ? -th : th
  return LEGS[i].q ? Math.PI - t : t
}

type V3 = [number, number, number]
const COM: P2 = [0, YM]

export interface Pose { slopeX: number; slopeY: number; z: number; feet: V3[]; load: number[] }

/** Where the robot rests: the highest plane that stays under all feet and still
    carries the centre of mass. Slow walking, so no inertia. */
export function rest(th: number, m: Mods): Pose | null {
  const feet: V3[] = []
  for (let i = 0; i < 4; i++) {
    const l = leg(legAngle(i, th), m)
    if (!l) return null
    const { left, q } = LEGS[i]
    const x = l.F[0] * (q ? -1 : 1) * (left ? -1 : 1)
    for (const y of BAR) feet.push([x, left ? 2 * YM - y : y, l.F[1] - FOOT_R])
  }
  let best = -Infinity
  let a = 0
  let b = 0
  let c = 0
  for (let i = 0; i < 6; i++)
    for (let j = i + 1; j < 7; j++)
      for (let k = j + 1; k < 8; k++) {
        const [p, q, r] = [feet[i], feet[j], feet[k]]
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2]
        const vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2]
        const det = ux * vy - uy * vx
        if (Math.abs(det) < 1) continue
        const sa = (uz * vy - uy * vz) / det
        const sb = (ux * vz - uz * vx) / det
        const sc = p[2] - sa * p[0] - sb * p[1]
        const h = sa * COM[0] + sb * COM[1] + sc
        if (h <= best) continue
        if (feet.every((f) => sa * f[0] + sb * f[1] + sc <= f[2] + 1e-6)) {
          best = h
          a = sa
          b = sb
          c = sc
        }
      }
  if (best === -Infinity) return null
  const load = feet.map((f) => Math.exp(-(f[2] - a * f[0] - b * f[1] - c) / 0.25))
  return { slopeX: a, slopeY: b, z: c, feet, load }
}

/** Forward travel in mm while the crank turns from th to th + d: standing feet hold the ground. */
export function travel(p: Pose, n: Pose): number {
  let s = 0
  let w = 0
  for (let i = 0; i < 8; i++) {
    const k = Math.min(p.load[i], n.load[i])
    s -= k * (n.feet[i][0] + p.slopeX * n.feet[i][2] - p.feet[i][0] - p.slopeX * p.feet[i][2])
    w += k
  }
  return w > 1e-6 ? s / w : 0
}

/** One full turn, for the readout: step length in mm, or null when it jams. */
export function gait(m: Mods): { step: number; bob: number } | null {
  const N = 180
  let p = rest(0, m)
  let step = 0
  let lo = Infinity
  let hi = -Infinity
  for (let i = 1; i <= N; i++) {
    const n = rest((i / N) * 2 * Math.PI, m)
    if (!p || !n) return null
    step += travel(p, n)
    const z = -(n.z + n.slopeY * YM)
    lo = Math.min(lo, z)
    hi = Math.max(hi, z)
    p = n
  }
  return { step, bob: hi - lo }
}
