/* Datamoshing articles in English, German in datamoshing.de.ts.
   Price change: grep for 7.99 here as well. */

import type { Lang } from './types'

// with timezone offset, Google rejects date-only values in Article dates
export const LAST_UPDATED = '2026-12-30T00:00:00+01:00' // feeds Article dateModified
const PUBLISHED = '2026-07-11T00:00:00+02:00'

export interface GeoTable {
  head: string[]
  rows: string[][]
}
export interface GeoStep {
  name: string
  text: string
}
export interface GeoLink {
  label: string
  href: string
}
export interface GeoClip {
  poster: string
  /** silent video, without it the poster stays a picture */
  video?: string
  alt: string
}
export interface GeoFaq {
  q: string
  a: string
}
export type GeoBlock =
  | { kind: 'h'; text: string }
  | { kind: 'p'; text: string }
  /** a word and what it means, optionally as a link */
  | { kind: 'facts'; facts: { name: string; text: string; href?: string }[] }
  | { kind: 'list'; items: string[] }
  /** shell commands, each with a line on what it does */
  | { kind: 'commands'; commands: { text: string; code: string }[] }
  | { kind: 'table'; table: GeoTable }
  | { kind: 'clip'; clip: GeoClip }
  | { kind: 'faq' }

/** One column of the page, `wide` lets it run over two or three. */
export interface GeoColumn {
  wide?: 2 | 3
  blocks: GeoBlock[]
}
export interface GeoHowTo {
  name: string
  description: string
  steps: GeoStep[]
}
export interface GeoBreadcrumb {
  name: string
  path: string
}
export interface GeoPageContent {
  /** English if missing */
  lang?: Lang
  path: string
  /** both addresses if the page exists in both languages, feeds hreflang */
  paths?: Record<Lang, string>
  /** share image, 1200 x 630, falls back to the site image */
  image?: string
  /** Article headline for JSON-LD */
  headline: string
  meta: { title: string; description: string; ogTitle: string; ogDescription: string }
  h1: string
  /** width of the h1 in em at letter-spacing -.03em, so that it fills two columns */
  em: number
  /** clip behind the title, or the moving drawing of the leg */
  stage: GeoClip | 'leg'
  /** the direct answer, next to the title */
  tldr: string
  /** the one button */
  go: GeoLink
  datePublished: string
  dateModified: string
  breadcrumb: GeoBreadcrumb[]
  columns: GeoColumn[]
  /** shown where a column has the block 'faq', also feeds the JSON-LD */
  faq?: GeoFaq[]
  howTo?: GeoHowTo
  related: GeoLink[]
}

const relDatamoshing: GeoLink = { label: 'What is datamoshing?', href: '/datamoshing' }
const relHowTo: GeoLink = { label: 'How to datamosh', href: '/how-to-datamosh' }
const relTools: GeoLink = { label: 'Datamoshing tools', href: '/datamoshing-tools' }
const relFfmpeg: GeoLink = { label: 'FFmpeg datamosh', href: '/ffmpeg-datamosh' }
const mosh: GeoLink = { label: 'MOSH_UNIT', href: '/mosh_unit' }

export const MELT: GeoClip = { poster: '/mosh/v2-melt.jpg', video: '/mosh/v2-melt.mp4', alt: 'Datamosh melt: a turtle swims through a city at night, two clips joined by a broken cut' }
export const BLOOM: GeoClip = { poster: '/mosh/v2-bloom.jpg', video: '/mosh/v2-bloom.mp4', alt: 'Datamosh bloom: a turtle keeps repeating its own movement and smears over the sea floor' }
export const BEAT: GeoClip = { poster: '/mosh/v2-beat.jpg', video: '/mosh/v2-beat.mp4', alt: 'A city at night, the picture breaks into blocks and streaks' }
const SORT: GeoClip = { poster: '/mosh/v2-pixelsort.jpg', video: '/mosh/v2-pixelsort.mp4', alt: 'A waterfall pulled into long vertical streaks of pixels' }

/* /datamoshing */
const datamoshing: GeoPageContent = {
  path: '/datamoshing',
  paths: { en: '/datamoshing', de: '/de/datamoshing' },
  headline: 'What is datamoshing?',
  meta: {
    title: 'Datamoshing: what the effect is and how to make it, free too',
    description:
      'What datamoshing is, shown on moving clips: the melt, the bloom and the frames behind them. Plus the free and paid tools that make the datamosh effect.',
    ogTitle: 'What is datamoshing?',
    ogDescription: 'Datamoshing explained in short: the melt, the bloom, the frames behind them and the tools that do it.',
  },
  h1: 'Datamoshing',
  em: 5.73,
  stage: BEAT,
  tldr: 'Datamoshing is a video glitch: you break the data of a compressed video on purpose, and one shot melts into the next.',
  go: { label: 'How to do it', href: '/how-to-datamosh' },
  datePublished: PUBLISHED,
  dateModified: LAST_UPDATED,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'What is datamoshing?', path: '/datamoshing' },
  ],
  columns: [
    {
      blocks: [
        { kind: 'clip', clip: MELT },
        { kind: 'h', text: 'Melt' },
        { kind: 'p', text: 'The first picture of the new shot is missing. Its movement pushes the old picture around until the new one shows through.' },
      ],
    },
    {
      blocks: [
        { kind: 'clip', clip: BLOOM },
        { kind: 'h', text: 'Bloom' },
        { kind: 'p', text: 'One piece of movement repeats again and again and spreads across the picture.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'How does datamoshing work?' },
        { kind: 'p', text: 'A video file stores only a few full pictures. In between it stores just what moves. Damage that data and the movement lands on the wrong picture.' },
        {
          kind: 'facts',
          facts: [
            { name: 'I-frame', text: 'A full picture. Remove it for a melt.' },
            { name: 'P-frame', text: 'Only the change since the last frame. Repeat it for a bloom.' },
            { name: 'B-frame', text: 'The change between past and future frames. Rarely used.' },
          ],
        },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'What do you need?' },
        { kind: 'p', text: 'A short clip with a lot of movement: a pan, someone walking, water. A still shot barely reacts. MP4, MOV and AVI all work, and 4K is not needed.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Which tools can datamosh?' },
        {
          kind: 'facts',
          facts: [
            { name: 'MOSH_UNIT', href: '/mosh_unit', text: 'My Windows app. Click an effect, export an MP4. $7.99.' },
            { name: 'Avidemux', href: 'https://avidemux.sourceforge.net/', text: 'Free. You delete keyframes by hand.' },
            { name: 'FFmpeg', href: '/ffmpeg-datamosh', text: 'Free. Commands to copy, for melt and bloom.' },
            { name: 'Supermosh', href: 'https://supermosh.github.io/', text: 'Free, runs in the browser.' },
            { name: 'After Effects', href: 'https://www.adobe.com/products/aftereffects.html', text: 'Subscription, plus a plugin or manual work.' },
          ],
        },
      ],
    },
    { blocks: [{ kind: 'h', text: 'Questions' }, { kind: 'faq' }] },
  ],
  faq: [
    { q: 'Does datamoshing use AI?', a: 'No. Every pixel comes from your own footage, only moved to the wrong place by the video codec.' },
    { q: 'Do I need After Effects to datamosh?', a: 'No. Avidemux, FFmpeg and Supermosh are free, and MOSH_UNIT runs on its own.' },
    { q: 'Is it datamoshing or data moshing?', a: 'Both are used and mean the same. Datamoshing in one word is more common.' },
    { q: 'Is AVI byte manipulation real datamoshing?', a: 'Yes. Instead of cutting frames in an editor you change the bytes of the compressed AVI file. The decoder smears the movement in the same way. MOSH_UNIT works like this.' },
    { q: 'Is datamoshing the same as glitch art?', a: 'It is one part of it, the part about video compression. Glitch art also covers databending of images, pixel sorting and signal errors.' },
  ],
  related: [relHowTo, relFfmpeg, relTools, mosh],
}

/* /how-to-datamosh */
// used for the page and the HowTo JSON-LD
const moshSteps: GeoStep[] = [
  { name: 'Drag a video onto the timeline', text: 'MP4, MOV, AVI, MKV and WebM work, nothing to convert first.' },
  { name: 'Click an effect', text: 'There are 13 effects and 4 ready-made looks. You see them on your own clip before you pick one.' },
  { name: 'Export an MP4', text: 'Add music first if you like, or melt one clip into the next.' },
]
export const SHOTS: GeoClip[] = [
  { poster: '/mosh/v2-shot-melt.jpg', alt: 'MOSH_UNIT with several clips on the timeline' },
  { poster: '/mosh/v2-shot-bloom.jpg', alt: 'MOSH_UNIT with the bloom effect on a clip of a turtle' },
  { poster: '/mosh/v2-shot-music.jpg', alt: 'MOSH_UNIT with a music track under the clips' },
]

const howToDatamosh: GeoPageContent = {
  path: '/how-to-datamosh',
  paths: { en: '/how-to-datamosh', de: '/de/how-to-datamosh' },
  headline: 'How to datamosh a video',
  meta: {
    title: 'How to datamosh a video, step by step, free or with one click',
    description:
      'How to datamosh a video: the fast way with MOSH_UNIT (import, click, export), and the free manual way with Avidemux or ffmpeg. Numbered steps, no jargon.',
    ogTitle: 'How to datamosh a video',
    ogDescription: 'The fast way with MOSH_UNIT and the free manual route, side by side.',
  },
  h1: 'How to datamosh',
  em: 7.49,
  stage: BLOOM,
  tldr: 'The fast way to datamosh a video takes three steps in MOSH_UNIT, for $7.99 on Windows. The free way is by hand, with FFmpeg or Avidemux.',
  go: mosh,
  datePublished: PUBLISHED,
  dateModified: LAST_UPDATED,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'What is datamoshing?', path: '/datamoshing' },
    { name: 'How to datamosh', path: '/how-to-datamosh' },
  ],
  howTo: {
    name: 'How to datamosh a video with MOSH_UNIT',
    description: 'Datamosh any clip on Windows in three steps, without After Effects and without plugins.',
    steps: moshSteps,
  },
  columns: [
    ...moshSteps.map((step, i): GeoColumn => ({
      blocks: [
        { kind: 'clip', clip: SHOTS[i] },
        { kind: 'h', text: `${i + 1}. ${step.name}` },
        { kind: 'p', text: step.text },
      ],
    })),
    {
      wide: 2,
      blocks: [
        { kind: 'h', text: 'Free, with FFmpeg' },
        { kind: 'p', text: 'Take a video with a hard cut in it and call it clip.mp4. These three commands melt the shots together. The result has no sound.' },
        {
          // tested 2026-12-30 with ffmpeg 8.1.2 (gyan.dev full build) on four cuts, in bash, PowerShell and cmd
          kind: 'commands',
          commands: [
            { text: 'Convert to Xvid. It puts a keyframe at every cut.', code: 'ffmpeg -i clip.mp4 -an -c:v libxvid -q:v 3 -g 600 clip.avi' },
            { text: 'Drop every keyframe except the first.', code: `ffmpeg -i clip.avi -c copy -bsf:v "noise=drop='key*gt(n,0)'" melt.avi` },
            { text: 'Save the damage as a normal MP4.', code: 'ffmpeg -i melt.avi -c:v libx264 -pix_fmt yuv420p melt.mp4' },
          ],
        },
        { kind: 'p', text: 'Tested with FFmpeg 8.1 on Windows, full build from gyan.dev. If it says "Unknown encoder", your build comes without Xvid.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Free, with Avidemux' },
        {
          kind: 'list',
          items: [
            'Convert your clip to Xvid in an AVI, with long gaps between keyframes.',
            'Switch to copy mode.',
            'For a melt, delete the I-frames. For a bloom, repeat P-frames.',
            'Save it, then convert it to MP4.',
          ],
        },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'If it does not work' },
        {
          kind: 'facts',
          facts: [
            { name: 'Looks clean', text: 'The codec put the I-frame back in when saving. Stay in copy mode all the way.' },
            { name: 'Barely reacts', text: 'Take a clip with more movement.' },
            { name: 'Bloom', href: '/ffmpeg-datamosh', text: 'The commands for it are on the FFmpeg page.' },
            { name: 'Many clips', text: 'Put the FFmpeg commands in a script and run it on a whole folder.' },
            { name: 'After Effects', text: 'Works with a paid plugin or a lot of manual work.' },
          ],
        },
      ],
    },
    {
      wide: 2,
      blocks: [
        { kind: 'h', text: 'Fast or free' },
        {
          kind: 'table',
          table: {
            head: ['', 'MOSH_UNIT', 'By hand'],
            rows: [
              ['Cost', '$7.99, once', 'Free'],
              ['First result', 'Minutes', 'Minutes with FFmpeg, longer in Avidemux'],
              ['You need', 'A click', 'Codecs or commands'],
              ['Control', '13 effects, 4 looks', 'Full'],
            ],
          },
        },
      ],
    },
  ],
  related: [relDatamoshing, relFfmpeg, relTools, mosh],
}

/* /datamoshing-tools */
const datamoshingTools: GeoPageContent = {
  path: '/datamoshing-tools',
  headline: 'Datamoshing tools compared',
  meta: {
    title: 'Datamoshing tools compared: free and paid software (2026)',
    description:
      'Six datamoshing tools side by side: Avidemux, FFmpeg, FFglitch and Supermosh for free, MOSH_UNIT and After Effects for money. Price, system, how they work.',
    ogTitle: 'Datamoshing tools compared',
    ogDescription: 'Four free ones, two paid ones, on price, system and how they work.',
  },
  h1: 'Datamoshing tools',
  em: 8.06,
  stage: SORT,
  tldr: 'Six datamoshing tools compared. Four are free. MOSH_UNIT is mine, the quick one on Windows.',
  go: mosh,
  datePublished: PUBLISHED,
  dateModified: LAST_UPDATED,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'What is datamoshing?', path: '/datamoshing' },
    { name: 'Datamoshing tools', path: '/datamoshing-tools' },
  ],
  columns: [
    {
      wide: 3,
      blocks: [
        {
          kind: 'table',
          table: {
            head: ['', 'Price', 'Runs on', 'How it works', 'Effects'],
            rows: [
              ['MOSH_UNIT', '$7.99, once', 'Windows 10 and 11', 'Click an effect', '13 effects, 4 looks'],
              ['Avidemux', 'Free', 'Windows, macOS, Linux', 'Delete keyframes by hand', 'Melt and bloom'],
              ['FFmpeg', 'Free', 'Windows, macOS, Linux', 'Type commands', 'Melt and bloom'],
              ['Supermosh', 'Free', 'Browser', 'Edit in the web page', 'Reorders frames'],
              ['FFglitch', 'Free', 'Windows, macOS, Linux', 'Commands and scripts', 'Anything you can script'],
              ['After Effects', 'Subscription', 'Windows, macOS', 'Plugin or layers and keyframes', 'Depends on the plugin'],
            ],
          },
        },
      ],
    },
    {
      wide: 2,
      blocks: [
        { kind: 'h', text: 'Which datamoshing tool should you use?' },
        {
          kind: 'facts',
          facts: [
            { name: 'MOSH_UNIT', href: '/mosh_unit', text: 'You want the look quickly on Windows. I built it because doing it by hand took too long.' },
            { name: 'Avidemux', href: 'https://avidemux.sourceforge.net/', text: 'You want it free and do not mind trial and error.' },
            { name: 'FFmpeg', href: '/ffmpeg-datamosh', text: 'You like the command line or have many clips.' },
            { name: 'Supermosh', href: 'https://supermosh.github.io/', text: 'You do not want to install anything.' },
            { name: 'FFglitch', href: 'https://ffglitch.org/', text: 'You can write scripts and want to change the video data itself.' },
            { name: 'After Effects', href: 'https://www.adobe.com/products/aftereffects.html', text: 'You already work in it every day.' },
          ],
        },
      ],
    },
    { blocks: [{ kind: 'h', text: 'Questions' }, { kind: 'faq' }] },
  ],
  faq: [
    { q: 'Is there a free datamosh app for Windows?', a: 'Yes. Avidemux, FFmpeg and FFglitch are free on Windows, and Supermosh runs free in the browser. The first three need more technical work than an app made for it.' },
    { q: 'What formats does MOSH_UNIT support?', a: 'MP4, MOV, AVI, MKV, WebM and more. It exports MP4 and keeps your audio.' },
    { q: 'Does MOSH_UNIT run on Mac or Linux?', a: 'No, only on 64-bit Windows 10 and 11.' },
    { q: 'How much does MOSH_UNIT cost?', a: '$7.99, once. No subscription.' },
  ],
  related: [relDatamoshing, relHowTo, relFfmpeg, mosh],
}

export const geoPages = {
  datamoshing,
  howToDatamosh,
  datamoshingTools,
} satisfies Record<string, GeoPageContent>
