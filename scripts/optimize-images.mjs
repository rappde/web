/* image-masters/ (not in git) -> progressive JPEGs in public/images.
   mozjpeg came out smaller than WebP on these photos. npm run optimize:images */
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const masters = join(root, 'image-masters')
const out = join(root, 'public', 'images')

// [masterFile (in image-masters/), outputBasename (matches the work slug), maxWidth, { crop?, rotate? }]
const jobs = [
  ['k21_banner_als_gesamt_digital.png', 'ein-viertel-banner', 2000],
  ['k21_halle.jpg', 'ein-viertel-halle', 1600],
  ['k21_seite.jpg', 'ein-viertel-seite', 1600],
  ['k21_publikum.jpg', 'ein-viertel-publikum', 1600],
  ['sdb_cover.jpg', 'soiree-de-brioche', 1600],
  ['2491_cover.jpg', 'uncut-2025', 1400],
  ['soundwalk_NET02392-2.jpg', 'soundwalk-qr-7', 2000],
  ['soundwalk_NET02410-2.jpg', 'soundwalk-hoeren', 1600],
  ['soundwalk_NET02369-2.jpg', 'soundwalk-qr-5', 1600],
  ['soundwalk_NET02338-2.jpg', 'soundwalk-boden', 1600],
  ['soundwalk_NET02295-2.jpg', 'soundwalk-programm', 1600],
  ['soundwalk_NET02305-2.jpg', 'soundwalk-rundgang', 1600],
  ['gefuehle_4930.jpg', 'gefuehle', 2000, { crop: { left: 0, top: 1180, width: 3024, height: 2016 } }],
  ['IMG_0215.JPG', 'gefuehle-wir-sehen-rot', 1600],
  ['IMG_0208.JPG', 'gefuehle-plakat-strasse', 1600],
  ['IMG_0211.JPG', 'gefuehle-plakat', 1600],
  ['IMG_0210.JPG', 'gefuehle-zine', 1600],
  ['IMG_0248.JPG', 'gefuehle-zine-seite', 1600, { rotate: 0 }], // EXIF orientation is wrong here,
  ['mine.jpg', 'mine', 1800],
  ['mine_robotdonesilver.jpg', 'mine-silber', 1600],
  ['mine_robotinprocess.jpg', 'mine-prozess', 1600],
  ['knisternder-bahnhof.jpg', 'knisternder-bahnhof', 1400],
  ['photo-unit_front.jpg', 'photo-unit', 1600],
  ['photo-unit_prints.jpg', 'photo-unit-prints', 1600],
  ['photo-unit_button.jpg', 'photo-unit-button', 1600],
  ['uncut-2026_buehne.jpg', 'uncut-2026', 1600],
  ['uncut-2026_installation.jpg', 'uncut-2026-installation', 1600],
  ['x_block-2.jpg', 'x-block-2', 1600],
  ['fragmente-titel.jpg', 'fragmente-titel', 2000], // title picture on the home page
  ['portrait_glitch.webp', 'demien-portrait-glitch', 2000], // opening picture on phones
]

// FRAGMENTE poster: portrait, capped at 1200 px height (848 px wide)
jobs.push(['fragmente-plakat.webp', 'fragmente-plakat', 848])

for (const [src, base, maxWidth, { crop, rotate } = {}] of jobs) {
  const input = join(masters, src)

  // rotate() without angle applies the EXIF orientation of upright camera shots
  const img = sharp(input).rotate(rotate)
  if (crop) img.extract(crop)
  await img
    .resize({ width: maxWidth, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toFile(join(out, `${base}.jpg`))

  const meta = await sharp(input).metadata()
  console.log(`${base}: ${meta.width}×${meta.height} → ${base}.jpg`)
}

// share card: mine photo, centre-cropped to 1200×630
await sharp(join(masters, 'mine.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 84, mozjpeg: true, progressive: true })
  .toFile(join(root, 'public', 'og-image.jpg'))
console.log('og-image: mine.jpg → public/og-image.jpg (1200×630)')

// FRAGMENTE share card: bottom of the poster (title, place, date), 1200×630
await sharp(join(masters, 'fragmente-plakat.webp'))
  .extract({ left: 0, top: 1250, width: 1414, height: 742 })
  .resize(1200, 630, { fit: 'cover' })
  .jpeg({ quality: 84, mozjpeg: true, progressive: true })
  .toFile(join(root, 'public', 'fragmente-og.jpg'))
console.log('fragmente-og: fragmente-plakat.webp → public/fragmente-og.jpg (1200×630)')
