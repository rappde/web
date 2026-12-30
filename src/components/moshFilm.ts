/* The start page is one film that fills the window. A click or tap brings the
   next work, and it behaves like a broken video stream: blocks of the new
   picture break through from the spot that was touched, the rest of the old one
   gets pushed away in blocks. Moving the pointer smears the picture a little,
   it heals by itself. Pictures of the same work change with a plain cut.
   Nothing moves unless the visitor does (videos aside).
   Returns null without WebGL, the page is then a normal document. */

export interface Shot {
  src: string
  alt: string
  /** `src` is the poster of this video */
  video?: string
}

export interface Scene {
  id: string
  title: string
  year?: string
  /** the first picture already has the title in it, at the bottom */
  lettered?: boolean
  /** the first shot carries the title */
  shots: Shot[]
}

const BLOCK = 16 // macroblock in CSS px, like in MPEG
const REACH = 0.15 // radius of the pointer, share of the shorter side
const PUSH = 40 // max. shift per frame in CSS px
const CROP = 1.35 // how much a picture may be enlarged beyond "contain"
const CUT_MS = 550
const HEAL_MS = 900 // a smear is gone after this

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

const STEP = `precision highp float;
uniform sampler2D S,A,B,TA,TB;
uniform vec2 R;            // canvas in px
uniform vec4 fitA,fitB;    // picture box: x, y, w, h
uniform vec3 boxA,boxB;    // title: top, height, on/off
uniform float block,q,band,heal,seed,rnd,force,grain;
uniform vec2 origin;       // where the next picture breaks through
uniform vec4 ptr;          // x, y, dx, dy
uniform float reach;
float hash(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// outside of the picture its edge pixels run on to the edge of the window
vec3 pic(sampler2D t,vec4 f,vec2 p){
  vec2 c=clamp(p,f.xy+1.,f.xy+f.zw-1.);
  if(c.x!=p.x)c.y=(floor(c.y/grain)+.5)*grain;
  if(c.y!=p.y)c.x=(floor(c.x/grain)+.5)*grain;
  return texture2D(t,clamp((c-f.xy)/f.zw,.002,.998)).rgb;}
vec3 title(sampler2D t,vec3 b,vec2 p,vec3 c){
  float y=(p.y-b.x)/b.y;
  if(b.z<.5||y<0.||y>1.)return c;
  vec4 k=texture2D(t,vec2(p.x/R.x,y));
  return mix(c,k.rgb,step(.5,k.a));}
vec4 old(vec2 p){p=clamp(p,vec2(.5),R-.5);return texture2D(S,vec2(p.x,R.y-p.y)/R);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  vec2 b=floor(p/block),mid=(b+.5)*block,patch_=floor(b/3.);
  vec2 away=mid-origin;
  float thr=clamp(length(away)/length(R)*.62+noise(b/5.+seed)*.3+hash(b+seed)*.12-.04,0.,1.);
  float side=q-thr;
  vec3 a=title(TA,boxA,p,pic(A,fitA,p)),n=title(TB,boxB,p,pic(B,fitB,p));
  vec3 src=side>0.?n:a;
  float hurt=old(mid).a-heal;
  vec2 mv=vec2(0.);
  if(abs(side)<band&&heal<1.){
    hurt=max(hurt,.3);
    vec2 way=normalize(away+.01)+(vec2(hash(patch_+seed),hash(patch_+7.))-.5)*1.4;
    mv+=force*way*(.3+hash(patch_+3.));
  }
  float speed=length(ptr.zw);
  float fall=speed>0.?max(0.,1.-distance(mid,ptr.xy)/reach):0.;
  if(fall>0.){hurt=1.;mv+=ptr.zw*fall;}
  if(hurt<=0.){gl_FragColor=vec4(src,0.);return;}
  vec3 c=old(p-floor(mv+.5)).rgb;
  float luck=hash(b+rnd);
  if(luck<.05*step(abs(side),band))c=src;
  if(luck>1.-fall*min(1.,speed/block)*.02)c=n;
  gl_FragColor=vec4(c,hurt);
}`

const SHOW = `precision mediump float;uniform sampler2D S;uniform vec2 R;
void main(){gl_FragColor=vec4(texture2D(S,gl_FragCoord.xy/R).rgb,1.);}`

interface Pic {
  tex: WebGLTexture
  w: number
  h: number
  ready: boolean
  video?: HTMLVideoElement
}
interface Frame extends Shot {
  scene: number
  titled: boolean
}

export interface Film {
  /** show picture `i`; `at` is where it breaks through, in CSS px */
  go: (i: number, at?: { x: number; y: number }) => void
  stop: () => void
}

export function startFilm(
  root: HTMLElement,
  cv: HTMLCanvasElement,
  probe: HTMLElement,
  scenes: Scene[],
  start: number,
): Film | null {
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false })
  if (!gl) return null

  const program = (frag: string) => {
    const p = gl.createProgram()!
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, code)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.bindAttribLocation(p, 0, 'a')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null
    const cache = new Map<string, WebGLUniformLocation | null>()
    const at = (n: string) => {
      if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n))
      return cache.get(n)!
    }
    return { p, at }
  }
  const step = program(STEP)
  const show = program(SHOW)
  if (!step || !show) return null

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const texture = (filter: number) => {
    const t = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    return t
  }
  const upload = (t: WebGLTexture, from: TexImageSource) => {
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from)
  }

  const frames: Frame[] = scenes.flatMap((s, scene) => s.shots.map((shot, i) => ({ ...shot, scene, titled: i === 0 })))
  const starts = frames.flatMap((f, i) => (f.titled ? [i] : []))
  const pics = new Map<number, Pic>()
  const titles = new Map<number, { tex: WebGLTexture; h: number }>()
  const states = [0, 1].map(() => ({ tex: texture(gl.NEAREST), fbo: gl.createFramebuffer()! }))

  let dead = false
  let W = 0
  let H = 0
  let dpr = 1
  let floor = 0 // lower edge of the title
  let want = start
  let cur = -1 // picture on screen
  let origin = { x: 0, y: 0 }
  let jump: { from: number; to: number; t0: number } | null = null
  let fresh = true
  let raf = 0
  let last = 0
  let sore = 0 // time until which a smear is still healing
  let ptr: { x: number; y: number } | null = null
  let push = { x: 0, y: 0, dx: 0, dy: 0 }

  const pic = (i: number): Pic => {
    let p = pics.get(i)
    if (!p) {
      const made: Pic = (p = { tex: texture(gl.LINEAR), w: 1, h: 1, ready: false })
      pics.set(i, made)
      const im = new Image()
      im.src = frames[i].src
      im.decode()
        .then(() => {
          if (dead || pics.get(i) !== made) return
          upload(made.tex, im)
          made.w = im.naturalWidth
          made.h = im.naturalHeight
          made.ready = true
          wake()
        })
        .catch(() => {
          // a missing picture becomes black instead of blocking the film
          if (dead || pics.get(i) !== made) return
          gl.bindTexture(gl.TEXTURE_2D, made.tex)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]))
          made.ready = true
          wake()
        })
    }
    return p
  }

  const drop = (i: number) => {
    const p = pics.get(i)!
    gl.deleteTexture(p.tex)
    if (p.video) {
      p.video.pause()
      p.video.removeAttribute('src')
      p.video.load()
    }
    pics.delete(i)
  }

  /* Plays while visible, returns whether it is running. */
  const roll = (i: number, on: boolean) => {
    const src = frames[i].video
    const p = pics.get(i)
    if (!src || !p?.ready) return false
    if (!on) {
      p.video?.pause()
      return false
    }
    if (!p.video) {
      const v = (p.video = document.createElement('video'))
      v.muted = v.loop = v.playsInline = true
      v.src = src
    }
    const v = p.video
    if (v.paused) v.play().catch(() => {})
    if (v.readyState >= 2) {
      upload(p.tex, v)
      p.w = v.videoWidth
      p.h = v.videoHeight
    }
    return true
  }

  /* The title as a strip, as large as it fits next to the text above it. */
  const title = (s: number) => {
    let t = titles.get(s)
    if (t) return t
    const css = getComputedStyle(root)
    const c = document.createElement('canvas')
    const g = c.getContext('2d')!
    const { title: text, year = '' } = scenes[s]
    const pad = 12 * dpr
    const font = (px: number) => (g.font = `${px}px Endless, Arial, sans-serif`)
    font(100)
    const wide = g.measureText(text).width / 100
    font(25)
    const small = year ? g.measureText(year).width / 100 + 0.12 : 0
    const text_ = root.querySelector(`[data-scene="${scenes[s].id}"] .say`)
    const room = floor - (text_?.getBoundingClientRect().bottom ?? 0) * dpr - pad
    const size = Math.min((W - pad * 3) / (wide + small), H * 0.34, Math.max(room, 48 * dpr) / 1.06)
    c.width = W
    c.height = Math.ceil(size * 1.06)
    g.fillStyle = css.getPropertyValue('--paper')
    g.fillRect(0, 0, pad * 3 + size * (wide + small), c.height)
    g.fillStyle = css.getPropertyValue('--ink')
    const base = size * 0.84
    font(size)
    g.fillText(text, pad, base)
    font(size / 4)
    g.fillText(year, pad + size * (wide + 0.12), base)
    t = { tex: texture(gl.NEAREST), h: c.height }
    upload(t.tex, c)
    titles.set(s, t)
    return t
  }

  const rebuild = () => {
    const r = cv.getBoundingClientRect()
    if (!r.width || !r.height) return
    dpr = Math.min(2, window.devicePixelRatio || 1)
    W = cv.width = Math.round(r.width * dpr)
    H = cv.height = Math.round(r.height * dpr)
    floor = Math.min(H, Math.round(probe.getBoundingClientRect().height * dpr))
    for (const s of states) {
      gl.bindTexture(gl.TEXTURE_2D, s.tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, s.fbo)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.tex, 0)
    }
    titles.forEach((t) => gl.deleteTexture(t.tex))
    titles.clear()
    fresh = true
    wake()
  }

  const bind = (unit: number, tex: WebGLTexture, name: string) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.uniform1i(step.at(name), unit)
    gl.activeTexture(gl.TEXTURE0)
  }

  const side = (name: 'A' | 'B', unit: number, i: number) => {
    const p = pics.get(i)!
    const contain = Math.min(W / p.w, H / p.h)
    const cover = Math.max(W / p.w, H / p.h)
    // without a title the picture is there to be looked at: whole, above the buttons
    const whole = !frames[i].titled
    // a title inside the picture takes the place of the strip: full width, its white
    // bottom margin runs under the buttons
    const lettered = !whole && scenes[frames[i].scene].lettered
    const s = whole ? Math.min(W / p.w, floor / p.h) : Math.min(lettered ? W / p.w : cover, contain * CROP)
    const w = p.w * s
    const h = p.h * s
    gl.uniform4f(step.at(`fit${name}`), (W - w) / 2, whole ? (floor - h) / 2 : lettered ? floor - h * 0.965 : (H - h) * (W < H ? 0.4 : 0.5), w, h)
    const f = frames[i]
    const t = title(f.scene) // bound even if off, a sampler needs a texture
    gl.useProgram(step.p)
    gl.uniform3f(step.at(`box${name}`), floor - t.h, t.h, f.titled && !lettered && scenes[f.scene].title ? 1 : 0)
    bind(unit, p.tex, name)
    bind(unit + 1, t.tex, `T${name}`)
  }

  const draw = (a: number, b: number, p: number, heal: number) => {
    const [from, to] = states
    states.reverse()
    title(frames[a].scene)
    title(frames[b].scene)
    gl.useProgram(step.p)
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo)
    gl.viewport(0, 0, W, H)
    side('A', 1, a)
    side('B', 3, b)
    bind(0, from.tex, 'S')
    const max = PUSH * dpr
    const clamp = (v: number) => Math.max(-max, Math.min(max, v))
    const band = 0.13
    gl.uniform2f(step.at('R'), W, H)
    gl.uniform1f(step.at('block'), Math.round(BLOCK * dpr))
    gl.uniform1f(step.at('grain'), Math.round(4 * dpr))
    gl.uniform1f(step.at('band'), p > 0 && p < 1 ? band : 0)
    gl.uniform1f(step.at('q'), p * (1 + 2 * band) - band)
    gl.uniform1f(step.at('heal'), heal)
    gl.uniform1f(step.at('seed'), (b * 17.3) % 97)
    gl.uniform1f(step.at('rnd'), Math.random() * 100)
    gl.uniform1f(step.at('force'), 13 * dpr)
    gl.uniform2f(step.at('origin'), origin.x * dpr, origin.y * dpr)
    gl.uniform1f(step.at('reach'), Math.min(W, H) * REACH)
    gl.uniform4f(step.at('ptr'), push.x, push.y, clamp(push.dx), clamp(push.dy))
    push = { ...push, dx: 0, dy: 0 }
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.useProgram(show.p)
    gl.bindTexture(gl.TEXTURE_2D, to.tex)
    gl.uniform1i(show.at('S'), 0)
    gl.uniform2f(show.at('R'), W, H)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const tick = (now: number) => {
    raf = 0
    if (!W) return
    const dt = Math.min(100, now - last)
    last = now
    if (push.dx || push.dy) sore = now + HEAL_MS + 100
    // the neighbouring works are ready before they are asked for
    const here = frames[want].scene
    const ahead = starts[(here + 1) % starts.length]
    const near = [want, ahead, starts[(here + starts.length - 1) % starts.length]]
    near.forEach(pic)
    for (const k of [...pics.keys()]) {
      if (!near.includes(k) && frames[k].scene !== here && k !== cur && k !== jump?.to) drop(k)
    }
    if (cur < 0) {
      if (!pic(want).ready) return // a loaded picture wakes the loop again
      cur = want
    }
    if (want !== (jump ? jump.to : cur) && pic(want).ready) {
      // clicked on before the last cut was through: go on from there
      if (jump) cur = jump.to
      if (frames[want].scene === frames[cur].scene) {
        cur = want
        jump = null
        fresh = true
      } else jump = { from: cur, to: want, t0: now }
    }
    if (jump && now - jump.t0 >= CUT_MS) {
      cur = jump.to
      jump = null
      fresh = true
    }
    // at rest the next work is ready to leak in under the pointer
    const a = cur
    const b = jump ? jump.to : pic(ahead).ready ? ahead : cur
    const part = jump ? Math.max(0.001, (now - jump.t0) / CUT_MS) : 0
    const rolling = [...pics.keys()].map((k) => roll(k, k === a || (!!jump && k === b))).some(Boolean)
    draw(a, b, part, fresh ? 2 : jump ? 0.04 : dt / HEAL_MS)
    fresh = false
    if (jump || rolling || now < sore) wake()
  }
  const wake = () => {
    if (!raf && !dead) raf = requestAnimationFrame(tick)
  }

  const shove = (cx: number, cy: number) => {
    const x = cx * dpr
    const yy = cy * dpr
    if (ptr) {
      push = { x, y: yy, dx: push.dx + x - ptr.x, dy: push.dy + yy - ptr.y }
      wake()
    }
    ptr = { x, y: yy }
  }
  const onMove = (e: PointerEvent) => shove(e.clientX, e.clientY)
  const letGo = () => (ptr = null)

  const ro = new ResizeObserver(rebuild)
  ro.observe(cv)
  const scheme = matchMedia('(prefers-color-scheme: dark)')
  scheme.addEventListener('change', rebuild)
  document.fonts.load('64px Endless').then(() => !dead && rebuild(), () => {})
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerup', letGo)
  window.addEventListener('pointercancel', letGo)
  document.addEventListener('pointerleave', letGo)

  const go: Film['go'] = (i, at) => {
    want = i
    origin = at ?? { x: innerWidth / 2, y: innerHeight / 2 }
    wake()
  }
  const stop = () => {
    dead = true
    cancelAnimationFrame(raf)
    ro.disconnect()
    scheme.removeEventListener('change', rebuild)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', letGo)
    window.removeEventListener('pointercancel', letGo)
    document.removeEventListener('pointerleave', letGo)
    ;[...pics.keys()].forEach(drop)
    titles.forEach((t) => gl.deleteTexture(t.tex))
    states.forEach((s) => {
      gl.deleteTexture(s.tex)
      gl.deleteFramebuffer(s.fbo)
    })
  }
  return { go, stop }
}
