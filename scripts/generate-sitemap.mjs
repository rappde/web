/* Writes public/sitemap.xml, runs as `prebuild`. lastmod is the last commit
   date of each page's source file (mtime if not committed yet).
   Legal pages and 404 are noindex and stay out. */

import { execSync } from 'node:child_process'
import { statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const SITE = 'https://rappde.com'


// `source`: the file that decides lastmod
const pages = [
  { loc: '/', source: 'src/content/home.ts', en: '/', de: '/de' },
  { loc: '/de', source: 'src/content/home.ts', en: '/', de: '/de' },
  { loc: '/tools', source: 'src/pages/Tools.tsx', en: '/tools' },
  { loc: '/mosh_unit', source: 'src/content/mosh-unit.ts', en: '/mosh_unit', de: '/de/mosh_unit' },
  { loc: '/de/mosh_unit', source: 'src/content/mosh-unit.ts', en: '/mosh_unit', de: '/de/mosh_unit' },
  { loc: '/photo_unit', source: 'src/pages/PhotoUnit.tsx', en: '/photo_unit', de: '/de/photo_unit' },
  { loc: '/de/photo_unit', source: 'src/pages/PhotoUnit.tsx', en: '/photo_unit', de: '/de/photo_unit' },
  { loc: '/zahnbox/', source: 'public/zahnbox/index.html', en: '/zahnbox/', de: '/de/zahnbox/' },
  { loc: '/de/zahnbox/', source: 'public/de/zahnbox/index.html', en: '/zahnbox/', de: '/de/zahnbox/' },
  { loc: '/n20_mini', source: 'src/content/n20.ts', en: '/n20_mini', de: '/de/n20_mini', images: ['/n20_mini/robot.jpg', '/n20_mini/top.jpg', '/n20_mini/underside.jpg', '/n20_mini/og.jpg'] },
  { loc: '/de/n20_mini', source: 'src/content/n20.ts', en: '/n20_mini', de: '/de/n20_mini', images: ['/n20_mini/robot.jpg', '/n20_mini/top.jpg', '/n20_mini/underside.jpg', '/n20_mini/og.jpg'] },
  { loc: '/klann-linkage', source: 'src/content/klann-linkage.ts', en: '/klann-linkage', de: '/de/klann-linkage', images: ['/n20_mini/linkage-poster.jpg', '/n20_mini/robot.jpg'] },
  { loc: '/de/klann-linkage', source: 'src/content/klann-linkage.ts', en: '/klann-linkage', de: '/de/klann-linkage', images: ['/n20_mini/linkage-poster.jpg', '/n20_mini/robot.jpg'] },
  { loc: '/n20-motor', source: 'src/content/n20-motor.ts', en: '/n20-motor', de: '/de/n20-motor', images: ['/n20_mini/underside.jpg'] },
  { loc: '/de/n20-motor', source: 'src/content/n20-motor.ts', en: '/n20-motor', de: '/de/n20-motor', images: ['/n20_mini/underside.jpg'] },
  { loc: '/datamoshing', source: 'src/content/datamoshing.ts', en: '/datamoshing', de: '/de/datamoshing' },
  { loc: '/de/datamoshing', source: 'src/content/datamoshing.de.ts', en: '/datamoshing', de: '/de/datamoshing' },
  { loc: '/how-to-datamosh', source: 'src/content/datamoshing.ts', en: '/how-to-datamosh', de: '/de/how-to-datamosh' },
  { loc: '/de/how-to-datamosh', source: 'src/content/datamoshing.de.ts', en: '/how-to-datamosh', de: '/de/how-to-datamosh' },
  // EN only
  { loc: '/ffmpeg-datamosh', source: 'src/content/ffmpeg-datamosh.ts', en: '/ffmpeg-datamosh' },
  { loc: '/datamoshing-tools', source: 'src/content/datamoshing.ts', en: '/datamoshing-tools' },
  // DE only
  { loc: '/ausstellung', source: 'src/pages/Ausstellung.tsx', de: '/ausstellung' },
]

function lastmod(file) {
  try {
    const d = execSync(`git log -1 --format=%cs -- "${file}"`, {
      cwd: root,
      stdio: ['pipe', 'pipe', 'ignore'],
    })
      .toString()
      .trim()
    if (d) return d
  } catch {
    /* not committed yet, use mtime */
  }
  try {
    return new Date(statSync(join(root, file)).mtime).toISOString().slice(0, 10)
  } catch {
    return new Date().toISOString().slice(0, 10)
  }
}

function urlEntry(p) {
  const alts = []
  if (p.en) alts.push(`    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${p.en}"/>`)
  if (p.de) alts.push(`    <xhtml:link rel="alternate" hreflang="de" href="${SITE}${p.de}"/>`)
  alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p.en ?? p.loc}"/>`)
  return ['  <url>', `    <loc>${SITE}${p.loc}</loc>`, `    <lastmod>${lastmod(p.source)}</lastmod>`, ...alts, ...(p.images ?? []).map((i) => `    <image:image><image:loc>${SITE}${i}</image:loc></image:image>`), '  </url>'].join('\n')
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map(urlEntry).join('\n')}
</urlset>
`

writeFileSync(join(root, 'public', 'sitemap.xml'), xml)
console.log(`generate-sitemap: wrote public/sitemap.xml (${pages.length} URLs)`)
