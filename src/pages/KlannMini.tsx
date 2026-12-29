import { useEffect, useRef, useState } from 'react'
import { Head } from 'vite-react-ssg'
import { Link } from 'react-router-dom'
import type { Lang } from '@/content/types'
import { FILES, LICENSE, MAKERWORLD, THINGIVERSE, ZIP, klann } from '@/content/klann'
import { SITE_URL, personRef } from '@/components/Seo'
import '@/styles/klann.css'

/* Klann Mini. Text and links are plain HTML, the 3D engine finds its windows
   and controls through data attributes (components/klann/engine.ts). */

const kb = 6.1 // zip size in MB

function Clip({ name, alt, play, pause }: { name: string; alt: string; play: string; pause: string }) {
  const v = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)
  return (
    <button
      className="kmClip"
      type="button"
      aria-label={`${on ? pause : play}: ${alt}`}
      onClick={() => (v.current!.paused ? v.current!.play() : v.current!.pause())}
    >
      <video ref={v} src={`/klann_mini/${name}.mp4`} poster={`/klann_mini/${name}-poster.jpg`} muted loop playsInline preload="none" onPlay={() => setOn(true)} onPause={() => setOn(false)} />
      {!on && <span aria-hidden="true">{play}</span>}
    </button>
  )
}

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
    supply: t.buy.map(([n, what]) => ({ '@type': 'HowToSupply', name: `${n} ${what}` })),
    step: t.steps.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text })),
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
          <section className="kmHero" data-stage="walk">
            <div className="kmText kmTop">
              <h1>Klann Mini</h1>
              <p>{t.heroLead}</p>
            </div>
            <Link className="kmHome" to={de ? '/de' : '/'}>{t.home}</Link>
            <img className="kmFlat" src="/klann_mini/robot.jpg" alt={t.photoAlt} width="1600" height="1067" />
            <div className="kmText">
              <p className="kmHint">{t.heroHint}</p>
              <a className="kmZip" href={ZIP} download>{t.download}</a>
            </div>
          </section>

          <section data-stage="xray">
            <div className="kmText">
              <h2>{t.oneHead}</h2>
              <p>{t.oneText}</p>
              <p>
                {t.live[0]} <b data-live="pace">{de ? '2,3' : '2.3'}</b> {t.live[1]}
              </p>
            </div>
          </section>

          <section data-stage="draw">
            <div className="kmText">
              <h2>{t.drawHead}</h2>
              <p>{t.drawText}</p>
              <p>{t.mounts}</p>
              <p><Link to="/klann-linkage">{t.legLink}</Link></p>
            </div>
          </section>

          <Clip name="walking" alt={t.realAlt} play={t.play} pause={t.pause} />

          <section data-stage="print">
            <div className="kmText">
              <h2>{t.printHead}</h2>
              <p>{t.printText}</p>
              {t.printSpecs.map((line) => <p key={line}>{line}</p>)}
              <p className="kmLayer">{t.layer} <b data-live="layer">275</b> {t.of} 275</p>
            </div>
          </section>

          <section className="right" data-stage="build">
            <div className="kmText">
              <h2>{t.buildHead}</h2>
              <p>{t.need}</p>
              <ul className="kmBuy">
                {t.buy.map(([n, what, note]) => (
                  <li key={what}>{n} {what}{note && `. ${note}`}</li>
                ))}
              </ul>
              <ol className="kmSteps">
                {t.steps.map(([name, text]) => (
                  <li key={name}>
                    <button type="button" data-step>
                      <b>{name}</b>
                      <span>{text}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="kmGet" data-stage="part" id="download">
            <div className="kmText">
              <h2>{t.getHead}</h2>
              <p className="kmLinks">
                <a className="kmZip" href={ZIP} download>{t.zip}, {kb.toLocaleString(lang)} MB</a>
                <a href={MAKERWORLD} target="_blank" rel="noopener">MakerWorld</a>
                <a href={THINGIVERSE} target="_blank" rel="noopener">Thingiverse</a>
              </p>
              <details>
              <summary>{t.single}</summary>
              <ul className="kmFiles">
                {FILES.map(([file, n, mesh, nameEn, nameDe]) => (
                  <li key={file}>
                    <a href={`/klann_mini/stl/${file}.stl`} download data-part={mesh}>
                      {de ? nameDe : nameEn}{n > 1 && `, ${n}×`}
                    </a>
                  </li>
                ))}
              </ul>
              </details>
              <p>
                {t.licence} <a href={LICENSE} target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a>
                <br />
                {t.credit} <Link to={de ? '/de' : '/'}>Demien Rapp</Link>.{' '}
                {t.made} <a href="https://www.instagram.com/rappde_" target="_blank" rel="noopener">Instagram</a>.
                <br />
                <Link to="/impressum">Impressum</Link>, <Link to="/datenschutz">Datenschutz</Link>
              </p>
            </div>
          </section>
        </main>

        <div className="kmBar" data-bar>
          <button type="button" data-stopgo data-on="1"><span className="s">{t.stop}</span><span className="g">{t.go}</span></button>
          <label>
            <span className="vh">{t.motorAria}</span>
            <input type="range" data-throttle min="-300" max="300" step="5" defaultValue="60" />
          </label>
          <output><b data-live="rpm">60</b> {de ? 'U/min' : 'rpm'}</output>
          <button type="button" data-sound aria-pressed="false">{t.sound}</button>
        </div>
      </div>
    </>
  )
}
