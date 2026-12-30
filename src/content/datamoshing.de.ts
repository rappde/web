import { BEAT, BLOOM, LAST_UPDATED, MELT, SHOTS, type GeoColumn, type GeoLink, type GeoPageContent, type GeoStep } from './datamoshing'

/* German versions of /datamoshing and /how-to-datamosh. Commands and prices have
   to match datamoshing.ts. */

const PUBLISHED = '2026-12-30T00:00:00+01:00'
const mosh: GeoLink = { label: 'MOSH_UNIT', href: '/de/mosh_unit' }
const relTools: GeoLink = { label: 'Tools im Vergleich (englisch)', href: '/datamoshing-tools' }
const relFfmpeg: GeoLink = { label: 'Alle FFmpeg-Befehle (englisch)', href: '/ffmpeg-datamosh' }

export const datamoshingDe: GeoPageContent = {
  lang: 'de',
  path: '/de/datamoshing',
  paths: { en: '/datamoshing', de: '/de/datamoshing' },
  headline: 'Was ist Datamoshing?',
  meta: {
    title: 'Was ist Datamoshing? Effekt einfach erklärt, mit Anleitung',
    description:
      'Datamoshing einfach erklärt: Wie Videos ineinander schmelzen, was I-Frames und P-Frames damit zu tun haben und mit welchen Programmen es geht, auch kostenlos.',
    ogTitle: 'Was ist Datamoshing?',
    ogDescription: 'Melt, Bloom, die Bilder dahinter und die Programme, die es können.',
  },
  h1: 'Datamoshing',
  em: 5.73,
  stage: { ...BEAT, alt: 'Eine Stadt bei Nacht, das Bild zerfällt in Blöcke und Streifen' },
  tldr: 'Datamoshing ist ein Videofehler mit Absicht: Du beschädigst die Daten eines komprimierten Videos, und ein Bild schmilzt ins nächste.',
  go: { label: 'So geht es', href: '/de/how-to-datamosh' },
  datePublished: PUBLISHED,
  dateModified: LAST_UPDATED,
  breadcrumb: [
    { name: 'Startseite', path: '/de' },
    { name: 'Was ist Datamoshing?', path: '/de/datamoshing' },
  ],
  columns: [
    {
      blocks: [
        { kind: 'clip', clip: { ...MELT, alt: 'Melt: Eine Schildkröte schwimmt durch eine Stadt bei Nacht' } },
        { kind: 'h', text: 'Melt' },
        { kind: 'p', text: 'Das erste Bild der neuen Szene fehlt. Ihre Bewegung schiebt das alte Bild herum, bis das neue durchkommt.' },
      ],
    },
    {
      blocks: [
        { kind: 'clip', clip: { ...BLOOM, alt: 'Bloom: Eine Schildkröte wiederholt ihre Bewegung und verschmiert über den Meeresboden' } },
        { kind: 'h', text: 'Bloom' },
        { kind: 'p', text: 'Ein Stück Bewegung wiederholt sich immer wieder und breitet sich über das Bild aus.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Wie funktioniert das?' },
        { kind: 'p', text: 'Ein Video speichert nur wenige ganze Bilder. Dazwischen speichert es nur, was sich bewegt. Beschädigst du diese Daten, landet die Bewegung auf dem falschen Bild.' },
        {
          kind: 'facts',
          facts: [
            { name: 'I-Frame', text: 'Ein ganzes Bild. Weglassen gibt einen Melt.' },
            { name: 'P-Frame', text: 'Nur die Änderung zum Bild davor. Wiederholen gibt einen Bloom.' },
            { name: 'B-Frame', text: 'Die Änderung zwischen vorher und nachher. Selten benutzt.' },
          ],
        },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Was brauchst du?' },
        { kind: 'p', text: 'Einen kurzen Clip mit viel Bewegung: ein Schwenk, jemand der läuft, Wasser. Ein ruhiges Bild reagiert kaum. MP4, MOV und AVI gehen, 4K ist nicht nötig.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Womit geht es?' },
        {
          kind: 'facts',
          facts: [
            { name: 'FFmpeg', href: '/de/how-to-datamosh', text: 'Kostenlos. Drei Befehle zum Kopieren.' },
            { name: 'Avidemux', href: 'https://avidemux.sourceforge.net/', text: 'Kostenlos. Du löschst Keyframes von Hand.' },
            { name: 'Supermosh', href: 'https://supermosh.github.io/', text: 'Kostenlos, läuft im Browser.' },
            { name: 'MOSH_UNIT', href: '/de/mosh_unit', text: 'Mein Programm für Windows. Effekt anklicken, MP4 speichern. 7,99 $.' },
          ],
        },
      ],
    },
    { blocks: [{ kind: 'h', text: 'Fragen' }, { kind: 'faq' }] },
  ],
  faq: [
    { q: 'Ist das KI?', a: 'Nein. Jeder Bildpunkt kommt aus deinem eigenen Video und landet nur an der falschen Stelle.' },
    { q: 'Brauche ich After Effects?', a: 'Nein. FFmpeg, Avidemux und Supermosh sind kostenlos, und MOSH_UNIT läuft allein.' },
    { q: 'Ist Datamoshing dasselbe wie Glitch Art?', a: 'Es ist ein Teil davon, der mit der Videokompression. Zu Glitch Art gehören auch kaputte Bilddateien, Pixel Sorting und Signalfehler.' },
  ],
  related: [{ label: 'Anleitung', href: '/de/how-to-datamosh' }, relTools, mosh],
}

const steps: GeoStep[] = [
  { name: 'Video auf die Zeitleiste ziehen', text: 'MP4, MOV, AVI, MKV und WebM gehen, ohne vorher umzuwandeln.' },
  { name: 'Effekt anklicken', text: 'Es gibt 13 Effekte und 4 fertige Looks. Du siehst sie an deinem eigenen Clip, bevor du dich entscheidest.' },
  { name: 'Als MP4 speichern', text: 'Vorher kannst du Musik dazulegen oder einen Clip in den nächsten schmelzen.' },
]
const ALT = ['MOSH_UNIT mit mehreren Clips auf der Zeitleiste', 'MOSH_UNIT mit dem Bloom-Effekt auf einem Clip mit Schildkröte', 'MOSH_UNIT mit Musikspur unter den Clips']

export const howToDatamoshDe: GeoPageContent = {
  lang: 'de',
  path: '/de/how-to-datamosh',
  paths: { en: '/how-to-datamosh', de: '/de/how-to-datamosh' },
  headline: 'Datamoshing Anleitung',
  meta: {
    title: 'Datamoshing Anleitung: kostenlos mit FFmpeg oder per Klick',
    description:
      'Videos datamoshen, Schritt für Schritt: kostenlos mit drei getesteten FFmpeg-Befehlen oder Avidemux, oder schnell mit MOSH_UNIT für Windows.',
    ogTitle: 'Datamoshing Anleitung',
    ogDescription: 'Kostenlos mit drei FFmpeg-Befehlen oder schnell per Klick.',
  },
  h1: 'Video datamoshen',
  em: 8.15,
  stage: { ...BLOOM, alt: 'Bloom: Eine Schildkröte wiederholt ihre Bewegung und verschmiert über den Meeresboden' },
  tldr: 'Kostenlos geht es mit drei Befehlen in FFmpeg. Schneller geht es mit MOSH_UNIT, drei Schritte, 7,99 $, für Windows.',
  go: mosh,
  datePublished: PUBLISHED,
  dateModified: LAST_UPDATED,
  breadcrumb: [
    { name: 'Startseite', path: '/de' },
    { name: 'Was ist Datamoshing?', path: '/de/datamoshing' },
    { name: 'Anleitung', path: '/de/how-to-datamosh' },
  ],
  howTo: {
    name: 'Ein Video mit MOSH_UNIT datamoshen',
    description: 'Jeden Clip unter Windows in drei Schritten datamoshen, ohne After Effects und ohne Plugins.',
    steps,
  },
  columns: [
    {
      wide: 2,
      blocks: [
        { kind: 'h', text: 'Kostenlos, mit FFmpeg' },
        { kind: 'p', text: 'Nimm ein Video mit einem harten Schnitt und nenne es clip.mp4. Diese drei Befehle lassen die Szenen ineinander schmelzen. Das Ergebnis hat keinen Ton.' },
        {
          kind: 'commands',
          commands: [
            { text: 'In Xvid umwandeln. Das setzt an jeden Schnitt ein ganzes Bild.', code: 'ffmpeg -i clip.mp4 -an -c:v libxvid -q:v 3 -g 600 clip.avi' },
            { text: 'Alle ganzen Bilder außer dem ersten weglassen.', code: `ffmpeg -i clip.avi -c copy -bsf:v "noise=drop='key*gt(n,0)'" melt.avi` },
            { text: 'Den Schaden als normales MP4 speichern.', code: 'ffmpeg -i melt.avi -c:v libx264 -pix_fmt yuv420p melt.mp4' },
          ],
        },
        { kind: 'p', text: 'Getestet mit FFmpeg 8.1 unter Windows, volle Version von gyan.dev. Steht da "Unknown encoder", fehlt deiner Version Xvid.' },
      ],
    },
    {
      blocks: [
        { kind: 'clip', clip: { poster: '/mosh/ffmpeg-melt.jpg', video: '/mosh/ffmpeg-melt.mp4', alt: 'Ein laufender Roboter schiebt sich durch ein Bild mit Disketten' } },
        { kind: 'p', text: 'Das kam aus genau diesen drei Befehlen.' },
      ],
    },
    ...steps.map((step, i): GeoColumn => ({
      blocks: [
        { kind: 'clip', clip: { ...SHOTS[i], alt: ALT[i] } },
        { kind: 'h', text: `${i + 1}. ${step.name}` },
        { kind: 'p', text: step.text },
      ],
    })),
    {
      blocks: [
        { kind: 'h', text: 'Kostenlos, mit Avidemux' },
        {
          kind: 'list',
          items: [
            'Clip in Xvid als AVI umwandeln, mit großem Abstand zwischen den Keyframes.',
            'Auf Kopieren stellen.',
            'Für einen Melt die I-Frames löschen. Für einen Bloom P-Frames wiederholen.',
            'Speichern, dann in MP4 umwandeln.',
          ],
        },
      ],
    },
    {
      wide: 2,
      blocks: [
        { kind: 'h', text: 'Wenn es nicht klappt' },
        {
          kind: 'facts',
          facts: [
            { name: 'Bild bleibt sauber', text: 'Beim Speichern kam das ganze Bild wieder rein. Bis zum Schluss nur kopieren, nicht neu berechnen.' },
            { name: 'Kaum Wirkung', text: 'Nimm einen Clip mit mehr Bewegung.' },
            { name: 'Viele Clips', text: 'Schreib die FFmpeg-Befehle in ein Skript und lass es über den ganzen Ordner laufen.' },
          ],
        },
      ],
    },
  ],
  related: [{ label: 'Was ist Datamoshing?', href: '/de/datamoshing' }, relFfmpeg, relTools, mosh],
}
