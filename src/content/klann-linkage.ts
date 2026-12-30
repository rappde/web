import type { GeoPageContent } from './datamoshing'
import type { Lang } from './types'

/* /klann-linkage and /de/klann-linkage. Numbers come from components/klann/linkage.ts,
   the same geometry as the printed parts. */

const DATE = '2026-12-29T00:00:00+01:00'

const PATHS = { en: '/klann-linkage', de: '/de/klann-linkage' }

const en: GeoPageContent = {
  path: PATHS.en,
  paths: PATHS,
  image: '/n20_mini/og.jpg',
  headline: 'Klann linkage: how the walking mechanism works, dimensions and a robot to print',
  meta: {
    title: 'Klann linkage: how the walking mechanism works, dimensions, STL',
    description:
      'How the Klann linkage (Klann mechanism) turns a motor into steps: moving drawing, dimensions in mm, sources, and a free 3D printed walking robot to build.',
    ogTitle: 'Klann linkage: how it works, with dimensions',
    ogDescription: 'How six bars turn a spinning motor into a step, with dimensions that walk and free STL files.',
  },
  h1: 'Klann linkage',
  em: 5.82,
  stage: 'leg',
  tldr: 'The Klann linkage is a leg made of bars. It turns a spinning motor into steps, without sensors and without code. Joe Klann developed it in 1994.',
  go: { label: 'N20 Mini', href: '/n20_mini' },
  datePublished: DATE,
  dateModified: '2026-12-30T00:00:00+01:00',
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'N20 Mini', path: '/n20_mini' },
    { name: 'Klann linkage', path: '/klann-linkage' },
  ],
  columns: [
    {
      blocks: [
        { kind: 'clip', clip: { poster: '/n20_mini/walking-poster.jpg', video: '/n20_mini/walking.mp4', alt: 'The N20 Mini, a 3D printed robot with four Klann legs and one motor, walks over a metal table' } },
        { kind: 'p', text: 'The N20 Mini walks on four Klann legs and one motor. The files are free.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'How it works' },
        { kind: 'p', text: 'The motor only turns the crank. The other bars follow.' },
        {
          kind: 'facts',
          facts: [
            { name: 'Crank', text: 'Turns in a circle and pulls the coupler along.' },
            { name: 'Lower rocker', text: 'Holds the coupler, so its far end draws a loop.' },
            { name: 'Upper rocker', text: 'Holds the top of the foot and tilts it.' },
            { name: 'Foot', text: 'Runs flat along the ground, lifts and swings forward.' },
          ],
        },
        { kind: 'p', text: 'Each leg is in the air for about half a turn. A second leg carries the robot during that time, so the legs come in pairs.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Dimensions that walk' },
        {
          kind: 'table',
          table: {
            head: ['', 'mm', '× crank'],
            rows: [
              ['Crank', '7.0', '1.00'],
              ['Lower rocker', '9.4', '1.34'],
              ['Upper rocker', '14.3', '2.04'],
              ['Coupler, crank to bend', '16.1', '2.30'],
              ['Coupler, bend to foot', '11.6', '1.66'],
              ['Foot, coupler to top', '23.4', '3.34'],
              ['Foot, coupler to tip', '20.4', '2.91'],
            ],
          },
        },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Fixed points' },
        {
          kind: 'table',
          table: {
            head: ['From the crank axle', 'mm left', 'mm up'],
            rows: [
              ['Upper rocker', '6.72', '15.69'],
              ['Lower rocker', '15.63', '−5.10'],
            ],
          },
        },
        { kind: 'p', text: 'These are the lengths of the N20 Mini. One turn of the crank moves it about 46 mm. For a bigger leg, scale every number by the same factor.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Klann or Jansen' },
        { kind: 'p', text: 'A Klann leg has 6 links, counting the frame. The Jansen leg from Theo Jansen’s Strandbeest has 8.' },
        { kind: 'h', text: 'Sources' },
        {
          kind: 'facts',
          facts: [
            { name: 'Patent', href: 'https://patents.google.com/patent/US6260862B1/en', text: 'Walking device, US 6,260,862 B1, Joseph C. Klann.' },
            { name: 'Klann', href: 'https://en.wikipedia.org/wiki/Klann_linkage', text: 'Wikipedia. The year 1994, links per leg.' },
            { name: 'Jansen', href: 'https://en.wikipedia.org/wiki/Jansen%27s_linkage', text: 'Wikipedia. The Strandbeest and its leg.' },
          ],
        },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Questions' },
        { kind: 'faq' },
      ],
    },
  ],
  faq: [
    { q: 'How many legs does a Klann walker need?', a: 'The N20 Mini walks on four, because every foot is a wide bar that reaches under the belly. With small round feet it would need more.' },
    { q: 'Can one motor drive all the legs?', a: 'Yes. In the N20 Mini one motor turns one crankshaft, and two legs share each crank.' },
    { q: 'Can a robot with one motor steer?', a: 'No, it only walks forward and backward. To turn it needs a second motor.' },
    { q: 'Is the Klann linkage patented?', a: 'It was. The US patent was granted in 2001 and has expired. This is not legal advice.' },
  ],
  related: [
    { label: 'N20 Mini', href: '/n20_mini' },
    { label: 'N20 motor, dimensions', href: '/n20-motor' },
    { label: 'mine, a bigger walking robot', href: '/#mine' },
  ],
}

const de: GeoPageContent = {
  lang: 'de',
  path: PATHS.de,
  paths: PATHS,
  image: '/n20_mini/og.jpg',
  headline: 'Klann-Mechanismus: So läuft er, mit Maßen und einem Roboter zum Drucken',
  meta: {
    title: 'Klann-Mechanismus: Funktion, Maße in mm und STL gratis',
    description:
      'Wie der Klann-Mechanismus aus einem Motor Schritte macht: bewegte Zeichnung, Maße in mm, Quellen und ein kostenloser Laufroboter für den 3D-Drucker.',
    ogTitle: 'Klann-Mechanismus: So läuft er, mit Maßen',
    ogDescription: 'Wie aus einer Drehung ein Schritt wird, mit Maßen, die laufen, und STL-Dateien gratis.',
  },
  h1: 'Klann-Mechanismus',
  em: 9,
  stage: 'leg',
  tldr: 'Der Klann-Mechanismus ist ein Bein aus Stangen. Er macht aus einem drehenden Motor Schritte, ohne Sensoren und ohne Code. Joe Klann hat ihn 1994 entwickelt.',
  go: { label: 'N20 Mini', href: '/de/n20_mini' },
  datePublished: '2026-12-30T00:00:00+01:00',
  dateModified: '2026-12-30T00:00:00+01:00',
  breadcrumb: [
    { name: 'Startseite', path: '/de' },
    { name: 'N20 Mini', path: '/de/n20_mini' },
    { name: 'Klann-Mechanismus', path: PATHS.de },
  ],
  columns: [
    {
      blocks: [
        { kind: 'clip', clip: { poster: '/n20_mini/walking-poster.jpg', video: '/n20_mini/walking.mp4', alt: 'Der N20 Mini, ein gedruckter Roboter mit vier Klann-Beinen und einem Motor, läuft über einen Metalltisch' } },
        { kind: 'p', text: 'Der N20 Mini läuft auf vier Klann-Beinen mit einem Motor. Die Dateien sind kostenlos.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'So funktioniert es' },
        { kind: 'p', text: 'Der Motor dreht nur die Kurbel. Die anderen Stangen folgen.' },
        {
          kind: 'facts',
          facts: [
            { name: 'Kurbel', text: 'Dreht sich im Kreis und zieht die Koppel mit.' },
            { name: 'Untere Schwinge', text: 'Hält die Koppel, sodass ihr Ende eine Schleife zeichnet.' },
            { name: 'Obere Schwinge', text: 'Hält den Fuß oben und kippt ihn.' },
            { name: 'Fuß', text: 'Fährt flach am Boden entlang, hebt ab und schwingt nach vorn.' },
          ],
        },
        { kind: 'p', text: 'Jedes Bein ist etwa eine halbe Umdrehung in der Luft. So lange trägt ein zweites den Roboter, deshalb kommen die Beine paarweise.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Maße, die laufen' },
        {
          kind: 'table',
          table: {
            head: ['', 'mm', '× Kurbel'],
            rows: [
              ['Kurbel', '7,0', '1,00'],
              ['Untere Schwinge', '9,4', '1,34'],
              ['Obere Schwinge', '14,3', '2,04'],
              ['Koppel, Kurbel bis Knick', '16,1', '2,30'],
              ['Koppel, Knick bis Fuß', '11,6', '1,66'],
              ['Fuß, Koppel bis oben', '23,4', '3,34'],
              ['Fuß, Koppel bis Spitze', '20,4', '2,91'],
            ],
          },
        },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Feste Punkte' },
        {
          kind: 'table',
          table: {
            head: ['Von der Kurbelachse', 'mm links', 'mm hoch'],
            rows: [
              ['Obere Schwinge', '6,72', '15,69'],
              ['Untere Schwinge', '15,63', '−5,10'],
            ],
          },
        },
        { kind: 'p', text: 'Das sind die Längen vom N20 Mini. Eine Umdrehung der Kurbel bringt ihn etwa 46 mm weiter. Für ein größeres Bein alle Zahlen mit demselben Faktor malnehmen.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Klann oder Jansen' },
        { kind: 'p', text: 'Ein Klann-Bein hat 6 Glieder, der Rahmen zählt mit. Das Jansen-Bein aus Theo Jansens Strandbeest hat 8.' },
        { kind: 'h', text: 'Quellen' },
        {
          kind: 'facts',
          facts: [
            { name: 'Patent', href: 'https://patents.google.com/patent/US6260862B1/en', text: 'Walking device, US 6,260,862 B1, Joseph C. Klann.' },
            { name: 'Klann', href: 'https://en.wikipedia.org/wiki/Klann_linkage', text: 'Wikipedia, englisch. Das Jahr 1994, Glieder pro Bein.' },
            { name: 'Jansen', href: 'https://en.wikipedia.org/wiki/Jansen%27s_linkage', text: 'Wikipedia, englisch. Das Strandbeest und sein Bein.' },
          ],
        },
      ],
    },
    { blocks: [{ kind: 'h', text: 'Fragen' }, { kind: 'faq' }] },
  ],
  faq: [
    { q: 'Wie viele Beine braucht so ein Roboter?', a: 'Der N20 Mini läuft auf vier, weil jeder Fuß eine breite Stange ist, die bis unter den Bauch reicht. Mit kleinen runden Füßen bräuchte er mehr.' },
    { q: 'Kann ein Motor alle Beine antreiben?', a: 'Ja. Im N20 Mini dreht ein Motor eine Kurbelwelle, und je zwei Beine teilen sich eine Kurbel.' },
    { q: 'Kann er mit einem Motor lenken?', a: 'Nein, er läuft nur vor und zurück. Zum Lenken braucht er einen zweiten Motor.' },
    { q: 'Ist der Klann-Mechanismus patentiert?', a: 'Er war es. Das US-Patent wurde 2001 erteilt und ist abgelaufen. Das ist keine Rechtsberatung.' },
  ],
  related: [
    { label: 'N20 Mini', href: '/de/n20_mini' },
    { label: 'N20-Motor, Maße', href: '/de/n20-motor' },
    { label: 'mine, ein größerer Laufroboter', href: '/de#mine' },
  ],
}

export const klannLinkage: Record<Lang, GeoPageContent> = { en, de }
