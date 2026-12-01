import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

/* Leiste fuer FRAGMENTE oben auf jeder Seite ausser /ausstellung.
   Schliessen gilt fuer die Sitzung (sessionStorage). Ab 20.12.2026, 20:00
   Berliner Zeit blendet sie sich selbst aus.
   ponytail: steht trotzdem im statischen HTML, bis sie nach der Ausstellung
   entfernt wird (diese Datei + Eintrag in routes.tsx + .exBar in site.css). */

const KEY = 'fragmente-bar-closed'
const END = Date.UTC(2026, 11, 20, 19, 0, 0) // 20:00 MEZ

export function ExhibitionBar() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(true)

  useEffect(() => {
    let closed = false
    try {
      closed = sessionStorage.getItem(KEY) === '1'
    } catch {
      /* Storage gesperrt: Leiste bleibt bis zum Schliessen */
    }
    if (closed || Date.now() >= END) setOpen(false)
  }, [])

  if (!open || pathname.replace(/\/$/, '') === '/ausstellung') return null

  const de = pathname === '/de' || pathname.startsWith('/de/') || pathname === '/impressum' || pathname === '/datenschutz'

  const close = () => {
    setOpen(false)
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* dann eben nur bis zum Neuladen */
    }
  }

  return (
    <aside className="exBar" aria-label={de ? 'Ausstellung' : 'Exhibition'}>
      <Link to="/ausstellung">
        FRAGMENTE · {de ? 'Ausstellung' : 'Exhibition'} · 19.–20.12.2026 · 3KOMMA1 Düsseldorf →
      </Link>
      <button type="button" onClick={close} aria-label={de ? 'Hinweis schließen' : 'Close notice'}>
        ×
      </button>
    </aside>
  )
}
