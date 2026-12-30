import type { GeoPageContent } from './datamoshing'
import type { Lang } from './types'

/* /n20-motor and /de/n20-motor. Numbers from modell.py of the N20 Mini and the
   printed fit test of 2026-12-25. The walking speed is calculated. */

const DATE = '2026-12-30T00:00:00+01:00'
const PATHS = { en: '/n20-motor', de: '/de/n20-motor' }

const en: GeoPageContent = {
  path: PATHS.en,
  paths: PATHS,
  image: '/n20_mini/og.jpg',
  headline: 'N20 motor: dimensions and fits for 3D printing',
  meta: {
    title: 'N20 motor dimensions and shaft fit for 3D printing',
    description:
      'N20 gear motor dimensions in mm, the D shaft hole that holds without glue, and a motor pocket that fits. Taken from a printed robot that walks.',
    ogTitle: 'N20 motor: dimensions and fits for 3D printing',
    ogDescription: 'Shaft hole, pocket and gears in mm, from a printed robot that walks.',
  },
  h1: 'N20 motor',
  em: 4.62,
  stage: { poster: '/n20_mini/underside.jpg', alt: 'Underside of the N20 Mini: a printed gear on the crankshaft, driven by an N20 motor' },
  tldr: 'An N20 is a small gear motor, 12 × 10 mm, with a 3 mm D shaft. These are the numbers that fit in my printed robot.',
  go: { label: 'The robot, free STL', href: '/n20_mini' },
  datePublished: DATE,
  dateModified: DATE,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'N20 Mini', path: '/n20_mini' },
    { name: 'N20 motor', path: PATHS.en },
  ],
  columns: [
    {
      blocks: [
        { kind: 'h', text: 'The motor' },
        {
          kind: 'table',
          table: {
            head: ['', 'mm'],
            rows: [
              ['Width × height', '12 × 10'],
              ['Length without shaft', '26'],
              ['Shaft, round', '3.0'],
              ['Shaft, over the flat', '2.44'],
              ['Shaft length', '10'],
            ],
          },
        },
        { kind: 'p', text: 'Length and flat change from seller to seller. Measure yours before you print.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'The printed part' },
        {
          kind: 'table',
          table: {
            head: ['', 'mm'],
            rows: [
              ['Pocket, width', '12.4'],
              ['Pocket, length', '26.3'],
              ['Slot for the shaft', '7.4'],
              ['Shaft hole, round', '3.2'],
              ['Shaft hole, over the flat', '2.64'],
            ],
          },
        },
        { kind: 'p', text: 'PETG, 0.4 mm nozzle, 0.2 mm layers.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'The shaft hole' },
        { kind: 'p', text: 'I printed the pinion with 0.1, 0.2 and 0.3 mm of play. 0.2 won: it goes on with a push and holds without glue.' },
        { kind: 'p', text: 'Every printer is a bit different. Print the three small pinions first, then the big part.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Holding it' },
        { kind: 'p', text: 'The motor lies in a pocket and a lid is screwed on top with M3. So the tiny M1.6 threads in the gearbox are not needed.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Gears that work' },
        {
          kind: 'facts',
          facts: [
            { name: 'Pinion', text: '12 teeth, module 1.' },
            { name: 'Big gear', text: '24 teeth, module 1.' },
            { name: 'Distance', text: '18 mm between the axles.' },
            { name: 'Speed', text: 'Half of the motor. At 100 rpm the robot walks about 4 cm per second, calculated.' },
          ],
        },
      ],
    },
    { blocks: [{ kind: 'h', text: 'Questions' }, { kind: 'faq' }] },
  ],
  faq: [
    { q: 'How do I turn an N20 the other way round?', a: 'Swap the two wires.' },
    { q: 'Which speed should I buy?', a: 'For a small walking robot 100 rpm works. A slower one has more force, a faster one has less.' },
    { q: 'Does the pinion need glue?', a: 'Not in my robot. The flat side of the shaft carries the force.' },
  ],
  related: [
    { label: 'N20 Mini', href: '/n20_mini' },
    { label: 'Klann linkage', href: '/klann-linkage' },
  ],
}

const de: GeoPageContent = {
  lang: 'de',
  path: PATHS.de,
  paths: PATHS,
  image: '/n20_mini/og.jpg',
  headline: 'N20-Motor: Maße und Passungen für den 3D-Druck',
  meta: {
    title: 'N20-Motor: Maße und Passung der D-Welle für den 3D-Druck',
    description:
      'Maße vom N20-Getriebemotor in mm, das Loch für die D-Welle, das ohne Kleber hält, und eine Tasche, die passt. Aus einem gedruckten Roboter, der läuft.',
    ogTitle: 'N20-Motor: Maße und Passungen für den 3D-Druck',
    ogDescription: 'Wellenloch, Tasche und Zahnräder in mm, aus einem gedruckten Roboter, der läuft.',
  },
  h1: 'N20-Motor',
  em: 4.83,
  stage: { poster: '/n20_mini/underside.jpg', alt: 'Unterseite vom N20 Mini: ein gedrucktes Zahnrad auf der Kurbelwelle, angetrieben von einem N20-Motor' },
  tldr: 'Der N20 ist ein kleiner Getriebemotor, 12 × 10 mm, mit 3 mm dicker D-Welle. Mit diesen Maßen passt er in meinen gedruckten Roboter.',
  go: { label: 'Zum Roboter, STL gratis', href: '/de/n20_mini' },
  datePublished: DATE,
  dateModified: DATE,
  breadcrumb: [
    { name: 'Startseite', path: '/de' },
    { name: 'N20 Mini', path: '/de/n20_mini' },
    { name: 'N20-Motor', path: PATHS.de },
  ],
  columns: [
    {
      blocks: [
        { kind: 'h', text: 'Der Motor' },
        {
          kind: 'table',
          table: {
            head: ['', 'mm'],
            rows: [
              ['Breite × Höhe', '12 × 10'],
              ['Länge ohne Welle', '26'],
              ['Welle, rund', '3,0'],
              ['Welle, über die flache Seite', '2,44'],
              ['Länge der Welle', '10'],
            ],
          },
        },
        { kind: 'p', text: 'Länge und flache Seite sind je nach Händler anders. Miss deinen nach, bevor du druckst.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Das gedruckte Teil' },
        {
          kind: 'table',
          table: {
            head: ['', 'mm'],
            rows: [
              ['Tasche, Breite', '12,4'],
              ['Tasche, Länge', '26,3'],
              ['Schlitz für die Welle', '7,4'],
              ['Wellenloch, rund', '3,2'],
              ['Wellenloch, über die flache Seite', '2,64'],
            ],
          },
        },
        { kind: 'p', text: 'PETG, Düse 0,4 mm, Schichten 0,2 mm.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Das Wellenloch' },
        { kind: 'p', text: 'Ich habe das Ritzel mit 0,1, 0,2 und 0,3 mm Spiel gedruckt. 0,2 hat gewonnen: Es lässt sich aufdrücken und hält ohne Kleber.' },
        { kind: 'p', text: 'Jeder Drucker ist etwas anders. Druck erst die drei kleinen Ritzel, dann das große Teil.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Befestigen' },
        { kind: 'p', text: 'Der Motor liegt in einer Tasche, darüber kommt ein Deckel mit M3-Schrauben. So braucht es die winzigen M1,6-Gewinde im Getriebe nicht.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'Zahnräder, die laufen' },
        {
          kind: 'facts',
          facts: [
            { name: 'Ritzel', text: '12 Zähne, Modul 1.' },
            { name: 'Großes Rad', text: '24 Zähne, Modul 1.' },
            { name: 'Abstand', text: '18 mm zwischen den Achsen.' },
            { name: 'Tempo', text: 'Halb so schnell wie der Motor. Mit 100 U/min läuft der Roboter etwa 4 cm pro Sekunde, gerechnet.' },
          ],
        },
      ],
    },
    { blocks: [{ kind: 'h', text: 'Fragen' }, { kind: 'faq' }] },
  ],
  faq: [
    { q: 'Wie drehe ich die Richtung um?', a: 'Die beiden Kabel tauschen.' },
    { q: 'Welche Drehzahl soll ich kaufen?', a: 'Für einen kleinen Laufroboter passen 100 U/min. Langsamer heißt mehr Kraft, schneller weniger.' },
    { q: 'Muss das Ritzel geklebt werden?', a: 'Bei meinem Roboter nicht. Die flache Seite der Welle nimmt die Kraft auf.' },
  ],
  related: [
    { label: 'N20 Mini', href: '/de/n20_mini' },
    { label: 'Klann-Mechanismus', href: '/de/klann-linkage' },
  ],
}

export const n20Motor: Record<Lang, GeoPageContent> = { en, de }
