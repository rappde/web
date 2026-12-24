/* MOSH_UNIT page, EN + DE. New media: put the file in public/mosh/ and add
   an entry here. Without a src the page shows a placeholder. */

export const ITCH_USER = 'rappde'
export const ITCH_GAME = 'mosh-unit'
export const ITCH_URL = `https://${ITCH_USER}.itch.io/${ITCH_GAME}`

/* Empty id hides the tutorial section and its VideoObject. Don't use a
   placeholder id, that ships a dead link and a 404 poster.
   TODO: set the YouTube id, add public/assets/mosh-unit-tutorial.webp
   (1280x720) and fix the chapter timecodes (en + de). */
export const TUTORIAL_VIDEO_ID: string = ''
export const TUTORIAL_THUMB = '/assets/mosh-unit-tutorial.webp' // 1280x720, 16:9
export const TUTORIAL_DURATION_ISO = 'PT7M' // ~7 min, for VideoObject JSON-LD
export const TUTORIAL_UPLOAD_DATE = '2026-07-15' // first public date of the video

/* Used for the meta description and the JSON-LD. Keep public/llms.txt in
   sync by hand. No price in here. */
export const MOSH_DESCRIPTION =
  'MOSH_UNIT 2.0 is a datamosh editor for Windows. Drop in a clip, click an effect, watch it fall apart. No After Effects, no plugins, no subscription.'
export const MOSH_DESCRIPTION_DE =
  'MOSH_UNIT 2.0 ist ein Datamosh-Editor für Windows. Clip rein, Effekt anklicken, kaputt. Ohne After Effects, ohne Plugins, ohne Abo.'

export type MoshLang = 'en' | 'de'

export interface MoshEffect {
  id: string
  name: string
  blurb: string
  /** demo loop, H.264 MP4, e.g. "/mosh/moshunit-bloom-datamosh-demo.mp4" */
  video?: string
  /** smaller VP9 WebM of the same clip, offered before the MP4 */
  webm?: string
  /** poster still, shown until the first frame paints (no blank/black box) */
  poster?: string
}

export interface MoshScreenshot {
  id: string
  image?: string
  /** short public caption shown on the placeholder chip, e.g. "Main interface" */
  label: string
  alt: string
}

export interface MoshFaqItem {
  q: string
  a: string
}

export const TRAILER = { src: '/mosh/v2-trailer.mp4', poster: '/mosh/v2-trailer.jpg' }

export interface MoshUnitContent {
  lang: MoshLang
  htmlLang: string
  path: string
  meta: {
    title: string
    description: string
    ogTitle: string
    ogDescription: string
  }
  hero: {
    kicker: string
    tagline: string
    /** one short subhead line under the tagline (the single value prop) */
    intro: string
    ctaPrimary: string
    ctaSecondary: string
    /** small line beside the hero price, e.g. "one-time · Windows" */
    priceNote: string
    facts: string[]
  }
  trailer: { title: string; note: string }
  demo: {
    title: string
    lede: string
    /** label prefix on the stage strip, e.g. "Now playing" */
    nowPlaying: string
    /** short line above the under-demo buy button, e.g. "Like what you see?" */
    ctaLine: string
    stackedHint: string
    /** short line shown under the effect name while no demo video exists yet */
    comingSoon: string
    effects: MoshEffect[]
  }
  workflow: {
    title: string
    steps: { name: string; body: string }[]
  }
  features: {
    title: string
    items: { name: string; body: string }[]
  }
  screenshots: {
    title: string
    comingSoon: string
    items: MoshScreenshot[]
  }
  pricing: {
    title: string
    priceNow: string
    priceLater: string
    earlyLabel: string
    laterLabel: string
    bullets: string[]
    cta: string
    onItch: string
    requirements: string
  }
  faq: {
    title: string
    items: MoshFaqItem[]
  }
  /** links to the datamoshing articles */
  learn: {
    label: string
    links: { label: string; href: string }[]
  }
  /** tutorial video at the end of the page */
  tutorial: {
    title: string
    lede: string
    /** short runtime chip next to the heading, e.g. "7 min" */
    runtime: string
    /** small heading above the chapter list */
    chaptersLabel: string
    /** aria-label prefix for the poster play button */
    playLabel: string
    /** aria-label prefix for a chapter jump button */
    jumpLabel: string
    /** <noscript> link text */
    watchOnYouTube: string
    /** alt text for the self-hosted poster */
    thumbAlt: string
    /** timecodes are placeholders for now */
    chapters: { time: string; seconds: number; label: string }[]
  }
}

const effectsEn: MoshEffect[] = [
  {
    id: 'melt',
    name: 'MELT',
    blurb: 'A turtle swims through a city clip. Two clips, one broken cut.',
    video: '/mosh/v2-melt.mp4',
    poster: '/mosh/v2-melt.jpg',
  },
  {
    id: 'meltdown',
    name: 'MELTDOWN',
    blurb: 'A dandelion, but it gave up.',
    video: '/mosh/v2-meltdown.mp4',
    poster: '/mosh/v2-meltdown.jpg',
  },
  {
    id: 'bloom',
    name: 'BLOOM',
    blurb: 'The turtle keeps repeating its own movement.',
    video: '/mosh/v2-bloom.mp4',
    poster: '/mosh/v2-bloom.jpg',
  },
  {
    id: 'pixelsort',
    name: 'PIXEL SORT',
    blurb: 'Pixel sorting works stupidly well on waterfalls.',
    video: '/mosh/v2-pixelsort.mp4',
    poster: '/mosh/v2-pixelsort.jpg',
  },
  {
    id: 'timeslip',
    name: 'TIME SLIP',
    blurb: 'Every line of this picture is from a different moment.',
    video: '/mosh/v2-timeslip.mp4',
    poster: '/mosh/v2-timeslip.jpg',
  },
  {
    id: 'beat',
    name: 'ON THE BEAT',
    blurb: 'The video breaks on the beat.',
    video: '/mosh/v2-beat.mp4',
    poster: '/mosh/v2-beat.jpg',
  },
]

const effectsDe: MoshEffect[] = [
  {
    id: 'melt',
    name: 'MELT',
    blurb: 'Eine Schildkröte schwimmt durch eine Stadt. Zwei Clips, ein kaputter Schnitt.',
    video: '/mosh/v2-melt.mp4',
    poster: '/mosh/v2-melt.jpg',
  },
  {
    id: 'meltdown',
    name: 'MELTDOWN',
    blurb: 'Eine Pusteblume, die aufgegeben hat.',
    video: '/mosh/v2-meltdown.mp4',
    poster: '/mosh/v2-meltdown.jpg',
  },
  {
    id: 'bloom',
    name: 'BLOOM',
    blurb: 'Die Schildkröte wiederholt ständig ihre eigene Bewegung.',
    video: '/mosh/v2-bloom.mp4',
    poster: '/mosh/v2-bloom.jpg',
  },
  {
    id: 'pixelsort',
    name: 'PIXEL SORT',
    blurb: 'Pixel Sorting funktioniert an Wasserfällen erstaunlich gut.',
    video: '/mosh/v2-pixelsort.mp4',
    poster: '/mosh/v2-pixelsort.jpg',
  },
  {
    id: 'timeslip',
    name: 'TIME SLIP',
    blurb: 'Jede Zeile dieses Bildes stammt aus einem anderen Moment.',
    video: '/mosh/v2-timeslip.mp4',
    poster: '/mosh/v2-timeslip.jpg',
  },
  {
    id: 'beat',
    name: 'IM TAKT',
    blurb: 'Das Video bricht im Takt.',
    video: '/mosh/v2-beat.mp4',
    poster: '/mosh/v2-beat.jpg',
  },
]

export const moshUnit: Record<MoshLang, MoshUnitContent> = {
  en: {
    lang: 'en',
    htmlLang: 'en',
    path: '/mosh_unit',
    meta: {
      title: 'MOSH_UNIT · Video glitch tool for datamosh effects',
      description: MOSH_DESCRIPTION,
      ogTitle: 'MOSH_UNIT · Break videos. Create something new.',
      ogDescription:
        'Datamosh editor for Windows: drop in a clip, click an effect, export MP4. Offline, one-time purchase, by Demien Rapp.',
    },
    hero: {
      kicker: 'A tool by Demien Rapp',
      tagline: 'Break your videos on purpose.',
      intro:
        'Drop in a clip, click an effect, watch it fall apart. Every clip breaks differently. Version 2.0 is out, no After Effects, no plugins.',
      ctaPrimary: 'Get MOSH_UNIT · $7.99',
      ctaSecondary: 'Watch the trailer',
      priceNote: 'one-time · Windows',
      facts: ['One-time purchase', 'Works offline', 'No subscription'],
    },
    trailer: { title: 'Trailer', note: 'Flashing images. Footage: Pixabay.' },
    demo: {
      title: '13 effects and 4 ready-made looks',
      lede: 'Tap a clip to watch it. All made with MOSH_UNIT.',
      nowPlaying: 'Now playing',
      ctaLine: 'Now do it to your own footage.',
      stackedHint: 'Effects get really interesting when you stack them.',
      comingSoon: 'Demo clip coming soon',
      effects: effectsEn,
    },
    workflow: {
      title: 'Import. Click. Export.',
      steps: [
        { name: 'Import', body: 'Drag your clips onto the timeline.' },
        { name: 'Click', body: 'Click an effect or drag it onto a clip. Melt one clip into the next.' },
        { name: 'Export', body: 'Watch the result, then save an MP4.' },
      ],
    },
    features: {
      title: 'What it does',
      items: [
        { name: 'Real damage', body: 'Some effects really damage the video file and play whatever is left. It is a copy, your original stays fine.' },
        { name: 'See it first', body: 'You see the effects on your own clip before you pick one.' },
        { name: 'Melt clips', body: 'Melt one clip into the next.' },
        { name: 'Music and MP4', body: 'Glitches that hit with your music. Exports MP4, runs offline.' },
      ],
    },
    screenshots: {
      title: 'The app',
      comingSoon: 'Screenshot coming soon',
      items: [
        { id: 'melt', image: '/mosh/v2-shot-melt.jpg', label: 'Melt', alt: 'MOSH_UNIT 2.0 melting a city clip into a turtle clip on the timeline.' },
        { id: 'meltdown', image: '/mosh/v2-shot-meltdown.jpg', label: 'Meltdown', alt: 'MOSH_UNIT 2.0 with the Meltdown look on a dandelion.' },
        { id: 'bloom', image: '/mosh/v2-shot-bloom.jpg', label: 'Bloom', alt: 'MOSH_UNIT 2.0 with a bloom effect on a clip.' },
        { id: 'music', image: '/mosh/v2-shot-music.jpg', label: 'Music', alt: 'MOSH_UNIT 2.0 with a music track on the timeline.' },
        { id: 'pixelsort', image: '/mosh/v2-shot-pixelsort.jpg', label: 'Pixel sort', alt: 'MOSH_UNIT 2.0 pixel sorting a waterfall.' },
      ],
    },
    pricing: {
      title: 'One price. Yours forever.',
      priceNow: '$7.99',
      priceLater: '',
      earlyLabel: '',
      laterLabel: '',
      bullets: ['One-time purchase, no subscription', '13 effects and 4 ready-made looks', 'Works completely offline', 'Windows 10 / 11 (64-bit)'],
      cta: 'Get MOSH_UNIT · $7.99',
      onItch: 'on itch.io',
      requirements: 'Requires 64-bit Windows 10 or 11. FFmpeg is included, nothing else to install.',
    },
    faq: {
      title: 'Questions',
      items: [
        { q: 'Does MOSH_UNIT work offline?', a: 'Yes, completely. Everything renders locally on your machine. No account, no cloud, no upload.' },
        { q: 'Which systems are supported?', a: '64-bit Windows 10 and 11. FFmpeg ships with the download, so there is nothing else to install.' },
        { q: 'Is it beginner friendly?', a: 'Yes. Drop in a clip, click an effect, export.' },
        { q: 'Do old projects still open?', a: 'Yes. Projects from version 1 still open in 2.0.' },
        { q: 'Is this a subscription?', a: 'No. You pay once and keep the tool.' },
        { q: 'What can I create with it?', a: 'Music visuals, glitch edits for social media, VJ material, experimental film textures, intros, transitions. Anything where footage melting into itself looks right.' },
        { q: 'Does it use AI?', a: 'The effects use no AI model. They rework your own footage. AI helped write the code.' },
      ],
    },
    learn: {
      label: 'New to datamoshing?',
      links: [
        { label: 'What is datamoshing?', href: '/datamoshing' },
        { label: 'How to datamosh', href: '/how-to-datamosh' },
        { label: 'Tools compared', href: '/datamoshing-tools' },
      ],
    },
    tutorial: {
      title: 'Installation & usage',
      lede: 'A short walkthrough: about two minutes to install, then the tool in action. Jump straight to the demo with the chapters.',
      runtime: '7 min',
      chaptersLabel: 'Chapters',
      playLabel: 'Play tutorial video',
      jumpLabel: 'Jump to',
      watchOnYouTube: 'Watch the tutorial on YouTube',
      thumbAlt: 'MOSH_UNIT tutorial: install the Windows tool, then datamosh a first clip.',
      chapters: [
        { time: '00:00', seconds: 0, label: 'Download' },
        { time: '00:40', seconds: 40, label: 'Installation' },
        { time: '02:10', seconds: 130, label: 'Import your first clip' },
        { time: '02:50', seconds: 170, label: 'Draw an effect' },
        { time: '03:40', seconds: 220, label: 'Stack effects' },
        { time: '04:40', seconds: 280, label: 'Melt / transition' },
        { time: '05:30', seconds: 330, label: 'Export MP4' },
      ],
    },
  },

  de: {
    lang: 'de',
    htmlLang: 'de',
    path: '/de/mosh_unit',
    meta: {
      title: 'MOSH_UNIT · Video-Glitch-Tool für Datamosh-Effekte',
      description: MOSH_DESCRIPTION_DE,
      ogTitle: 'MOSH_UNIT · Break videos. Create something new.',
      ogDescription:
        'Datamosh-Editor für Windows: Clip rein, Effekt anklicken, MP4 exportieren. Offline, Einmalkauf, von Demien Rapp.',
    },
    hero: {
      kicker: 'Ein Tool von Demien Rapp',
      tagline: 'Mach deine Videos absichtlich kaputt.',
      intro:
        'Clip rein, Effekt anklicken, zusehen, wie er zerfällt. Jeder Clip bricht anders. Version 2.0 ist da, ohne After Effects, ohne Plugins.',
      ctaPrimary: 'MOSH_UNIT holen · $7.99',
      ctaSecondary: 'Trailer ansehen',
      priceNote: 'Einmalkauf · Windows',
      facts: ['Einmalkauf', 'Läuft offline', 'Kein Abo'],
    },
    trailer: { title: 'Trailer', note: 'Flackernde Bilder. Material: Pixabay.' },
    demo: {
      title: '13 Effekte und 4 fertige Looks',
      lede: 'Tipp einen Clip an. Alle mit MOSH_UNIT gemacht.',
      nowPlaying: 'Läuft gerade',
      ctaLine: 'Und jetzt mit deinem eigenen Material.',
      stackedHint: 'Richtig interessant wird es, wenn du Effekte stapelst.',
      comingSoon: 'Demo-Clip kommt bald',
      effects: effectsDe,
    },
    workflow: {
      title: 'Import. Klick. Export.',
      steps: [
        { name: 'Importieren', body: 'Clips auf die Timeline ziehen.' },
        { name: 'Anklicken', body: 'Effekt anklicken oder auf einen Clip ziehen. Clips ineinander schmelzen.' },
        { name: 'Exportieren', body: 'Ergebnis ansehen, dann als MP4 speichern.' },
      ],
    },
    features: {
      title: 'Was es kann',
      items: [
        { name: 'Echter Schaden', body: 'Manche Effekte beschädigen die Videodatei wirklich und spielen ab, was übrig ist. Es ist eine Kopie, dein Original bleibt heil.' },
        { name: 'Erst sehen', body: 'Du siehst die Effekte auf deinem eigenen Clip, bevor du einen wählst.' },
        { name: 'Clips schmelzen', body: 'Ein Clip schmilzt in den nächsten.' },
        { name: 'Musik und MP4', body: 'Glitches im Takt deiner Musik. Exportiert MP4, läuft offline.' },
      ],
    },
    screenshots: {
      title: 'Die App',
      comingSoon: 'Screenshot kommt bald',
      items: [
        { id: 'melt', image: '/mosh/v2-shot-melt.jpg', label: 'Melt', alt: 'MOSH_UNIT 2.0 schmilzt auf der Timeline einen Stadt-Clip in einen Schildkröten-Clip.' },
        { id: 'meltdown', image: '/mosh/v2-shot-meltdown.jpg', label: 'Meltdown', alt: 'MOSH_UNIT 2.0 mit dem Look Meltdown auf einer Pusteblume.' },
        { id: 'bloom', image: '/mosh/v2-shot-bloom.jpg', label: 'Bloom', alt: 'MOSH_UNIT 2.0 mit einem Bloom-Effekt auf einem Clip.' },
        { id: 'music', image: '/mosh/v2-shot-music.jpg', label: 'Musik', alt: 'MOSH_UNIT 2.0 mit einer Musikspur auf der Timeline.' },
        { id: 'pixelsort', image: '/mosh/v2-shot-pixelsort.jpg', label: 'Pixel Sort', alt: 'MOSH_UNIT 2.0 beim Pixel Sorting eines Wasserfalls.' },
      ],
    },
    pricing: {
      title: 'Ein Preis. Für immer deins.',
      priceNow: '$7.99',
      priceLater: '',
      earlyLabel: '',
      laterLabel: '',
      bullets: ['Einmalkauf, kein Abo', '13 Effekte und 4 fertige Looks', 'Läuft komplett offline', 'Windows 10 / 11 (64-Bit)'],
      cta: 'MOSH_UNIT holen · $7.99',
      onItch: 'auf itch.io',
      requirements: 'Braucht 64-Bit Windows 10 oder 11. FFmpeg liegt bei, sonst muss nichts installiert werden.',
    },
    faq: {
      title: 'Fragen',
      items: [
        { q: 'Läuft MOSH_UNIT offline?', a: 'Ja, komplett. Alles rendert lokal auf deinem Rechner. Kein Konto, keine Cloud, kein Upload.' },
        { q: 'Welche Systeme werden unterstützt?', a: '64-Bit Windows 10 und 11. FFmpeg liegt dem Download bei, es muss nichts weiter installiert werden.' },
        { q: 'Ist es einsteigerfreundlich?', a: 'Ja. Clip rein, Effekt anklicken, exportieren.' },
        { q: 'Gehen alte Projekte noch auf?', a: 'Ja. Projekte aus Version 1 öffnen auch in 2.0.' },
        { q: 'Ist das ein Abo?', a: 'Nein. Einmal zahlen, Tool behalten.' },
        { q: 'Was kann ich damit machen?', a: 'Musikvisuals, Glitch-Edits für Social Media, VJ-Material, experimentelle Filmtexturen, Intros, Übergänge. Alles, wo schmelzendes Material richtig aussieht.' },
        { q: 'Nutzt es KI?', a: 'Die Effekte nutzen kein KI-Modell. Sie verarbeiten dein eigenes Material. Beim Code hat KI geholfen.' },
      ],
    },
    learn: {
      label: 'Neu bei Datamoshing?',
      links: [
        { label: 'Was ist Datamoshing?', href: '/datamoshing' },
        { label: 'How to datamosh', href: '/how-to-datamosh' },
        { label: 'Tools im Vergleich', href: '/datamoshing-tools' },
      ],
    },
    tutorial: {
      title: 'Installation & Benutzung',
      lede: 'Ein kurzer Durchlauf: rund zwei Minuten Installation, danach das Tool in Aktion. Mit den Kapiteln direkt zum Demo-Teil springen.',
      runtime: '7 Min',
      chaptersLabel: 'Kapitel',
      playLabel: 'Tutorial-Video abspielen',
      jumpLabel: 'Springe zu',
      watchOnYouTube: 'Tutorial auf YouTube ansehen',
      thumbAlt: 'MOSH_UNIT-Tutorial: das Windows-Tool installieren, dann den ersten Clip datamoshen.',
      chapters: [
        { time: '00:00', seconds: 0, label: 'Download' },
        { time: '00:40', seconds: 40, label: 'Installation' },
        { time: '02:10', seconds: 130, label: 'Erste Datei moshen' },
        { time: '02:50', seconds: 170, label: 'Effekt aufmalen' },
        { time: '03:40', seconds: 220, label: 'Effekte stapeln' },
        { time: '04:40', seconds: 280, label: 'Melt / Übergang' },
        { time: '05:30', seconds: 330, label: 'MP4 exportieren' },
      ],
    },
  },
}
