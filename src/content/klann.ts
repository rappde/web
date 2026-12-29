import type { Lang } from './types'

/* Klann Mini, /klann_mini and /de/klann_mini.
   Measured or counted on the real robot unless marked as calculated. */

export const MAKERWORLD = 'https://makerworld.com/de/models/3923993-klann-mini-walking-robot-with-one-n20-motor'
export const THINGIVERSE = 'https://www.thingiverse.com/thing:7460089'
export const LICENSE = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
export const ZIP = '/klann_mini/klann-mini-stl.zip'

/** file, how many, mesh shown in 3D ("!" = mirrored), name EN, name DE */
export const FILES: [string, number, string, string, string][] = [
  ['Foot_P_x2', 2, 'fu', 'Foot P', 'Fuß P'],
  ['Foot_Q_x2', 2, 'fu!', 'Foot Q', 'Fuß Q'],
  ['Coupler_P_x2', 2, 'koP', 'Coupler P', 'Koppel P'],
  ['Coupler_Q_x2', 2, 'koQ', 'Coupler Q', 'Koppel Q'],
  ['Rocker_upper_x4', 4, 'so', 'Upper rocker', 'Schwinge oben'],
  ['Rocker_lower_x4', 4, 'su', 'Lower rocker', 'Schwinge unten'],
  ['Side_wall_x2', 2, 'wand', 'Side wall', 'Seitenwand'],
  ['Motor_block_x1', 1, 'block', 'Motor block', 'Motorblock'],
  ['Motor_lid_x1', 1, 'deckel', 'Motor lid', 'Motordeckel'],
  ['Gear_24T_x1', 1, 'rad', 'Gear, 24 teeth', 'Zahnrad, 24 Zähne'],
  ['Pinion_12T_x1', 1, 'ritzel', 'Pinion, 12 teeth', 'Ritzel, 12 Zähne'],
  ['Crankshaft_x1', 1, 'kurbelL', 'Crankshaft', 'Kurbelwelle'],
  ['Crank_x1', 1, 'kurbelR', 'Crank', 'Kurbel'],
]

const en = {
  title: 'Klann Mini: 3D printed walking robot, one N20 motor, free STL',
  description:
    'Free STL files for a four legged walking robot driven by a single N20 motor. Klann linkage, 24 printed parts, 29 M3 screws, no supports, no code. Turn the motor in 3D, then print it.',
  motorAria: 'Motor speed in rpm, negative is backwards',
  stop: 'Stop',
  go: 'Run',
  sound: 'Sound',
  heroLead: 'A 3D printed walking robot with one motor. The STL files are free.',
  heroHint: 'The slider is the motor. Drag the robot to turn it.',
  download: 'Download all files',
  oneHead: 'The motor',
  oneText: 'The red parts are the whole drive. One N20 motor turns one axle, and both sides hang on it half a turn apart.',
  live: ['Right now it walks', 'cm per second.'],
  legLink: 'How the Klann linkage works',
  drawHead: 'Technical drawing',
  drawText: 'In millimetres. Length and height change while it walks.',
  mounts: 'The lid has two free M3 mounts for your own parts, 22.8 mm apart. Press two more nuts in from below and screw your part on from above. It can be up to 5.5 mm thick.',
  realAlt: 'Klann Mini, a 3D printed walking robot with a Klann linkage, walking across a metal table',
  play: 'Play',
  pause: 'Pause',
  printHead: 'Printing',
  printText: 'Any normal 3D printer can do this, without supports. All 24 parts fit on one 180 × 180 mm plate.',
  layer: 'Layer',
  of: 'of',
  printSpecs: [
    'PETG, 48 g, about 5.5 hours. PLA works too, but I don’t recommend it.',
    '0.4 mm nozzle, 0.2 mm layers, 4 walls, 40 % gyroid, brim on the feet, the large gear and the crankshaft.',
  ],
  buildHead: 'Building',
  need: 'You need',
  buy: [
    ['1', 'N20 gear motor', 'Any speed. The shaft has to be 3 mm thick with one flat side (D shaft) and 10 mm long.'],
    ['29', 'screws M3 × 10', 'Countersunk'],
    ['26', 'nuts M3', '2 more for the mounts on top'],
    ['48 g', 'PETG', ''],
  ],
  steps: [
    ['Nuts', 'Press them into the walls, the cranks and the motor block.'],
    ['Axle', 'Screw both walls to the block with the gear between them. Push the crankshaft through.'],
    ['Motor', 'Press the pinion onto the shaft, drop the motor in, screw the lid on.'],
    ['Legs', 'Build four legs. Screw heads face the body, nuts face out. Tighten until the joint moves without wobble.'],
    ['Hang them on', 'One P leg and one Q leg per side. They share one screw in the crank.'],
    ['Turn it by hand', 'One full round. If it runs free, connect power. Walks backwards? Swap the two wires.'],
  ],
  getHead: 'Download',
  zip: 'All 13 STL files as a ZIP',
  single: 'Single parts',
  licence: 'Free to print, change and share, not for sale.',
  credit: 'The leg mechanism was invented by Joe Klann. Robot by',
  made: 'Built one? Show me on',
  photoAlt: 'Klann Mini, 3D printed walking robot in speckled white PETG on a metal table',
  home: 'Demien Rapp',
}

const de: typeof en = {
  title: 'Klann Mini: Laufroboter aus dem 3D-Drucker, ein Motor, STL gratis',
  description:
    'Kostenlose STL-Dateien für einen vierbeinigen Laufroboter mit nur einem N20-Motor. Klann-Mechanik, 24 gedruckte Teile, 29 M3-Schrauben, ohne Stützen, ohne Code. In 3D ausprobieren, dann drucken.',
  motorAria: 'Motordrehzahl in Umdrehungen pro Minute, negativ ist rückwärts',
  stop: 'Stopp',
  go: 'Start',
  sound: 'Ton',
  heroLead: 'Ein Laufroboter aus dem 3D-Drucker mit einem Motor. Die STL-Dateien sind gratis.',
  heroHint: 'Der Regler ist der Motor. Zieh am Roboter, um ihn zu drehen.',
  download: 'Alle Dateien laden',
  oneHead: 'Der Motor',
  oneText: 'Rot ist der ganze Antrieb. Ein N20-Motor dreht eine Achse, an der beide Seiten hängen, um eine halbe Drehung versetzt.',
  live: ['Gerade läuft er', 'cm pro Sekunde.'],
  legLink: 'So funktioniert der Klann-Mechanismus (englisch)',
  drawHead: 'Technische Zeichnung',
  drawText: 'In Millimetern. Länge und Höhe ändern sich beim Laufen.',
  mounts: 'Im Deckel sind zwei freie M3-Plätze für eigene Anbauten, 22,8 mm auseinander. Zwei weitere Muttern von unten eindrücken und dein Teil von oben anschrauben. Es darf bis 5,5 mm dick sein.',
  realAlt: 'Klann Mini, ein Laufroboter aus dem 3D-Drucker mit Klann-Mechanismus, läuft über einen Metalltisch',
  play: 'Abspielen',
  pause: 'Pause',
  printHead: 'Drucken',
  printText: 'Das kann jeder normale 3D-Drucker, ohne Stützen. Alle 24 Teile passen auf eine Platte von 180 × 180 mm.',
  layer: 'Schicht',
  of: 'von',
  printSpecs: [
    'PETG, 48 g, etwa 5,5 Stunden. PLA geht auch, empfehle ich aber nicht.',
    'Düse 0,4 mm, Schichten 0,2 mm, 4 Wände, 40 % Gyroid, Brim an den Füßen, am großen Zahnrad und an der Kurbelwelle.',
  ],
  buildHead: 'Bauen',
  need: 'Du brauchst',
  buy: [
    ['1', 'N20-Getriebemotor', 'Drehzahl egal. Die Welle muss 3 mm dick, auf einer Seite abgeflacht (D-Welle) und 10 mm lang sein.'],
    ['29', 'Schrauben M3 × 10', 'Senkkopf'],
    ['26', 'Muttern M3', '2 mehr für die Anbauten oben'],
    ['48 g', 'PETG', ''],
  ],
  steps: [
    ['Muttern', 'In die Wände, die Kurbeln und den Motorblock drücken.'],
    ['Achse', 'Beide Wände an den Block schrauben, das Zahnrad dazwischen. Kurbelwelle durchschieben.'],
    ['Motor', 'Ritzel auf die Welle drücken, Motor einlegen, Deckel festschrauben.'],
    ['Beine', 'Vier Beine bauen. Schraubenköpfe zum Körper, Muttern nach außen. So fest, dass sich das Gelenk bewegt und nicht wackelt.'],
    ['Anhängen', 'Pro Seite ein P-Bein und ein Q-Bein. Sie teilen sich eine Schraube in der Kurbel.'],
    ['Von Hand drehen', 'Eine volle Runde. Läuft alles frei, kommt der Strom. Läuft er rückwärts? Die zwei Kabel tauschen.'],
  ],
  getHead: 'Download',
  zip: 'Alle 13 STL-Dateien als ZIP',
  single: 'Einzelne Teile',
  licence: 'Frei zum Drucken, Ändern und Teilen, nicht zum Verkaufen.',
  credit: 'Die Beinmechanik hat Joe Klann erfunden. Roboter von',
  made: 'Nachgebaut? Zeig ihn mir auf',
  photoAlt: 'Klann Mini, Laufroboter aus dem 3D-Drucker in weiß gesprenkeltem PETG auf einem Metalltisch',
  home: 'Demien Rapp',
}

export const klann: Record<Lang, typeof en> = { en, de }
