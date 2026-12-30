import { useRef, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { GeoPageContent, GeoBlock, GeoClip, GeoFaq } from '@/content/datamoshing'
import { SmartLink } from './Shell'
import { GeoSeo } from './GeoSeo'
import { LegDrawing } from './klann/LegDrawing'
import { useTurns } from './useTurns'
import '@/styles/n20.css'
import '@/styles/article.css'

/* The guides, in the frame of the N20 Mini page: one moving picture, the name
   with the answer next to it, then everything on three columns. */

function Clip({ clip }: { clip: GeoClip }) {
  return clip.video ? (
    <video src={clip.video} poster={clip.poster} aria-label={clip.alt} muted playsInline preload="none" />
  ) : (
    <img src={clip.poster} alt={clip.alt} width={1600} height={900} loading="lazy" />
  )
}

function Block({ block, faq }: { block: GeoBlock; faq?: GeoFaq[] }) {
  switch (block.kind) {
    case 'h':
      return <h2>{block.text}</h2>
    case 'p':
      return <p>{block.text}</p>
    case 'clip':
      return <Clip clip={block.clip} />
    case 'facts':
      return (
        <dl>
          {block.facts.map((f) => (
            <div key={f.name}>
              <dt>{f.href ? <SmartLink href={f.href}>{f.name}</SmartLink> : f.name}</dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>
      )
    case 'list':
      return (
        <ol className="artList">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      )
    case 'commands':
      return (
        <ol className="artList">
          {block.commands.map((c) => (
            <li key={c.code}>
              {c.text}
              <pre className="artCode"><code>{c.code}</code></pre>
            </li>
          ))}
        </ol>
      )
    case 'faq':
      return (
        <div className="artFaq">
          {faq?.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      )
    case 'table':
      return (
        <div className="artTable">
          <table>
            <thead>
              <tr>
                {block.table.head.map((h, i) => (h ? <th scope="col" key={i}>{h}</th> : <td key={i} />))}
              </tr>
            </thead>
            <tbody>
              {block.table.rows.map(([name, ...cells]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {cells.map((cell, i) => (
                    <td key={i}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}

export function GeoPage({ page }: { page: GeoPageContent }) {
  const de = page.lang === 'de'
  const root = useRef<HTMLDivElement>(null)
  useTurns(root)

  return (
    <>
      <GeoSeo content={page} />
      <div className="km art" ref={root}>
        <main>
          <div className="kmFirst">
            <div className={page.stage === 'leg' ? 'kmStage artLeg' : 'kmStage'}>
              {page.stage === 'leg' ? <LegDrawing lang={page.lang} /> : <Clip clip={page.stage} />}
              <Link className="kmHome" to={de ? '/de' : '/'}>{de ? 'Arbeiten' : 'Works'}</Link>
            </div>
            <div className="kmBand"><div>
              <h1 style={{ '--em': page.em } as CSSProperties}>{page.h1}</h1>
              <div className="artSay">
                <p>{page.tldr}</p>
                <SmartLink className="kmGo" href={page.go.href}>{page.go.label} →</SmartLink>
              </div>
            </div></div>
          </div>

          <div className="artGrid">
            {page.columns.map((column, i) => (
              <section key={i} className={column.wide && `wide${column.wide}`}>
                {column.blocks.map((block, j) => (
                  <Block block={block} faq={page.faq} key={j} />
                ))}
              </section>
            ))}
          </div>
        </main>
        <nav className="artWays" aria-label={de ? 'Mehr' : 'More'}>
          {page.related.map((l) => (
            <SmartLink href={l.href} key={l.href}>{l.label}</SmartLink>
          ))}
          <Link to="/impressum">Impressum</Link>
          <Link to="/datenschutz">{de ? 'Datenschutz' : 'Privacy'}</Link>
        </nav>
      </div>
    </>
  )
}
