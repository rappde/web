import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { G, YM, LEGS, PLAIN, leg, legAngle, rest, travel, type P2, type Pose } from './linkage'
import { clip, drawMaterial, film, printMaterial, xrayMaterial } from './materials'
import { sheet } from './sheet'

/* One canvas over the whole page. Every section with data-stage is a window
   into the same 3D space, seen through the same camera, each with its own look.
   Everything that moves hangs on one number: the angle of the motor. */

type Look = 'walk' | 'xray' | 'draw' | 'print' | 'build' | 'part'
interface Cam { az: number; el: number; dist: number; z: number; ox: number; oy: number }
interface MeshHead { o: number; n: number; i: number; nv: number; ni: number; lo: number[]; hi: number[] }
interface PrintHead { bed: number; rot: Record<string, number>; place: [string, number, number, number][] }

const TAU = Math.PI * 2
const RED = 0xf5220b
const CAMS: Record<Look, { wide: Cam; tall: Cam }> = {
  walk: { wide: { az: 34, el: 13, dist: 235, z: 27, ox: 0.1, oy: 0.03 }, tall: { az: 38, el: 20, dist: 520, z: 30, ox: 0, oy: 0.02 } },
  xray: { wide: { az: -34, el: 16, dist: 205, z: 24, ox: 0.15, oy: 0.04 }, tall: { az: -32, el: 18, dist: 520, z: 28, ox: 0, oy: 0.17 } },
  // the drawing has its own flat views, this only leads the camera there
  draw: { wide: { az: 0, el: 5, dist: 300, z: 26, ox: 0.15, oy: 0.1 }, tall: { az: 0, el: 9, dist: 640, z: 26, ox: 0, oy: 0.25 } },
  print: { wide: { az: 30, el: 38, dist: 450, z: 14, ox: 0.2, oy: 0.03 }, tall: { az: 30, el: 42, dist: 900, z: 12, ox: 0, oy: 0.16 } },
  build: { wide: { az: 35, el: 18, dist: 440, z: 34, ox: -0.19, oy: 0.03 }, tall: { az: 38, el: 20, dist: 860, z: 34, ox: 0, oy: 0.2 } },
  part: { wide: { az: 30, el: 24, dist: 210, z: 22, ox: 0.2, oy: 0 }, tall: { az: 30, el: 24, dist: 360, z: 22, ox: 0, oy: 0.2 } },
}

const M = () => new THREE.Matrix4()
const setM = (m: THREE.Matrix4, a: number, b: number, tx: number, tz: number) =>
  m.set(a, 0, -b, tx, 0, 1, 0, 0, b, 0, a, tz, 0, 0, 0, 1)
/** Moves the bar q0 q1 onto r0 r1 inside the walking plane. */
function planar(q0: P2, q1: P2, r0: P2, r1: P2) {
  const [qx, qz] = [q1[0] - q0[0], q1[1] - q0[1]]
  const [rx, rz] = [r1[0] - r0[0], r1[1] - r0[1]]
  const k = 1 / (Math.hypot(qx, qz) * Math.hypot(rx, rz))
  const c = (qx * rx + qz * rz) * k
  const s = (qx * rz - qz * rx) * k
  return setM(M(), c, s, r0[0] - (c * q0[0] - s * q0[1]), r0[1] - (s * q0[0] + c * q0[1]))
}
const spin = (a: number, z = 0) => setM(M(), Math.cos(a), Math.sin(a), z * Math.sin(a), z - z * Math.cos(a))
const MIR = M().makeScale(-1, 1, 1)
const LEFT = M().set(-1, 0, 0, 0, 0, -1, 0, 2 * YM, 0, 0, 1, 0, 0, 0, 0, 1)
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4))
const mod = (a: number, n: number) => ((a % n) + n) % n

export interface Engine { stop(): void }

export async function startKlann(root: HTMLElement, canvas: HTMLCanvasElement): Promise<Engine> {
  const [head, buf] = await Promise.all([
    fetch('/klann_mini/klann.json').then((r) => r.json()),
    fetch('/klann_mini/klann.bin').then((r) => r.arrayBuffer()),
  ])
  const printHead = head._print as PrintHead
  const geo: Record<string, THREE.BufferGeometry> = {}
  for (const [name, h] of Object.entries(head as Record<string, MeshHead>)) {
    if (name === '_print') continue
    const q = new Uint16Array(buf, h.o, h.nv * 4)
    const nn = new Int8Array(buf, h.n, h.nv * 4)
    const na = new Uint8Array(buf, h.n, h.nv * 4)
    const pos = new Float32Array(h.nv * 3)
    const nor = new Float32Array(h.nv * 3)
    const ao = new Float32Array(h.nv)
    for (let i = 0; i < h.nv; i++) {
      for (let k = 0; k < 3; k++) {
        pos[i * 3 + k] = h.lo[k] + (q[i * 4 + k] / 65535) * (h.hi[k] - h.lo[k])
        nor[i * 3 + k] = nn[i * 4 + k] / 127
      }
      ao[i] = na[i * 4 + 3] / 255
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
    g.setAttribute('ao', new THREE.BufferAttribute(ao, 1))
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(h.i, h.i + h.ni * 2)), 1))
    geo[name] = g
  }

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0, 0)
  renderer.autoClear = false
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(28, 1, 20, 3000)
  camera.up.set(0, 0, 1)

  const pools: THREE.Mesh[] = []
  /* a scene with the same light and the same ground */
  function stage(range: number) {
    const s = new THREE.Scene()
    s.environment = env
    s.environmentIntensity = 0.5
    const sun = new THREE.DirectionalLight(0xffffff, 2.5)
    sun.position.set(-120, -150, 260)
    sun.target.position.set(0, 0, 0)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.radius = 5
    sun.shadow.bias = -0.0006
    sun.shadow.normalBias = 0.35
    Object.assign(sun.shadow.camera, { left: -range, right: range, top: range, bottom: -range, near: 20, far: 700 })
    s.add(sun, sun.target)
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.ShadowMaterial({ opacity: 0.3 }))
    ground.receiveShadow = true
    s.add(ground)
    // dark mode: a pool of light, otherwise the shadow has nothing to fall on
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(range * 4, range * 4).translate(0, 0, -0.2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: 'varying vec2 vP; void main(){ vP=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'varying vec2 vP; void main(){ float d=length(vP); gl_FragColor=vec4(vec3(1.),.2*pow(max(0.,1.-d),1.6)); }',
      }),
    )
    pool.renderOrder = -1
    s.add(pool)
    pools.push(pool)
    return { s, sun, ground, pool }
  }

  /* robot */
  const { s: world, ground, pool } = stage(150)
  const look3 = {
    print: printMaterial(),
    hot: printMaterial({ color: RED, speckle: 0 }),
    xray: xrayMaterial(0xc9d2d8, 0.012, 0.42),
    drive: xrayMaterial(0xff2408, 0.05, 0.75),
    fill: drawMaterial(false),
    hull: drawMaterial(true),
  }
  const steel = printMaterial({ color: 0x8d9299, metal: true, speckle: 0 })
  const brass = printMaterial({ color: 0xc9a14a, metal: true, speckle: 0 })
  const screwMat = printMaterial({ color: 0x5a6068, metal: true, speckle: 0, cross: true })
  const screwHot = printMaterial({ color: RED, speckle: 0, cross: true })

  interface Part { mesh: THREE.Mesh; edges: THREE.LineSegments; drive: boolean; own?: THREE.Material; step: number; from: THREE.Vector3; pose: THREE.Matrix4 }
  const parts: Record<string, Part> = {}
  const creases: Record<string, THREE.EdgesGeometry> = {}
  const ink = new THREE.LineBasicMaterial({ toneMapped: false })
  function part(name: string, g: THREE.BufferGeometry, step: number, from: [number, number, number], drive = false, own?: THREE.Material) {
    const mesh = new THREE.Mesh(g, own ?? look3.print)
    mesh.matrixAutoUpdate = false
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    const edges = new THREE.LineSegments((creases[g.uuid] ??= new THREE.EdgesGeometry(g, 38)), ink)
    edges.frustumCulled = false
    mesh.add(edges)
    world.add(mesh)
    parts[name] = { mesh, edges, drive, own, step, from: new THREE.Vector3(...from), pose: M() }
  }
  const withAo = (g: THREE.BufferGeometry) => g.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1))

  part('block', geo.block, 1, [0, 0, 90])
  part('wandR', geo.wand, 2, [0, -70, 0])
  part('wandL', geo.wand, 2, [0, 70, 0])
  part('rad', geo.rad, 2, [0, 0, -20], true)
  part('kurbelL', geo.kurbelL, 2, [0, 130, 0], true)
  part('kurbelR', geo.kurbelR, 2, [0, -110, 0], true)
  const can = new THREE.Shape()
  can.moveTo(-3.3, -5).lineTo(3.3, -5).absarc(0, 0, 6, -0.985, 0.985, false).lineTo(-3.3, 5).absarc(0, 0, 6, Math.PI - 0.985, Math.PI + 0.985, false)
  const canG = new THREE.ExtrudeGeometry(can, { depth: 15.4, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 2, curveSegments: 20 })
  canG.rotateX(-Math.PI / 2).translate(0, 20.6, 18)
  part('motor', withAo(canG), 3, [0, 0, 100], true, steel)
  part('gearbox', withAo(new THREE.BoxGeometry(12, 9, 10).translate(0, 15.4, 18)), 3, [0, 0, 100], true, brass)
  part('welle', withAo(new THREE.CylinderGeometry(1.5, 1.5, 10, 20).translate(0, 5.8, 18)), 3, [0, 0, 100], true, steel)
  part('ritzel', geo.ritzel, 3, [0, 0, 100], true)
  part('deckel', geo.deckel, 3, [0, 0, 140])
  LEGS.forEach(({ left, q }, i) => {
    const out = left ? 1 : -1
    part(`su${i}`, geo.su, 4, [0, out * 40, -30])
    part(`ko${i}`, q ? geo.koQ : geo.koP, 4, [0, out * 55, 0])
    part(`so${i}`, geo.so, 4, [0, out * 40, 50])
    part(`fu${i}`, geo.fu, 4, [(q ? 1 : -1) * (left ? -1 : 1) * 60, out * 75, 0])
  })
  const S = LEGS.map(({ left, q }) => {
    const m = M()
    if (left) m.multiply(LEFT)
    if (q) m.multiply(MIR)
    return m
  })

  /* 29 screws and 26 nuts, placed on the robot. `y` is the head side. */
  interface Fix { host: string; at: M4; step: number; from: THREE.Vector3; loose?: boolean }
  type M4 = THREE.Matrix4
  const screws: Fix[] = []
  const nuts: Fix[] = []
  const place = (x: number, y: number, z: number, flip = false) => M().makeRotationX(flip ? Math.PI : 0).setPosition(x, y, z)
  const sideY = (left: boolean, m: M4) => (left ? LEFT.clone().multiply(m) : m)
  for (const left of [false, true]) {
    const out = left ? 1 : -1
    const v = (n: number) => new THREE.Vector3(0, out * n, 0)
    for (const q of [-1, 1]) {
      screws.push({ host: 'body', at: sideY(left, place(q * -G.A[0], -12.6, G.A[1])), step: 5, from: v(190) })
      screws.push({ host: 'body', at: sideY(left, place(q * -G.B[0], -8.35, G.B[1])), step: 5, from: v(190) })
      screws.push({ host: 'body', at: sideY(left, place(q * 12.5, -2.55, 22)), step: 2, from: v(120) })
      nuts.push({ host: 'body', at: sideY(left, place(q * -G.A[0], -5.6, G.A[1])), step: 1, from: v(40) })
      nuts.push({ host: 'body', at: sideY(left, place(q * -G.B[0], -2.4, G.B[1])), step: 1, from: v(40) })
      nuts.push({ host: 'body', at: sideY(left, place(q * 12.5, 3.2, 22)), step: 1, from: new THREE.Vector3(0, 0, 60) })
    }
    const crank = left ? 'kurbelL' : 'kurbelR'
    screws.push({ host: crank, at: sideY(left, place(-7, -13.8, 0)), step: 5, from: v(200) })
    nuts.push({ host: crank, at: sideY(left, place(-7, -5.2, 0)), step: 1, from: v(60) })
  }
  screws.push({ host: 'kurbelR', at: place(0, -8.9, 0), step: 2, from: new THREE.Vector3(0, -170, 0) })
  for (const q of [-1, 1]) screws.push({ host: 'body', at: M().makeRotationX(-Math.PI / 2).setPosition(q * 11.3, 23.7, 27.5), step: 3, from: new THREE.Vector3(0, 0, 190) })
  LEGS.forEach(({ left }, i) => {
    const v = (n: number) => new THREE.Vector3(0, (left ? 1 : -1) * n, 0)
    screws.push({ host: `su${i}`, at: place(G.E[0], -5.8, G.E[1], true), step: 4, from: v(20) })
    screws.push({ host: `so${i}`, at: place(G.H[0], -9.6, G.H[1], true), step: 4, from: v(20) })
    screws.push({ host: `ko${i}*`, at: place(G.K[0], -9.6, G.K[1], true), step: 4, from: v(20) })
    nuts.push({ host: `ko${i}*`, at: place(G.E[0], -15.5, G.E[1]), step: 4, from: v(110) })
    nuts.push({ host: `fu${i}`, at: place(G.K[0], -19.3, G.K[1]), step: 4, from: v(120) })
    nuts.push({ host: `fu${i}`, at: place(G.H[0], -19.3, G.H[1]), step: 4, from: v(120) })
  })
  const inst = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => {
    const x = new THREE.InstancedMesh(g, m, n)
    x.castShadow = x.receiveShadow = true
    x.frustumCulled = false
    x.matrixAutoUpdate = false
    world.add(x)
    return x
  }
  const screwI = inst(geo.screw, screwMat, screws.length)
  const nutI = inst(geo.nut, steel, nuts.length)
  const screwHotI = inst(geo.screw, screwHot, screws.length)
  const nutHotI = inst(geo.nut, look3.hot, nuts.length)
  const driveX = xrayMaterial(0xff2408, 0.02, 0.3)

  /* centimetre marks on the ground, so you can count the steps */
  const ticks = new THREE.Group()
  {
    const p: number[] = []
    for (let i = -40; i <= 40; i++) p.push(i * 10, -42, 0.1, i * 10, i % 5 ? -47 : -54, 0.1)
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
    ticks.add(new THREE.LineSegments(g, new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { uFilm: film },
      vertexShader: 'varying float vX; void main(){ vec4 w=modelMatrix*vec4(position,1.); vX=w.x; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: 'uniform float uFilm; varying float vX; void main(){ float a=.6*smoothstep(115.,70.,abs(vX)); gl_FragColor=vec4(vec3(1.-uFilm),a); }',
    })))
    world.add(ticks)
  }

  /* technical drawing: three flat views of the walking robot */
  const drawing = sheet(renderer, geo)

  /* print bed */
  const plate = stage(170)
  const bedSize = printHead.bed
  {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(bedSize, bedSize, 3).translate(0, 0, -1.6), new THREE.MeshStandardMaterial({ color: 0x2c2c2e, roughness: 0.75 }))
    bed.receiveShadow = true
    const p: number[] = []
    for (let i = -bedSize / 2; i <= bedSize / 2; i += 10) p.push(i, -bedSize / 2, 0.05, i, bedSize / 2, 0.05, -bedSize / 2, i, 0.05, bedSize / 2, i, 0.05)
    const lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: 0x6a6a6d }))
    plate.s.remove(plate.ground, plate.pool)
    plate.s.add(bed, lines)
  }
  const layerMat = printMaterial({ layers: true })
  const onBed: { x: number; y: number; top: number }[] = []
  const rx = (n: string) => M().makeRotationX(THREE.MathUtils.degToRad(printHead.rot[n]))
  const GEO_OF: Record<string, string> = {}
  let mirrored = 0
  for (const [n, x, y, turn] of printHead.place) {
    const g = geo[GEO_OF[n] ?? n]
    const m = M().makeRotationZ(turn ? Math.PI / 2 : 0).multiply(rx(n))
    if (n === 'fu' && mirrored++ > 1) m.multiply(MIR)
    const b = g.boundingBox ?? (g.computeBoundingBox(), g.boundingBox!)
    const w = b.clone().applyMatrix4(m)
    m.premultiply(M().makeTranslation(x - (w.min.x + w.max.x) / 2, y - (w.min.y + w.max.y) / 2, -w.min.z))
    const mesh = new THREE.Mesh(g, layerMat)
    mesh.matrixAutoUpdate = false
    mesh.matrix.copy(m)
    mesh.receiveShadow = true
    plate.s.add(mesh)
    onBed.push({ x, y, top: w.max.z - w.min.z })
  }
  const topZ = Math.max(...onBed.map((o) => o.top))
  const nozzle = new THREE.Group()
  nozzle.add(
    new THREE.Mesh(new THREE.CylinderGeometry(3, 0.5, 5, 24).rotateX(Math.PI / 2).translate(0, 0, 2.7), brass.clone()),
    new THREE.Mesh(new THREE.BoxGeometry(16, 12, 9).translate(0, 0, 9.7), new THREE.MeshStandardMaterial({ color: 0x9a9da2, metalness: 0.9, roughness: 0.4 })),
    new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 22, 28).rotateX(Math.PI / 2).translate(0, 0, 26), new THREE.MeshStandardMaterial({ color: 0xb8babd, metalness: 0.9, roughness: 0.3 })),
  )
  nozzle.children.forEach((c) => withAo((c as THREE.Mesh).geometry))
  plate.s.add(nozzle)

  /* one part to look at, picked in the download list */
  const show = stage(70)
  const showMesh = new THREE.Mesh(geo.fu, look3.print)
  showMesh.matrixAutoUpdate = false
  showMesh.castShadow = showMesh.receiveShadow = true
  show.s.add(showMesh)
  const partLinks = [...root.querySelectorAll<HTMLElement>('[data-part]')]
  let picked = 0

  /* ---------- state ---------- */
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
  let rpm = reduce ? 0 : 60
  let speed = 0 // follows rpm with the inertia of a small motor
  let th = 2.2 // crank angle
  let dist = 0
  let printP = 9
  let buildP = 0.2
  let partP = 0
  let pose: Pose = rest(th, PLAIN)!
  let slope = { x: pose.slopeX, y: pose.slopeY, z: pose.z }
  const orbit = { az: 0, el: 0 }
  let calm = 0

  const sections = [...root.querySelectorAll<HTMLElement>('[data-stage]')].map((el) => ({ el, look: el.dataset.stage as Look }))
  const live: Record<string, HTMLElement[]> = {}
  root.querySelectorAll<HTMLElement>('[data-live]').forEach((el) => (live[el.dataset.live!] ??= []).push(el))
  const say = (k: string, v: string) => live[k]?.forEach((el) => el.textContent !== v && (el.textContent = v))
  const lang = root.lang === 'de' ? 'de' : 'en'
  const num = (v: number, d = 0) => v.toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d })

  /* the ground plane of the body, tilted so that the feet stand */
  function bodyMatrix(p: { x: number; y: number; z: number }) {
    const n = new THREE.Vector3(-p.x, -p.y, 1).normalize()
    const q = new THREE.Quaternion().setFromUnitVectors(n, new THREE.Vector3(0, 0, 1))
    const m = M().makeRotationFromQuaternion(q)
    const o = new THREE.Vector3(0, 0, p.z).applyMatrix4(m)
    return m.premultiply(M().makeTranslation(0, -YM, -o.z))
  }

  function links(angle: number, body: M4) {
    const a = angle - Math.PI
    const set = (n: string, m: M4) => parts[n].pose.multiplyMatrices(body, m)
    const I = M()
    for (const n of ['block', 'wandR', 'motor', 'gearbox', 'deckel']) set(n, I)
    set('wandL', LEFT)
    for (const n of ['kurbelR', 'kurbelL', 'rad']) set(n, spin(a))
    for (const n of ['ritzel', 'welle']) set(n, spin(-2 * a, 18))
    for (let i = 0; i < 4; i++) {
      const l = leg(legAngle(i, angle), PLAIN)
      if (!l) return false
      const s = S[i]
      const m = (g0: P2, g1: P2, r0: P2, r1: P2) => s.clone().multiply(planar(g0, g1, r0, r1))
      set(`su${i}`, m(G.B, G.E, G.B, l.E))
      set(`so${i}`, m(G.A, G.H, G.A, l.H))
      set(`fu${i}`, m(G.K, G.H, l.K, l.H))
      const ko = m(G.C, G.E, l.C, l.E)
      parts[`ko${i}`].mesh.userData.plain = M().multiplyMatrices(body, ko)
      set(`ko${i}`, LEGS[i].q ? ko.multiply(MIR) : ko)
    }
    return true
  }

  /* turn the crank */
  function crankBy(d: number) {
    const n = Math.max(1, Math.ceil(Math.abs(d) / 0.05))
    let moved = 0
    for (let i = 0; i < n; i++) {
      const p = rest(th + d / n, PLAIN)
      if (!p) break
      moved += travel(pose, p)
      pose = p
      th += d / n
    }
    dist += moved
    return moved
  }

  /* where a screw sits right now. "*" ignores the mirrored coupler */
  const hostM = (f: Fix, body: M4) => {
    const key = f.host.replace('*', '')
    const base = key === 'body' ? body : f.host.endsWith('*') ? (parts[key].mesh.userData.plain as M4) : parts[key].mesh.userData.free as M4
    // screws and nuts are symmetric: undo a mirrored host, or they render inside out
    const own = base.determinant() < 0 ? f.at.clone().multiply(MIR) : f.at
    return base.clone().multiply(own)
  }

  const ZERO = M().makeScale(0, 0, 0)
  function dress(look: Look, body: M4) {
    const building = look === 'build'
    const step = Math.min(buildP, 6)
    const at = (s: number, delay = 0) => (building ? ease((step - (s - 1) - delay) * 1.5) : 1)
    const legsIn = building ? ease((step - 4) * 1.3) : 1
    const off = (from: THREE.Vector3, s: number, legPart: boolean, left: boolean) => {
      const v = from.clone().multiplyScalar(1 - at(s))
      if (legPart) v.y += (1 - legsIn) * (left ? 42 : -42)
      return M().makeTranslation(v.x, v.y, v.z)
    }
    for (const [name, p] of Object.entries(parts)) {
      const legI = /^(su|so|ko|fu)(\d)$/.exec(name)
      const left = legI ? LEGS[+legI[2]].left : false
      p.mesh.userData.free = p.pose
      p.mesh.visible = !building || step > p.step - 1
      p.mesh.matrix.copy(p.pose)
      if (building) p.mesh.matrix.premultiply(off(p.from, p.step, !!legI, left))
      p.mesh.matrixWorldNeedsUpdate = true
      const hot = building && buildP < 6 && (Math.ceil(step) === p.step || (Math.ceil(step) === 5 && !!legI))
      p.edges.visible = look === 'draw'
      p.mesh.material = look === 'xray' ? (p.drive ? look3.drive : look3.xray) : look === 'draw' ? look3.fill : hot && !p.own ? look3.hot : (p.own ?? look3.print)
      p.mesh.castShadow = look === 'walk' || building
    }
    const fill = (list: Fix[], plain: THREE.InstancedMesh, hotI: THREE.InstancedMesh) => {
      list.forEach((f, i) => {
        const legI = /^(su|so|ko|fu)(\d)/.exec(f.host)
        const m = hostM(f, body)
        if (building) m.premultiply(off(f.from, f.step, !!legI, legI ? LEGS[+legI[2]].left : false))
        const there = !building || step > f.step - 1
        const hot = building && buildP < 6 && Math.ceil(step) === f.step
        plain.setMatrixAt(i, there && !hot ? m : ZERO)
        hotI.setMatrixAt(i, there && hot ? m : ZERO)
      })
      plain.instanceMatrix.needsUpdate = hotI.instanceMatrix.needsUpdate = true
      hotI.visible = building
      plain.castShadow = look === 'walk' || building
    }
    fill(screws, screwI, screwHotI)
    fill(nuts, nutI, nutHotI)
    screwI.material = look === 'xray' ? driveX : look === 'draw' ? look3.fill : screwMat
    nutI.material = look === 'xray' ? driveX : look === 'draw' ? look3.fill : steel
    const dark = look === 'xray' || look === 'draw'
    ground.visible = !dark
    pool.visible = !dark && !film.value
    ticks.visible = look === 'xray'
    ticks.position.x = -mod(dist, 50)
  }

  /* ---------- controls ---------- */
  const ac = new AbortController()
  const on = <K extends keyof WindowEventMap>(t: EventTarget, k: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) =>
    t.addEventListener(k, f as EventListener, { signal: ac.signal, ...o })

  const throttle = root.querySelector<HTMLInputElement>('[data-throttle]')
  const setRpm = (v: number) => {
    rpm = Math.abs(v) < 8 ? 0 : v
    if (throttle) {
      throttle.value = String(rpm)
      throttle.style.setProperty('--at', `${((rpm + 300) / 600) * 100}%`)
    }
    say('rpm', num(rpm))
    root.querySelectorAll<HTMLElement>('[data-stopgo]').forEach((b) => (b.dataset.on = rpm ? '1' : ''))
  }
  if (throttle) on(throttle, 'input', () => setRpm(+throttle.value))
  let lastRpm = 60
  root.querySelectorAll<HTMLElement>('[data-stopgo]').forEach((b) =>
    on(b, 'click', () => {
      if (rpm) lastRpm = rpm
      setRpm(rpm ? 0 : lastRpm)
    }),
  )
  setRpm(rpm)

  const stepEls = [...root.querySelectorAll<HTMLElement>('[data-step]')]
  stepEls.forEach((b, i) => on(b, 'click', () => (buildP = i + 0.02)))

  partLinks.forEach((a, i) => {
    const f = () => (picked = i)
    on(a, 'pointerenter', f)
    on(a, 'focusin', f)
  })

  let drag: { x: number; y: number; id: number } | null = null
  on(root, 'pointerdown', (e) => {
    const t = e.target as Element
    if (e.button || !t.closest('[data-stage]') || t.closest('a,button,input,label,ol,ul,dl,video')) return
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
  })
  on(window, 'pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    orbit.az -= (e.clientX - drag.x) * 0.35
    if (e.pointerType === 'mouse') orbit.el = Math.max(-30, Math.min(60, orbit.el + (e.clientY - drag.y) * 0.25))
    drag.x = e.clientX
    drag.y = e.clientY
    root.classList.add('grabbing')
    calm = 0
  })
  const release = () => {
    drag = null
    root.classList.remove('grabbing')
  }
  on(window, 'pointerup', release)
  on(window, 'pointercancel', release)

  /* light or dark, like the rest of the site */
  const darkMode = matchMedia('(prefers-color-scheme:dark)')
  const theme = () => {
    film.value = darkMode.matches ? 0 : 1
    pools.forEach((p) => (p.visible = darkMode.matches))
    ink.color.set(darkMode.matches ? 0xffffff : 0)
    drawing.theme()
  }
  darkMode.addEventListener('change', theme, { signal: ac.signal })
  theme()

  /* scrolling turns the axle too: down is forward, up is backward */
  let lastY = scrollY
  let scrolled = 0
  on(window, 'scroll', () => {
    if (!reduce) scrolled += Math.max(-1, Math.min(1, (scrollY - lastY) / innerHeight)) * TAU * 0.9
    lastY = scrollY
  }, { passive: true })

  /* real motor recording, pitch follows the speed */
  let audio: { ctx: AudioContext; src: AudioBufferSourceNode; gain: GainNode } | null = null
  const soundBtn = root.querySelector<HTMLElement>('[data-sound]')
  let sound = false
  if (soundBtn)
    on(soundBtn, 'click', async () => {
      sound = !sound
      soundBtn.setAttribute('aria-pressed', String(sound))
      if (sound && !audio) {
        const ctx = new AudioContext()
        const data = await fetch('/klann_mini/motor.mp3').then((r) => r.arrayBuffer())
        const src = ctx.createBufferSource()
        src.buffer = await ctx.decodeAudioData(data)
        src.loop = true
        src.loopStart = 0.2
        src.loopEnd = src.buffer.duration - 0.2
        const gain = ctx.createGain()
        gain.gain.value = 0
        src.connect(gain).connect(ctx.destination)
        src.start()
        audio = { ctx, src, gain }
      }
    })

  /* ---------- frame ---------- */
  let W = 0
  let H = 0
  let sharp = matchMedia('(max-width:799px)').matches ? 1.75 : 2
  let slow = 0
  const size = () => {
    W = document.documentElement.clientWidth
    H = canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, sharp))
    renderer.setSize(W, H, false)
  }
  const ro = new ResizeObserver(size)
  ro.observe(root)
  on(window, 'resize', size)
  size()

  const camNow: Cam = { ...CAMS[sections[0].look].wide }
  function lens(rects: DOMRect[]) {
    const tall = W / H < 0.9
    const mid = H / 2
    // position of the screen centre in the list of sections, with a rest on each
    let at = 0
    for (let i = 0; i < rects.length; i++) if (rects[i].top <= mid) at = i
    const r = rects[at]
    const nxt = rects[at + 1]
    let t = 0
    if (nxt && nxt.top - r.bottom < 4) {
      const into = (mid - r.top) / r.height
      t = Math.max(0, (into - 0.72) / 0.28) * 0.5
    }
    let from = at
    let to = Math.min(at + 1, rects.length - 1)
    const prev = rects[at - 1]
    if (prev && r.top - prev.bottom < 4) {
      const into = (mid - r.top) / r.height
      if (into < 0.28) {
        from = at - 1
        to = at
        t = 0.5 + (into / 0.28) * 0.5
      }
    }
    const k = t * t * (3 - 2 * t)
    const a = CAMS[sections[from].look][tall ? 'tall' : 'wide']
    const b = CAMS[sections[to].look][tall ? 'tall' : 'wide']
    for (const key of Object.keys(camNow) as (keyof Cam)[]) camNow[key] = a[key] + (b[key] - a[key]) * k
    // narrow windows step back so the robot always fits
    const fit = tall ? Math.max(1, 0.46 / (W / H)) : Math.max(1, 1.45 / (W / H))
    const az = THREE.MathUtils.degToRad(camNow.az + orbit.az)
    const el = THREE.MathUtils.degToRad(Math.max(2, Math.min(85, camNow.el + orbit.el)))
    const d = camNow.dist * fit
    camera.position.set(Math.sin(az) * Math.cos(el) * d, -Math.cos(az) * Math.cos(el) * d, camNow.z + Math.sin(el) * d)
    camera.lookAt(0, 0, camNow.z)
    camera.aspect = W / H
    camera.setViewOffset(W, H, -camNow.ox * W, camNow.oy * H, W, H)
    camera.updateMatrixWorld()
  }

  let raf = 0
  let last = performance.now()
  let said = 0
  const dbg = window as unknown as { __klann?: unknown }
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    // weak graphics chip: fewer pixels, then no shadows, always smooth
    slow = dt > 0.028 && !document.hidden ? slow + 1 : Math.max(0, slow - 2)
    if (slow > 45 && sharp > 0.8) {
      slow = 0
      sharp = Math.min(sharp, devicePixelRatio) * 0.75
      if (sharp < 1) renderer.shadowMap.enabled = false
      size()
    }
    const rects = sections.map((s) => s.el.getBoundingClientRect())
    const seen = rects.map((r) => r.bottom > 0 && r.top < H)
    speed += (rpm - speed) * Math.min(1, dt * 6)
    if (Math.abs(rpm - speed) < 2) speed = rpm
    if (audio) {
      const want = sound && !document.hidden ? Math.min(0.5, Math.abs(speed) / 160) : 0
      audio.gain.gain.setTargetAtTime(want, audio.ctx.currentTime, 0.06)
      audio.src.playbackRate.setTargetAtTime(0.35 + Math.abs(speed) / 110, audio.ctx.currentTime, 0.06)
    }
    if (!seen.some(Boolean)) {
      scrolled = 0
      if (canvas.dataset.empty !== '1') {
        renderer.setScissorTest(false)
        renderer.clear()
        canvas.dataset.empty = '1'
      }
      return
    }
    canvas.dataset.empty = ''

    // the one input: motor angle, geared 2:1 down to the crank
    const s = scrolled * Math.min(1, dt * 12)
    scrolled -= s
    const turn = (speed / 2 / 60) * TAU * dt + s
    const shown = (l: Look) => sections.some((x, i) => x.look === l && seen[i])
    if (turn) crankBy(turn)
    const motor = (turn / TAU) * 2
    if (shown('print')) printP += motor * 1.5
    if (shown('build')) buildP = mod(buildP + motor * 0.16, 8.5)
    if (shown('part')) partP += turn
    if (!drag && (calm += dt) > 2.5) {
      orbit.az -= Math.sign(orbit.az) * Math.min(Math.abs(orbit.az), Math.abs(orbit.az) * dt * 1.2 + 0.01)
      orbit.el *= 1 - Math.min(1, dt * 1.2)
    }
    orbit.az = mod(orbit.az + 180, 360) - 180

    const k = Math.min(1, dt * 25)
    slope = { x: slope.x + (pose.slopeX - slope.x) * k, y: slope.y + (pose.slopeY - slope.y) * k, z: slope.z + (pose.z - slope.z) * k }
    const body = bodyMatrix(slope)

    lens(rects)
    renderer.setScissorTest(false)
    renderer.clear()
    renderer.setScissorTest(true)
    sections.forEach(({ look }, i) => {
      if (!seen[i]) return
      const top = Math.max(0, rects[i].top)
      const bottom = Math.min(H, rects[i].bottom)
      renderer.setScissor(0, H - bottom, W, bottom - top)
      if (look === 'print') {
        const span = topZ + 14
        const h = Math.min(topZ + 0.3, mod(printP, span) + 0.2)
        clip.value = h
        const open = onBed.filter((o) => o.top > h)
        const c = open.length ? open[Math.floor(mod(printP * 3, open.length))] : { x: 80, y: 80 }
        const w = printP * 60
        nozzle.position.lerp(new THREE.Vector3(c.x + Math.sin(w) * 6, c.y + Math.cos(w * 0.31) * 6, h + (open.length ? 0.2 : 18)), 0.35)
        say('layer', num(Math.min(Math.round(topZ / 0.2), Math.ceil(h / 0.2))))
        renderer.render(plate.s, camera)
      } else if (look === 'part') {
        const name = partLinks[picked]?.dataset.part ?? 'fu'
        const g = geo[name.replace('!', '')]
        const m = M().makeRotationZ(partP * 0.45).multiply(rx(name.replace('!', '')))
        if (name.endsWith('!')) m.multiply(MIR)
        if (!g.boundingBox) g.computeBoundingBox()
        const mid = g.boundingBox!.getCenter(new THREE.Vector3())
        m.multiply(M().makeTranslation(-mid.x, -mid.y, -mid.z))
        const low = g.boundingBox!.clone().applyMatrix4(rx(name.replace('!', '')).multiply(M().makeTranslation(-mid.x, -mid.y, -mid.z))).min.z
        m.premultiply(M().makeTranslation(0, 0, -low))
        showMesh.geometry = g
        showMesh.matrix.copy(m)
        showMesh.matrixWorldNeedsUpdate = true
        renderer.render(show.s, camera)
      } else {
        const angle = look === 'build' ? Math.PI + Math.max(0, buildP - 5) * TAU * 1.5 : th
        let bodyNow = body
        if (look === 'build') {
          const r = rest(angle, PLAIN)
          if (r) bodyNow = bodyMatrix({ x: r.slopeX, y: r.slopeY, z: r.z })
        }
        links(angle, bodyNow)
        dress(look, bodyNow)
        if (look === 'draw') {
          const text = sections[i].el.querySelector('.kmText')!.getBoundingClientRect()
          drawing.render(world, parts, look3.hull, W, H, W / H < 0.9 ? null : text.right)
        } else renderer.render(world, camera)
      }
    })

    if (now - said > 120) {
      said = now
      say('crank', num(Math.abs(Math.round(speed)) / 2))
      say('pace', num((Math.abs(speed) / 2 / 60) * 4.65, 1)) // 46.5 mm per turn
      const cur = Math.min(5, Math.floor(buildP))
      stepEls.forEach((el, i) => (i === cur ? el.setAttribute('aria-current', 'step') : el.removeAttribute('aria-current')))
      partLinks.forEach((el, i) => el.classList.toggle('on', i === picked))
    }
  }
  if (location.hostname === 'localhost') dbg.__klann = { set: (o: { build?: number; print?: number }) => { buildP = o.build ?? buildP; printP = o.print ?? printP }, renderer, get dist() { return dist }, get th() { return th } }
  raf = requestAnimationFrame(frame)
  root.dataset.ready = '1'

  return {
    stop() {
      cancelAnimationFrame(raf)
      ac.abort()
      ro.disconnect()
      audio?.ctx.close()
      renderer.dispose()
      Object.values(geo).forEach((g) => g.dispose())
    },
  }
}
