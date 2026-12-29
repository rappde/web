import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { G, YM, LEGS, PLAIN, leg, legAngle, rest, type P2 } from '../../src/components/klann/linkage'
import { clip, drawMaterial, film, printMaterial, xrayMaterial } from './materials'
import { sheet } from './sheet'

/* Renders the robot of /n20_mini to still frames. Runs only here, never on the
   website: phones get finished pictures. See README.md. */

type Look = 'walk' | 'xray' | 'draw' | 'print' | 'build'
interface Cam { az: number; el: number; dist: number; z: number }
interface MeshHead { o: number; n: number; i: number; nv: number; ni: number; lo: number[]; hi: number[] }
interface PrintHead { bed: number; rot: Record<string, number>; place: [string, number, number, number][] }

const TAU = Math.PI * 2
const RED = 0xf5220b
const CAMS: Record<Look, Cam> = {
  walk: { az: 34, el: 13, dist: 250, z: 25 },
  xray: { az: 34, el: 13, dist: 250, z: 25 },
  draw: { az: 0, el: 5, dist: 300, z: 26 },
  print: { az: 30, el: 38, dist: 625, z: 4 },
  build: { az: 35, el: 18, dist: 430, z: 30 },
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

export interface Shot { look: Look; dark: boolean; turn?: number; build?: number; print?: number; dist?: number; w: number; h: number; ratio: number }

export async function studio(canvas: HTMLCanvasElement) {
  const [head, buf] = await Promise.all([
    fetch('/klann.json').then((r) => r.json()),
    fetch('/klann.bin').then((r) => r.arrayBuffer()),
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
      new THREE.PlaneGeometry(range * 1.7, range * 1.7).translate(0, 0, -0.2),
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

  let th = 0
  let printP = 0
  let buildP = 0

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
  }

  /** One picture. `turn`: 0 to 1 is one full turn of the crank, the loop closes. */
  return function shoot({ look, dark, turn = 0, build = 0, print = 0, dist, w, h, ratio }: Shot) {
    film.value = dark ? 0 : 1
    pools.forEach((p) => (p.visible = dark))
    ink.color.set(dark ? 0xffffff : 0)
    drawing.theme()
    renderer.setClearColor(dark ? 0x000000 : 0xececeb, 1)
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    renderer.clear()
    th = turn * TAU
    buildP = build
    printP = print * (topZ + 14)

    const cam = { ...CAMS[look] }
    if (dist) cam.dist = dist
    const az = THREE.MathUtils.degToRad(cam.az)
    const el = THREE.MathUtils.degToRad(cam.el)
    camera.position.set(Math.sin(az) * Math.cos(el) * cam.dist, -Math.cos(az) * Math.cos(el) * cam.dist, cam.z + Math.sin(el) * cam.dist)
    camera.lookAt(0, 0, cam.z)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    if (look === 'print') {
      const at = Math.min(topZ + 0.3, printP + 0.2)
      clip.value = at
      const open = onBed.filter((o) => o.top > at)
      const c = open.length ? open[Math.floor(mod(printP * 3, open.length))] : { x: 80, y: 80 }
      nozzle.position.set(c.x, c.y, at + (open.length ? 0.2 : 18))
      nozzle.visible = open.length > 0
      renderer.render(plate.s, camera)
    } else {
      const angle = look === 'build' ? Math.PI : th
      const r = rest(angle, PLAIN)!
      const body = bodyMatrix({ x: r.slopeX, y: r.slopeY, z: r.z })
      links(angle, body)
      dress(look, body)
      // twice: screws are instanced and three.js uploads their places one render late
      for (let k = 0; k < 2; k++) {
        renderer.clear()
        if (look === 'draw') drawing.render(world, parts, look3.hull, w, h)
        else renderer.render(world, camera)
      }
    }
    return new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), 'image/png'))
  }
}
