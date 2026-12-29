import type { GeoPageContent } from './datamoshing'
import { MAKERWORLD, THINGIVERSE } from './klann'

/* /klann-linkage, English only. Numbers come from components/klann/linkage.ts,
   the same geometry as the printed parts. */

const DATE = '2026-12-29T00:00:00+01:00'

export const klannLinkage: GeoPageContent = {
  path: '/klann-linkage',
  image: '/klann_mini/og.jpg',
  headline: 'Klann linkage: how the walking mechanism works, dimensions and a robot to print',
  meta: {
    title: 'Klann linkage: how the walking mechanism works, dimensions, STL',
    description:
      'How the Klann linkage (Klann mechanism) turns a motor into steps: moving drawing, dimensions in mm, sources, and a free 3D printed walking robot to build.',
    ogTitle: 'Klann linkage: how it works, with dimensions',
    ogDescription: 'How six bars turn a spinning motor into a step, with dimensions that walk and free STL files.',
  },
  eyebrow: 'Klann linkage guide',
  h1: 'Klann linkage',
  tldr: 'The Klann linkage, also called Klann mechanism, is a walking mechanism: a leg made of bars that turns the rotation of a motor into a step. The foot moves almost flat along the ground, lifts, swings forward and lands again. It needs no sensors and no code. Joe Klann developed it in 1994 to replace wheels.',
  updatedLabel: 'December 2026',
  datePublished: DATE,
  dateModified: DATE,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Klann Mini', path: '/klann_mini' },
    { name: 'Klann linkage', path: '/klann-linkage' },
  ],
  sections: [
    {
      id: 'how',
      heading: 'How it works',
      blocks: [
        { kind: 'leg' },
        { kind: 'p', text: 'Each leg has six links: the frame, the crank, two rockers, the coupler and the foot. Only the crank is driven.' },
        {
          kind: 'list',
          items: [
            'The crank turns in a circle and pulls the coupler with it.',
            'The lower rocker holds the coupler on an arc, so its far end draws a loop.',
            'The upper rocker holds the top of the foot, so the foot tilts while it follows that loop.',
            'Together they give the tip of the foot a path with a flat bottom. On the flat part the leg carries the robot, on the way back it is in the air.',
          ],
        },
        { kind: 'p', text: 'Each leg is in the air for about half of the turn. A second leg, half a turn behind, carries the robot during that time. That is why Klann walkers have their legs in pairs.' },
        { kind: 'image', src: '/klann_mini/linkage-poster.jpg', alt: 'Klann linkage on a 3D printed robot, seen from the side: two legs share one crank in the middle', width: 1080, height: 720 },
      ],
    },
    {
      id: 'dimensions',
      heading: 'Klann linkage dimensions that walk',
      blocks: [
        { kind: 'p', text: 'These are the joint distances of the Klann Mini, a robot that is printed and walks. The numbers belong to the drawing above. Scale all of them by the same factor for a bigger leg.' },
        { kind: 'table', table: { rowHeader: true, head: ['Link', 'Length in mm', 'Relative to the crank'], rows: [['Crank', '7.0', '1.00'],['Lower rocker', '9.4', '1.34'],['Upper rocker', '14.3', '2.04'],['Coupler, crank to bend', '16.1', '2.30'],['Coupler, bend to foot joint', '11.6', '1.66'],['Foot, coupler joint to top joint', '23.4', '3.34'],['Foot, coupler joint to tip', '20.4', '2.91']] } },
        { kind: 'p', text: 'The two fixed points sit in the frame. Seen from the crank axle, with the leg pointing to the left, they are here:' },
        {
          kind: 'table',
          table: {
            rowHeader: true,
            head: ['Fixed point', 'Sideways', 'Up'],
            rows: [
              ['Upper rocker', '6.72 mm left', '15.69 mm above'],
              ['Lower rocker', '15.63 mm left', '5.10 mm below'],
            ],
          },
        },
        { kind: 'p', text: 'With these lengths one turn of the crank moves the robot about 46 mm. In the simulation the leg still walks with a crank 20 % longer, and jams at 30 % longer.' },
      ],
    },
    {
      id: 'build',
      heading: 'Build a walking robot with one motor',
      blocks: [
        { kind: 'image', src: '/klann_mini/robot.jpg', alt: '3D printed four legged walking robot with a Klann linkage and one N20 motor', width: 1600, height: 1067 },
        { kind: 'p', text: 'The Klann Mini is a four legged walker about 94 × 78 × 55 mm in size. It needs one N20 gear motor, 29 M3 screws, 26 nuts and 48 g of PETG, and it prints without supports. The lid has two free M3 mounts for your own parts. The STL files are free.' },
        {
          kind: 'links',
          links: [
            { label: 'Klann Mini', href: '/klann_mini', note: 'Free STL files, 3D view and assembly.' },
            { label: 'MakerWorld', href: MAKERWORLD, note: 'The same model on MakerWorld.' },
            { label: 'Thingiverse', href: THINGIVERSE, note: 'The same model on Thingiverse.' },
          ],
        },
      ],
    },
    {
      id: 'jansen',
      heading: 'Klann linkage or Jansen linkage',
      blocks: [
        {
          kind: 'table',
          table: {
            rowHeader: true,
            head: ['', 'Klann', 'Jansen'],
            rows: [
              ['Invented by', 'Joe Klann', 'Theo Jansen, for his Strandbeest'],
              ['Links per leg, with frame', '6', '8'],
            ],
          },
        },
      ],
    },
    {
      id: 'sources',
      heading: 'Sources',
      blocks: [
        {
          kind: 'links',
          links: [
            { label: 'Walking device, US 6,260,862 B1', href: 'https://patents.google.com/patent/US6260862B1/en', note: 'Patent by Joseph C. Klann, filed in 1999, granted on 17 July 2001, expired. The foot is on the ground for about half of a crank turn.' },
            { label: 'Klann linkage, Wikipedia', href: 'https://en.wikipedia.org/wiki/Klann_linkage', note: 'The year 1994, the purpose, six links per leg against eight in the Jansen linkage.' },
            { label: 'Jansen’s linkage, Wikipedia', href: 'https://en.wikipedia.org/wiki/Jansen%27s_linkage', note: 'Theo Jansen and the eight bars of his leg.' },
          ],
        },
        { kind: 'p', text: 'The dimensions, the step length and the point where the leg jams come from my own robot and its simulation. Read on 29 December 2026.' },
      ],
    },
  ],
  faq: [
    { q: 'How many legs does a Klann walker need?', a: 'The Klann Mini walks on four. That works because every foot is a wide bar that reaches under the belly, so the robot never tips over while two legs are in the air. With small round feet it would need more legs.' },
    { q: 'Can one motor drive all the legs?', a: 'Yes. In the Klann Mini one N20 motor turns one crankshaft, and two legs share each crank. The two cranks point in opposite directions.' },
    { q: 'Can a robot with one motor steer?', a: 'No. It walks forward and backward. For turning you need a second motor, so that left and right can run at different speeds.' },
    { q: 'Is the Klann linkage patented?', a: 'It was. US patent 6,260,862 was granted in 2001 and has expired. This is not legal advice.' },
  ],
  related: [
    { label: 'Klann Mini', href: '/klann_mini', note: 'The robot in 3D, with all files.' },
    { label: 'mine', href: '/#mine', note: 'A bigger walking robot that won two awards.' },
  ],
}
