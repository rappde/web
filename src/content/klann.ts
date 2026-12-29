import type { Lang } from './types'

/* Klann Mini, /klann_mini and /de/klann_mini.
   Measured or counted on the real robot unless marked as calculated. */

export const MAKERWORLD = 'https://makerworld.com/de/models/3923993-klann-mini-walking-robot-with-one-n20-motor'
export const THINGIVERSE = 'https://www.thingiverse.com/thing:7460089'
export const LICENSE = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
export const ZIP = '/klann_mini/klann-mini-stl.zip'

/** file, how many, name EN, name DE */
export const FILES: [string, number, string, string][] = [
  ['Foot_P_x2', 2, 'Foot P', 'Fuß P'],
  ['Foot_Q_x2', 2, 'Foot Q', 'Fuß Q'],
  ['Coupler_P_x2', 2, 'Coupler P', 'Koppel P'],
  ['Coupler_Q_x2', 2, 'Coupler Q', 'Koppel Q'],
  ['Rocker_upper_x4', 4, 'Upper rocker', 'Schwinge oben'],
  ['Rocker_lower_x4', 4, 'Lower rocker', 'Schwinge unten'],
  ['Side_wall_x2', 2, 'Side wall', 'Seitenwand'],
  ['Motor_block_x1', 1, 'Motor block', 'Motorblock'],
  ['Motor_lid_x1', 1, 'Motor lid', 'Motordeckel'],
  ['Gear_24T_x1', 1, 'Gear, 24 teeth', 'Zahnrad, 24 Zähne'],
  ['Pinion_12T_x1', 1, 'Pinion, 12 teeth', 'Ritzel, 12 Zähne'],
  ['Crankshaft_x1', 1, 'Crankshaft', 'Kurbelwelle'],
  ['Crank_x1', 1, 'Crank', 'Kurbel'],
]

const en = {
  title: 'Klann Mini: 3D printed walking robot, one N20 motor, free STL',
  description:
    'Free STL files for a four legged walking robot driven by a single N20 motor. Klann linkage, 24 printed parts, 29 M3 screws, no supports, no code. Turn the motor in 3D, then print it.',
  motorAria: 'Motor speed in rpm, negative is backwards',
  stop: 'Stop',
  go: 'Run',
  sound: 'Sound',
  back: 'Back',
  next: 'Next',
  download: 'STL files',
  say: {
    walk: 'One motor makes it walk.',
    xray: 'The red parts are the whole drive.',
    draw: 'Two free M3 mounts on top, for your own parts.',
    print: 'Any printer can do it, without supports.',
  },
  steps: [
    'Press the nuts into the walls, the cranks and the motor block.',
    'Screw both walls to the block, the gear in between. Push the crankshaft through.',
    'Press the pinion onto the motor, drop it in, screw the lid on.',
    'Build four legs. Screw heads face the body, nuts face out.',
    'Hang one P leg and one Q leg on each side. They share a screw.',
    'Turn it by hand. If it runs free, connect power.',
  ],
  buildHead: 'Building',
  realAlt: 'Klann Mini, a 3D printed walking robot with a Klann linkage, walking across a metal table',
  photoAlt: 'Klann Mini, 3D printed walking robot in speckled white PETG on a metal table',
  lead: 'A 3D printed walking robot with a Klann linkage and one motor. The STL files are free.',
  legLink: 'How the Klann linkage works',
  facts: [
    ['Size', '94 × 78 × 55 mm'],
    ['Motor', 'N20, any speed, D shaft 3 mm thick and 10 mm long'],
    ['Screws', '29 M3 × 10, countersunk'],
    ['Nuts', '26 M3, 2 more for the mounts on top'],
    ['Material', '48 g PETG. PLA works, I don’t recommend it.'],
    ['Print', '24 parts on one 180 × 180 mm plate, about 5.5 hours'],
    ['Settings', '0.4 mm nozzle, 0.2 mm layers, 4 walls, 40 % gyroid, brim on feet, large gear and crankshaft'],
    ['Mounts', '22.8 mm apart, for parts up to 5.5 mm thick'],
  ],
  zip: 'All 13 STL files',
  single: 'Single parts',
  licence: 'Free to print, change and share, not for sale.',
  credit: 'The leg mechanism was invented by Joe Klann.',
  made: 'Built one? Show me on',
  home: 'All works',
  privacy: 'Privacy',
}

const de: typeof en = {
  title: 'Klann Mini: Laufroboter aus dem 3D-Drucker, ein Motor, STL gratis',
  description:
    'Kostenlose STL-Dateien für einen vierbeinigen Laufroboter mit nur einem N20-Motor. Klann-Mechanik, 24 gedruckte Teile, 29 M3-Schrauben, ohne Stützen, ohne Code. In 3D ausprobieren, dann drucken.',
  motorAria: 'Motordrehzahl in Umdrehungen pro Minute, negativ ist rückwärts',
  stop: 'Stopp',
  go: 'Start',
  sound: 'Ton',
  back: 'Zurück',
  next: 'Weiter',
  download: 'STL-Dateien',
  say: {
    walk: 'Ein Motor bringt ihn zum Laufen.',
    xray: 'Rot ist der ganze Antrieb.',
    draw: 'Oben sind zwei M3-Plätze frei, für eigene Anbauten.',
    print: 'Das kann jeder Drucker, ohne Stützen.',
  },
  steps: [
    'Muttern in die Wände, die Kurbeln und den Motorblock drücken.',
    'Beide Wände an den Block schrauben, das Zahnrad dazwischen. Kurbelwelle durchschieben.',
    'Ritzel auf den Motor drücken, einlegen, Deckel festschrauben.',
    'Vier Beine bauen. Schraubenköpfe zum Körper, Muttern nach außen.',
    'Pro Seite ein P-Bein und ein Q-Bein anhängen. Sie teilen sich eine Schraube.',
    'Von Hand drehen. Läuft alles frei, kommt der Strom.',
  ],
  buildHead: 'Bauen',
  realAlt: 'Klann Mini, ein Laufroboter aus dem 3D-Drucker mit Klann-Mechanismus, läuft über einen Metalltisch',
  photoAlt: 'Klann Mini, Laufroboter aus dem 3D-Drucker in weiß gesprenkeltem PETG auf einem Metalltisch',
  lead: 'Ein Laufroboter aus dem 3D-Drucker mit Klann-Mechanismus und einem Motor. Die STL-Dateien sind gratis.',
  legLink: 'So funktioniert der Klann-Mechanismus (englisch)',
  facts: [
    ['Größe', '94 × 78 × 55 mm'],
    ['Motor', 'N20, Drehzahl egal, D-Welle 3 mm dick und 10 mm lang'],
    ['Schrauben', '29 M3 × 10, Senkkopf'],
    ['Muttern', '26 M3, 2 mehr für die Anbauten oben'],
    ['Material', '48 g PETG. PLA geht, empfehle ich nicht.'],
    ['Druck', '24 Teile auf einer Platte von 180 × 180 mm, etwa 5,5 Stunden'],
    ['Werte', 'Düse 0,4 mm, Schichten 0,2 mm, 4 Wände, 40 % Gyroid, Brim an Füßen, großem Zahnrad und Kurbelwelle'],
    ['Anbauten', '22,8 mm Abstand, Teile bis 5,5 mm dick'],
  ],
  zip: 'Alle 13 STL-Dateien',
  single: 'Einzelne Teile',
  licence: 'Frei zum Drucken, Ändern und Teilen, nicht zum Verkaufen.',
  credit: 'Die Beinmechanik hat Joe Klann erfunden.',
  made: 'Nachgebaut? Zeig ihn mir auf',
  home: 'Alle Arbeiten',
  privacy: 'Datenschutz',
}

export const klann: Record<Lang, typeof en> = { en, de }
