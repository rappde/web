import * as THREE from 'three'

/* The looks of the robot: the real print, x-ray and drawing. */

/** Shared by all printed parts on the plate. */
export const clip = { value: 1e4 }

interface PrintOpts { color?: number; speckle?: number; layers?: boolean; metal?: boolean; cross?: boolean }

export function printMaterial({ color = 0xe9e9e6, speckle = 1, layers = false, metal = false, cross = false }: PrintOpts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: metal ? 0.32 : 0.48,
    metalness: metal ? 0.95 : 0,
    side: layers ? THREE.DoubleSide : THREE.FrontSide,
  })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uClip: clip, uSpeckle: { value: speckle } })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float ao; varying float vAo; varying vec3 vLocal; varying vec3 vWorldP;`)
      .replace(
        '#include <begin_vertex>',
        `vec3 transformed=position; vAo=ao; vLocal=position; vWorldP=(modelMatrix*vec4(transformed,1.)).xyz;`,
      )
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vAo; varying vec3 vLocal; varying vec3 vWorldP; uniform float uSpeckle; uniform float uClip;
float h1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float specks(vec3 p,float cell){ vec3 q=p/cell; vec3 i=floor(q),f=fract(q); float r=h1(i); vec3 c=vec3(h1(i+7.),h1(i+13.),h1(i+29.))*.5+.25;
  return r>.62? smoothstep(.21,.13,length(f-c)*(1.2-.6*r)/(.25+.75*h1(i+3.))) : 0.; }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
${layers ? 'if(vWorldP.z>uClip) discard;' : ''}
float sp=max(max(specks(vLocal,.8),specks(vLocal+31.,1.5)*.9),specks(vLocal+57.,2.9));
diffuseColor.rgb*=mix(1.,.3,sp*uSpeckle);
diffuseColor.rgb*=mix(.2,1.,smoothstep(.05,.9,vAo));
${cross ? 'if(vLocal.y<.25){ vec2 q=abs(vLocal.xz); if(min(q.x,q.y)<.33&&max(q.x,q.y)<1.45) diffuseColor.rgb*=.06; }' : ''}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `${
          layers
            ? `if(!gl_FrontFacing){
  // looking into the open part: draw what the printer lays down there, 40 % gyroid
  vec3 d=vWorldP-cameraPosition; vec3 q=cameraPosition+d*((uClip-cameraPosition.z)/d.z); vec3 g=q*1.35;
  float gy=abs(sin(g.x)*cos(g.y)+sin(g.y)*cos(g.z)+sin(g.z)*cos(g.x));
  outgoingLight=mix(vec3(.95,.08,.02),vec3(.16,.012,.004),smoothstep(.28,.42,gy));
}else outgoingLight=mix(outgoingLight,vec3(1.,.09,.02),smoothstep(.7,.0,uClip-vWorldP.z));`
            : ''
        }
#include <opaque_fragment>`,
      )
  }
  m.customProgramCacheKey = () => `print${+layers}${+cross}`
  return m
}

const INST = `
#ifdef USE_INSTANCING
  mat4 mm=modelMatrix*instanceMatrix;
#else
  mat4 mm=modelMatrix;
#endif
`

/** Glass body with clear edges, drive train in red. On black it adds light, on white it is a film: ink instead of light. */
export const film = { value: 0 }

export function xrayMaterial(color: number, body: number, edge: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uBody: { value: body }, uEdge: { value: edge }, uFilm: film },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ ${INST} vec4 w=mm*vec4(position,1.); vec4 v=viewMatrix*w; vV=-v.xyz; vN=mat3(viewMatrix)*mat3(mm)*normal; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uBody; uniform float uEdge; uniform float uFilm; varying vec3 vN; varying vec3 vV; void main(){ float f=1.-abs(dot(normalize(vN),normalize(vV))); float a=uBody+uEdge*pow(f,2.6); bool red=uColor.r>uColor.g*2.; vec3 c=uFilm>.5&&!red?vec3(.03,.04,.05):uColor; a=min(a,1.); gl_FragColor=vec4(c*a,uFilm>.5?a:0.); }`,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendEquation: THREE.AddEquation,
  })
}

/** Millimetres the outline reaches past the part. */
export const outline = { value: 0.3 }

/** Technical drawing: paper coloured parts in front of a slightly bigger ink copy. */
export function drawMaterial(hull: boolean) {
  return new THREE.ShaderMaterial({
    uniforms: { uFilm: film, uGrow: hull ? outline : { value: 0 } },
    vertexShader: `uniform float uGrow; void main(){ ${INST} vec4 w=mm*vec4(position,1.); w.xyz+=normalize(mat3(mm)*normal)*uGrow; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uFilm; void main(){ gl_FragColor=vec4(${hull ? 'vec3(1.-uFilm)' : 'uFilm*vec3(.9255,.9255,.9216)'},1.); }`,
    side: hull ? THREE.BackSide : THREE.FrontSide,
    polygonOffset: !hull,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
}
