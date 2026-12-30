import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '@/content/types'
import { G, gait, leg, type Mods, type P2 } from './linkage'

/* One Klann leg as a moving drawing. Millimetres, crank axle at 0 0.
   Rendered on the server too, so it is there without JavaScript. */

const KEYS: (keyof Mods)[] = ['crank', 'upper', 'foot']
const TEXT = {
  en: {
    crank: 'Crank', upper: 'Upper rocker', foot: 'Foot', coupler: 'Coupler', upperTag: 'Upper rocker', lowerTag: 'Lower rocker',
    alt: 'Moving drawing of a Klann linkage: crank, lower rocker, upper rocker, coupler and foot, with the path of the foot',
    walks: (mm: number) => `Walks ${mm} mm per turn of the crank.`, jams: 'Jams. The bars no longer reach.', stop: 'Stop', run: 'Run', reset: 'Reset',
  },
  de: {
    crank: 'Kurbel', upper: 'Obere Schwinge', foot: 'Fuß', coupler: 'Koppel', upperTag: 'Schwinge', lowerTag: 'Schwinge',
    alt: 'Bewegte Zeichnung vom Klann-Mechanismus: Kurbel, untere Schwinge, obere Schwinge, Koppel und Fuß, mit dem Weg des Fußes',
    walks: (mm: number) => `Läuft ${mm} mm pro Kurbelumdrehung.`, jams: 'Klemmt. Die Stangen reichen nicht mehr.', stop: 'Stopp', run: 'Start', reset: 'Zurücksetzen',
  },
}
const START = 2.6
const xy = (p: P2) => `${p[0].toFixed(2)} ${(-p[1]).toFixed(2)}`
const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

export function LegDrawing({ lang = 'en' }: { lang?: Lang }) {
  const t = TEXT[lang]
  const [mods, setMods] = useState<Mods>({ crank: 1, upper: 1, foot: 1 })
  const [th, setTh] = useState(START)
  const [run, setRun] = useState(false)
  const svg = useRef<SVGSVGElement>(null)

  useEffect(() => setRun(!matchMedia('(prefers-reduced-motion:reduce)').matches), [])

  /* turns only while it can be seen; a leg that cannot follow stops the crank */
  useEffect(() => {
    if (!run) return
    let raf = 0
    let last = 0
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      setTh((t) => (leg(t + dt * 1.6, mods) ? t + dt * 1.6 : t))
      raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      last = 0
      if (e.isIntersecting) raf = requestAnimationFrame(frame)
    })
    io.observe(svg.current!)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [run, mods])

  const { path, step } = useMemo(() => {
    let d = ''
    for (let i = 0; i <= 120; i++) {
      const l = leg((i / 120) * Math.PI * 2, mods)
      d += l ? `${d && !d.endsWith(' ') ? 'L' : 'M'}${xy(l.F)}` : ' '
    }
    return { path: d.replace(/ +/g, ' '), step: gait(mods)?.step }
  }, [mods])

  /* new lengths may not fit the angle it stands at: look for the nearest one that does */
  let l = leg(th, mods)
  for (let i = 1; !l && i < 90; i++) l = leg(th - i * 0.035, mods) ?? leg(th + i * 0.035, mods)

  return (
    <div className="leg">
      <svg ref={svg} viewBox="-66 -34 82 62" role="img" aria-label={t.alt}>
        <path className="way" d={path} />
        {l && (
          <>
            <path d={`M${xy([0, 0])}L${xy(l.C)}`} className="crank" />
            <path d={`M${xy(G.B)}L${xy(l.E)}`} />
            <path d={`M${xy(G.A)}L${xy(l.H)}`} />
            <path d={`M${xy(l.C)}L${xy(l.E)}L${xy(l.K)}`} />
            <path d={`M${xy(l.H)}L${xy(l.K)}L${xy(l.F)}`} />
            {[l.C, l.E, l.K, l.H].map((p, i) => <circle key={i} cx={p[0]} cy={-p[1]} r="1.1" />)}
            <circle className="tip" cx={l.F[0]} cy={-l.F[1]} r="1.4" />
            <text x={3.5} y={3.5}>{t.crank}</text>
            <text x={G.B[0] + 3.5} y={-G.B[1] + 3.5}>{t.lowerTag}</text>
            <text x={G.A[0] + 3.5} y={-G.A[1] + 3.5}>{t.upperTag}</text>
            <text x={mid(l.K, l.E)[0] - 4} y={-mid(l.K, l.E)[1] + 5}>{t.coupler}</text>
            <text x={mid(l.K, l.F)[0] - 9} y={-mid(l.K, l.F)[1]}>{t.foot}</text>
          </>
        )}
        {[[0, 0] as P2, G.A, G.B].map((p, i) => <path key={i} className="fix" d={`M${xy(p)}l-2 3.4h4z`} />)}
      </svg>
      <div className="legSet">
        {KEYS.map((k) => (
          <label key={k}>
            <span>{t[k as 'crank' | 'upper' | 'foot']}, {Math.round(mods[k] * 100)} %</span>
            <input type="range" min="50" max="140" value={Math.round(mods[k] * 100)} onChange={(e) => setMods({ ...mods, [k]: +e.target.value / 100 })} />
          </label>
        ))}
        <p aria-live="polite">{step ? t.walks(Math.round(step)) : t.jams}</p>
        <p>
          <button type="button" onClick={() => setRun(!run)}>{run ? t.stop : t.run}</button>{' '}
          <button type="button" onClick={() => { setMods({ crank: 1, upper: 1, foot: 1 }); setTh(START) }}>{t.reset}</button>
        </p>
      </div>
    </div>
  )
}
