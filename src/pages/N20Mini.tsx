import { useEffect, useRef, useState } from 'react'
import { Head } from 'vite-react-ssg'
import { Link } from 'react-router-dom'
import type { Lang } from '@/content/types'
import { FILES, LICENSE, MAKERWORLD, THINGIVERSE, ZIP, n20 } from '@/content/n20'
import { SITE_URL, personRef } from '@/components/Seo'
import { player, type Player } from '@/components/klann/player'
import '@/styles/n20.css'

/* N20 Mini. The robot is a loop of finished pictures (components/klann/player.ts),
   made with tools/render-n20. */

const VIEWS = ['robot', 'motor', 'print'] as const
type View = (typeof VIEWS)[number]

/** A picture in light and dark, "%" is the theme. */
function Still({ name, small, alt, width, height, eager }: { name: string; small?: string; alt: string; width: number; height: number; eager?: boolean }) {
  const src = (n: string, theme: string) => `/n20_mini/${n.replace('%', theme)}.webp`
  return (
    <picture>
      {small && <source media="(max-width:767px) and (prefers-color-scheme:dark)" srcSet={src(small, 'dark')} />}
      {small && <source media="(max-width:767px)" srcSet={src(small, 'light')} />}
      <source media="(prefers-color-scheme:dark)" srcSet={src(name, 'dark')} />
      <img src={src(name, 'light')} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} draggable={false} />
    </picture>
  )
}

export default function N20Mini({ lang }: { lang: Lang }) {
  const t = n20[lang]
  const de = lang === 'de'
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const robot = useRef<Player | null>(null)
  const [view, setView] = useState<View>('robot')

  useEffect(() => {
    const p = player(stage.current!, canvas.current!, 'robot')
    robot.current = p
    return () => p.stop()
  }, [])
  const show = (v: View) => {
    setView(v)
    robot.current?.view(v)
  }

  const enUrl = `${SITE_URL}/n20_mini`
  const deUrl = `${SITE_URL}/de/n20_mini`
  const url = de ? deUrl : enUrl
  const og = `${SITE_URL}/n20_mini/og.jpg`

  const modelLd = {
    '@context': 'https://schema.org',
    '@type': '3DModel',
    name: 'N20 Mini',
    description: t.description,
    url,
    inLanguage: lang,
    image: ['og', 'robot', 'underside', 'top'].map((n) => `${SITE_URL}/n20_mini/${n}.jpg`),
    encoding: { '@type': 'MediaObject', contentUrl: `${SITE_URL}${ZIP}`, encodingFormat: 'model/stl' },
    license: LICENSE,
    isAccessibleForFree: true,
    creator: personRef,
    sameAs: [MAKERWORLD, THINGIVERSE],
    keywords: 'klann linkage, klann mechanism, walking robot, 3d printed robot, 3d printed walking robot, n20 motor, stl, one motor walker, walking mechanism',
  }
  const howToLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: de ? 'N20 Mini bauen' : 'Build the N20 Mini',
    image: og,
    inLanguage: lang,
    supply: t.facts.slice(1, 5).map(([name, text]) => ({ '@type': 'HowToSupply', name: `${name}: ${text}` })),
    step: t.steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text })),
  }

  return (
    <>
      <Head>
        <html lang={lang} />
        <title>{t.title}</title>
        <meta name="description" content={t.description} />
        <link rel="canonical" href={url} />
        <link rel="alternate" hrefLang="en" href={enUrl} />
        <link rel="alternate" hrefLang="de" href={deUrl} />
        <link rel="alternate" hrefLang="x-default" href={enUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Demien Rapp" />
        <meta property="og:locale" content={de ? 'de_DE' : 'en_US'} />
        <meta property="og:title" content={t.title} />
        <meta property="og:description" content={t.description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={og} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={og} />
        <script type="application/ld+json">{JSON.stringify(modelLd)}</script>
        <script type="application/ld+json">{JSON.stringify(howToLd)}</script>
      </Head>

      <div className="km" lang={lang}>
        <main>
          <div className="kmFirst">
            <div className="kmStage" ref={stage}>
              <Still name={`${view}-%-l`} small={`${view}-%-s`} alt={t.stillAlt} width={1440} height={900} eager />
              <canvas ref={canvas} hidden aria-hidden="true" />
              <Link className="kmHome" to={de ? '/de' : '/'}>{t.home}</Link>
            </div>
            <div className="kmViews">
              {VIEWS.map((v) => (
                <button key={v} type="button" aria-pressed={v === view} onClick={() => show(v)}>{t.views[v]}</button>
              ))}
            </div>
            <div className="kmBand">
              <h1>N20 Mini</h1>
              <details className="kmGet">
                <summary>Download</summary>
                <ul>
                  <li><a href={ZIP} download>{t.zip}</a></li>
                  <li><a href={MAKERWORLD} target="_blank" rel="noopener">MakerWorld</a></li>
                  <li><a href={THINGIVERSE} target="_blank" rel="noopener">Thingiverse</a></li>
                </ul>
              </details>
            </div>
          </div>

          <section className="kmPair">
            <video src="/n20_mini/walking.mp4" poster="/n20_mini/walking-poster.jpg" aria-label={t.realAlt} controls muted loop playsInline preload="none" />
            <div>
              <p>{t.lead}</p>
              <dl>
                {t.facts.map(([name, text]) => (
                  <div key={name}><dt>{name}</dt><dd>{text}</dd></div>
                ))}
              </dl>
            </div>
          </section>

          <section>
            <h2>{t.buildHead}</h2>
            <ol className="kmSteps">
              {t.steps.map((text, i) => (
                <li key={text}>
                  <Still name={`step${i + 1}-%`} alt="" width={960} height={720} />
                  <p>{i + 1}. {text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="kmPair">
            <Still name="drawing-%" alt={t.drawingAlt} width={1600} height={1350} />
            <div>
              <h2>{t.single}</h2>
              <ul>
                {FILES.map(([file, n, nameEn, nameDe]) => (
                  <li key={file}><a href={`/n20_mini/stl/${file}.stl`} download>{de ? nameDe : nameEn}</a>{n > 1 && `, ${n}×`}</li>
                ))}
              </ul>
              <p><Link to="/klann-linkage">{t.legLink}</Link></p>
              <p>
                {t.licence} <a href={LICENSE} target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a>.{' '}
                {t.credit} {t.made} <a href="https://www.instagram.com/rappde_" target="_blank" rel="noopener">Instagram</a>.
              </p>
              <p className="kmWays"><Link to="/impressum">Impressum</Link> <Link to="/datenschutz">{t.privacy}</Link></p>
            </div>
          </section>
        </main>
      </div>
    </>
  )
}
