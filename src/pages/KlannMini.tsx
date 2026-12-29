import { useEffect, useRef } from 'react'
import { Head } from 'vite-react-ssg'
import { Link } from 'react-router-dom'
import type { Lang } from '@/content/types'
import { FILES, LICENSE, MAKERWORLD, THINGIVERSE, ZIP, klann } from '@/content/klann'
import { SITE_URL, personRef } from '@/components/Seo'
import '@/styles/klann.css'

/* Klann Mini. Text and links are plain HTML, the 3D engine finds its windows
   and controls through data attributes (components/klann/engine.ts). */

const MB = 6.1 // zip

export default function KlannMini({ lang }: { lang: Lang }) {
  const t = klann[lang]
  const de = lang === 'de'
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let engine: { stop(): void } | null = null
    let gone = false
    import('@/components/klann/engine')
      .then((m) => m.startKlann(root.current!, canvas.current!))
      .then((e) => (gone ? e.stop() : (engine = e)))
      .catch(() => root.current?.setAttribute('data-flat', '1')) // no WebGL: photos instead
    return () => {
      gone = true
      engine?.stop()
    }
  }, [lang])

  const enUrl = `${SITE_URL}/klann_mini`
  const deUrl = `${SITE_URL}/de/klann_mini`
  const url = de ? deUrl : enUrl
  const og = `${SITE_URL}/klann_mini/og.jpg`

  const modelLd = {
    '@context': 'https://schema.org',
    '@type': '3DModel',
    name: 'Klann Mini',
    description: t.description,
    url,
    inLanguage: lang,
    image: ['og', 'robot', 'underside', 'top'].map((n) => `${SITE_URL}/klann_mini/${n}.jpg`),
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
    name: de ? 'Klann Mini bauen' : 'Build the Klann Mini',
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

      <div className="km" ref={root} lang={lang}>
        <canvas ref={canvas} className="kmCanvas" aria-hidden="true" />
        <main>
          <div className="kmFilm">
            <div className="kmHold"><div className="kmOver">
              <h1>Klann Mini</h1>
              <a className="kmZip" href={ZIP} download>{t.download}</a>
              <div className="kmBox">
                <button type="button" data-go="-1" aria-label={t.back} disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H4M11 5l-7 7 7 7" /></svg></button>
                <p data-line data-steps={JSON.stringify(t.steps)} aria-live="polite">{t.say.walk}</p>
                <button type="button" data-go="1" aria-label={t.next}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7" /></svg></button>
                <div className="kmMotor">
                  <button type="button" data-stopgo data-on="1"><span className="s">{t.stop}</span><span className="g">{t.go}</span></button>
                  <label>
                    <span className="vh">{t.motorAria}</span>
                    <input type="range" data-throttle min="-300" max="300" step="5" defaultValue="60" />
                  </label>
                  <output><span data-live="rpm">60</span> {de ? 'U/min' : 'rpm'}</output>
                  <button type="button" data-sound aria-pressed="false">{t.sound}</button>
                </div>
              </div>
            </div></div>
            <img className="kmFlat" src="/klann_mini/robot.jpg" alt={t.photoAlt} width="1600" height="1067" />
            {(['walk', 'xray', 'draw', 'print', 'build'] as const).map((k) => (
              <section key={k} data-stage={k} data-say={k === 'build' ? undefined : t.say[k]} />
            ))}
          </div>

          <div className="kmInfo">
            <div>
              <video src="/klann_mini/walking.mp4" poster="/klann_mini/walking-poster.jpg" aria-label={t.realAlt} controls muted loop playsInline preload="none" />
              <h2>{t.buildHead}</h2>
              <ol>{t.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            </div>
            <div>
              <p>{t.lead}</p>
              <p><Link to="/klann-linkage">{t.legLink}</Link></p>
              <dl>
                {t.facts.map(([name, text]) => (
                  <div key={name}><dt>{name}</dt><dd>{text}</dd></div>
                ))}
              </dl>
              <p className="kmLinks">
                <a href={ZIP} download>{t.zip}, {MB.toLocaleString(lang)} MB</a>
                <a href={MAKERWORLD} target="_blank" rel="noopener">MakerWorld</a>
                <a href={THINGIVERSE} target="_blank" rel="noopener">Thingiverse</a>
              </p>
              <details>
                <summary>{t.single}</summary>
                <ul>
                  {FILES.map(([file, n, nameEn, nameDe]) => (
                    <li key={file}><a href={`/klann_mini/stl/${file}.stl`} download>{de ? nameDe : nameEn}</a>{n > 1 && `, ${n}×`}</li>
                  ))}
                </ul>
              </details>
              <p>
                {t.licence} <a href={LICENSE} target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a>.{' '}
                {t.credit} {t.made} <a href="https://www.instagram.com/rappde_" target="_blank" rel="noopener">Instagram</a>.
              </p>
              <p className="kmWays">
                <Link to={de ? '/de' : '/'}>{t.home}</Link> <Link to="/impressum">Impressum</Link> <Link to="/datenschutz">{t.privacy}</Link>
              </p>
            </div>
          </div>
        </main>
      </div>
    </>
  )
}
