/* Startseite, EN unter "/" und DE unter "/de". /de ist eine echte
   Uebersetzung, Google erkennt die Sprache nur am sichtbaren Text. */

import type { Lang } from './types'

/** Ein Absatz. `lead` wird kursiv vorangestellt, mit Zeilenumbruch (`break`)
    oder direkt davor. In `text` und `lead` wird [Wort](https://…) zum Link,
    der in einem neuen Tab aufgeht. */
export interface HomePara {
  lead?: string
  break?: boolean
  /** groesser gesetzter Absatz, z. B. Aufruf zum Ausleihen */
  big?: boolean
  text: string
  /** selbst gehostete Audiodatei, Player unter dem Absatz */
  audio?: string
}

export interface HomeWork {
  id: string
  /** Eintrag in der Taskbar */
  label: string
  /** sichtbare Ueberschrift im Panel: "Titel, Jahr" */
  title: string
  year: string
  desc: HomePara[]
  /** Bild rechts neben dem Text (3:2, formatfuellend) */
  image?: { src: string; alt: string }
  /** statt Bild: erstes Bild neben dem Text, die weiteren darunter (Originalverhaeltnis).
      Ist das erste `full`, steht alles unter dem Text. Mit `poster` ist der
      Eintrag ein Video ohne Ton. */
  gallery?: { src: string; alt: string; caption?: string; full?: boolean; poster?: string }[]
  /** statt Bild: Video ohne Ton, `poster` bis zum Abspielen */
  video?: { src: string; poster: string; label: string }
  /** eigene Unterseite des Werks, Link unter dem Text */
  page?: { href: string; label: string; /** plain file in public/, no router link */ file?: boolean }
  /** Platzhalter, solange ein Bild fehlt */
  placeholder?: string
}

export interface HomeContent {
  lang: Lang
  path: string
  title: string
  description: string
  skip: string
  intro: string[]
  /** letzte Intro-Zeile */
  contact: string
  qrLabel: string
  qrAlt: string
  profilesLabel: string
  worksLabel: string
  close: string
  next: string
  back: string
  nextPicture: string
  backPicture: string
  /** the next button on the opening picture */
  begin: string
  surprise: string
  works: HomeWork[]
}

/** Title picture per work in the film, same in both languages. */
export const STAGE: Record<string, string> = {
  'open-ground': '/images/open-ground-objekte.jpg',
  fragmente: '/images/fragmente-titel.jpg',
  mine: '/images/mine.jpg',
  'n20-mini': '/images/klann-mini.jpg',
  'photo-unit': '/images/photo-unit.jpg',
  zahnbox: '/images/zahnbox-ordnung.jpg',
  'mosh-unit': '/mosh/v2-melt.jpg',
  gefuehle: '/images/gefuehle.jpg',
  'glueck-exe': '/images/glueck-exe.jpg',
  soundwalk: '/images/soundwalk-qr-7.jpg',
  'ein-viertel': '/images/ein-viertel-collage.jpg',
  'uncut-2025': '/images/uncut-2025.jpg',
  'soiree-de-brioche': '/images/soiree-de-brioche.jpg',
  'knisternder-bahnhof': '/images/knisternder-bahnhof.jpg',
  x: '/images/x-block-2.jpg',
  'uncut-2026': '/images/uncut-2026-installation.jpg',
}

/** Works whose title picture already has the title in it, the film adds none. */
export const STAGE_LETTERED = ['fragmente']

/** Work whose picture opens the film. */
export const STAGE_START = 'mine'

const P = (text: string): HomePara => ({ text })

export const home: Record<Lang, HomeContent> = {
  en: {
    lang: 'en',
    path: '/',
    title: 'Demien Rapp. Creative Generalist, Düsseldorf',
    description:
      'Demien Rapp is a creative generalist and solo developer based in Düsseldorf. Work at the intersection of engineering and art: physical robots, generative browser tools, kinetic installations.',
    skip: 'Skip to content',
    intro: [
      '19, Düsseldorf. I use technology as a medium to express my world. I build installations, software and machines. Whatever I need, I bring into reality.',
    ],
    contact: 'Write me.',
    qrLabel: 'QR code, links to a portrait',
    qrAlt: 'QR code linking to a portrait of Demien Rapp',
    profilesLabel: 'Profiles elsewhere',
    worksLabel: 'Works',
    close: 'Close',
    next: 'Next',
    back: 'Back',
    nextPicture: 'Next picture',
    backPicture: 'Previous picture',
    begin: 'Click the picture',
    surprise: 'Eisbär',
    works: [
      {
        id: 'open-ground',
        label: 'Open Ground',
        title: 'Open Ground',
        year: '2026',
        desc: [
          P('Identical objects drift across a vibrating plate. Each one carries a marker. A camera above tracks them and gives every piece one of three colors.'),
          P('When two of them touch, rock, paper, scissors decides which color wins. It goes on until only one color is left. Then the next round starts.'),
          P('On the plate, nothing changes. The groups and the competition only exist in the camera\'s picture. What you see here is the prototype, a bigger version is in the works.'),
          P('[Watch it on YouTube](https://youtu.be/hjxPlF3Sn0M)'),
        ],
        gallery: [
          { src: '/images/open-ground.jpg', alt: 'Open Ground: a dark tray with small marker-topped objects on a table, a webcam on a thin aluminium pole above it, and a wall-mounted screen showing the objects framed in red, blue and green.' },
          { src: '/images/open-ground-monitor.jpg', alt: 'The screen up close: each marker framed in red, blue or green with its number underneath.' },
          { src: '/images/open-ground-objekte.jpg', alt: 'Small white plates on nail legs, each topped with a black-and-white marker, bunched together on the grey vibrating plate.' },
          { src: '/images/open-ground-kamera.jpg', alt: 'The webcam on its bent aluminium pole, looking down at the plate.' },
        ],
      },
      {
        id: 'fragmente',
        label: 'FRAGMENTE',
        title: 'FRAGMENTE',
        year: '2026',
        desc: [
          P('Exhibition with Christina Witthaus and Laura Maréchal. Nature meets technology: single parts, materials and traces, put together until something new comes out.'),
          P('19 and 20 December 2026 at 3KOMMA1 in Düsseldorf.'),
        ],
        gallery: [
          { src: '/images/fragmente-titel.jpg', alt: 'Torn close-ups of mushroom gills and bracket fungi in green, grey and violet on white, with FRAGMENTE in large black letters below.' },
          { src: '/images/fragmente-plakat.jpg', alt: 'Poster of the exhibition FRAGMENTE: photos of mushrooms and bracket fungi in white, grey and violet, torn and smeared like a glitch. Names Laura Maréchal, Demien Rapp, Christina Witthaus. FRAGMENTE, 3KOMMA1, Schinkelstraße 43, 40211 Düsseldorf, 19.12.–20.12.2026, 12–20 Uhr.' },
        ],
        page: { href: '/ausstellung', label: 'More on the exhibition (German)' },
      },
      {
        id: 'mine',
        label: 'mine',
        title: 'mine',
        year: '2026',
        desc: [
          P('I built a robot that reacts to how close its visitors are: the closer someone steps up to it, the faster it starts to walk.'),
          P('The twist: it cannot move freely through the room. It is chained to a power socket.'),
          P('It won both the Audience Award and the Jury Award at the 19th Gestaltungswettbewerb at Lernort Studio Düsseldorf.'),
        ],
        gallery: [
          { src: '/images/mine-publikum.mp4', poster: '/images/mine-publikum.jpg', alt: 'mine: two visitors step up to the black plinth the robot stands on.' },
          { src: '/images/mine-silber.jpg', alt: 'The finished robot, lacquered silver, held in one hand above a street.' },
          { src: '/images/mine-prozess.jpg', alt: 'A single leg linkage of the robot held in a paint-stained hand above the workbench.' },
          { src: '/images/mine.jpg', alt: 'mine: a black-and-white photograph of a low, spider-like walking robot built from 3D-printed linkages, hand-lacquered to a metallic look, on a dark table and tethered by a thin cable.' },
          { src: '/images/mine-praesentation.mp4', poster: '/images/mine-praesentation.jpg', alt: 'The robot on its black plinth, tethered by a cable to a power socket, seen from several angles.' },
          { src: '/images/mine-unlackiert.mp4', poster: '/images/mine-unlackiert.jpg', alt: 'The robot before lacquering, black and yellow, held in one hand at the desk.' },
        ],
      },
      {
        id: 'n20-mini',
        label: 'N20 Mini',
        title: 'N20 Mini',
        year: '2026',
        page: { href: '/n20_mini', label: 'Make it walk and download the files' },
        desc: [
          P('A walking robot with four legs and one motor. There is no code in it, the shape of the legs makes the steps.'),
          P('I designed it so that anyone with a 3D printer can build it. The files are free.'),
        ],
        gallery: [
          { src: '/images/klann-mini.jpg', alt: 'N20 Mini: a small four legged walking robot printed in speckled white plastic, standing on a metal table.' },
          { src: '/n20_mini/underside.jpg', alt: 'The robot held in one hand, seen from below, with the large gear in the middle.' },
        ],
      },
      {
        id: 'photo-unit',
        label: 'PHOTO UNIT',
        title: 'PHOTO UNIT',
        year: '2026',
        page: { href: '/photo_unit', label: 'More on PHOTO UNIT' },
        desc: [
          P('I built a photo booth into a wine crate. Press the button, and a few seconds later your photo comes out of a label printer on thermal paper.'),
          P('Inside is a ThinkPad, plus a few 3D-printed parts. You can switch between different looks, and a QR code lets you download your photo straight to your phone. One label roll lasts for around 300 photos, so a whole evening.'),
          P('I kept everything as simple as possible: plug it in and it runs.'),
          P('At Nachtyard in Düsseldorf in November 2026 it printed around 300 photos in one evening.'),
          { big: true, text: 'Want PHOTO UNIT at your event? I am very happy to lend it out. [Write me](mailto:demien.rp@gmail.com).' },
        ],
        gallery: [
          { src: '/images/photo-unit.jpg', alt: 'PHOTO UNIT: a black wooden crate with an upright screen in a white frame, showing a live dithered image under the words PHOTO UNIT and PRESS THE BUTTON, a round white button below.' },
          { src: '/images/photo-unit-prints.jpg', alt: 'A dozen dithered black-and-white prints scattered on a metal table, each with made by rappde.com underneath.' },
          { src: '/images/photo-unit-button.jpg', alt: 'Close-up of the crate front: the screen reads PRESS THE BUTTON with arrows pointing down to the round white button.' },
          { src: '/images/photo-unit-nachtyard.jpg', alt: 'PHOTO UNIT at Nachtyard in Düsseldorf: the crate on a stand under a softbox, the screen reads FOTOBOX and PRESS THE BUTTON.' },
          { src: '/images/photo-unit-nachtyard-print.jpg', alt: 'A guest at Nachtyard photographs a fresh thermal print with the Nachtyard logo on it.' },
        ],
      },
      {
        id: 'zahnbox',
        label: 'Zahnbox',
        title: 'Zahnbox',
        year: '2026',
        page: { href: '/zahnbox/', label: 'Watch the box at work', file: true },
        desc: [
          P('In dental labs, cases sit in plastic trays piled up crooked, with loose bags next to them. Sooner or later nobody knows which part belongs to whom.'),
          P('I designed a box where every part has its place. Big cases get several boxes. They slide into each other and travel between practice and lab as one stack.'),
          P('A code on the front opens the case on the iPad, a slider shows where the box is. So far it is a finished design, the pictures are 3D renderings.'),
        ],
        gallery: [
          { src: '/images/zahnbox-ordnung.jpg', alt: 'Three open white boxes side by side, with dental models in dark foam, tools in a small tray and the order sheet held by a magnet on the clear lid.' },
          { src: '/images/zahnbox-chaos.jpg', alt: 'Three plastic trays piled up crooked, next to them two zip bags with dental models, tools and paper all mixed up.' },
          { src: '/images/zahnbox-stapel.jpg', alt: 'Three closed boxes sliding into each other to form a stack.' },
          { src: '/images/zahnbox-ipad.jpg', alt: 'An iPad shows case 198405 with a bridge marked in red, next to it the closed box with QR code and slider.' },
          { src: '/images/zahnbox-regal.jpg', alt: 'White boxes hanging in rows on metal rails on a wall.' },
          { src: '/images/zahnbox-wagen.jpg', alt: 'A trolley with three shelves full of stacked boxes.' },
        ],
      },
      {
        id: 'mosh-unit',
        label: 'MOSH_UNIT',
        title: 'MOSH_UNIT',
        year: '2026',
        desc: [
          P('MOSH_UNIT is a Windows desktop tool I built that turns ordinary video into datamoshing glitch art by bending the compressed byte stream. Version 2.0: drop in a clip, click one of 13 effects, export an MP4.'),
          P('[Get MOSH_UNIT](/mosh_unit)'),
        ],
        gallery: [
          { src: '/mosh/v2-melt.mp4', poster: '/mosh/v2-melt.jpg', alt: 'MOSH_UNIT: a turtle swimming through a melting city.' },
          { src: '/mosh/v2-shot-melt.jpg', alt: 'MOSH_UNIT 2.0 editor with timeline.' },
          { src: '/mosh/v2-shot-meltdown.jpg', alt: 'The Meltdown look on a dandelion.' },
          { src: '/mosh/v2-shot-pixelsort.jpg', alt: 'Pixel sorting on a waterfall.' },
        ],
      },
      {
        id: 'gefuehle',
        label: 'gefühle',
        title: 'gefühle',
        year: '2025',
        desc: [
          P('Three stacked CRT TVs run through an analogue video mixer. Visitors turn potentiometers to mix a self-portrait into heavily distorted edits of nature and city, a “dirty mix” of my world.'),
          P('It won the Audience Award at the [18th Gestaltungswettbewerb at Lernort Studio Düsseldorf](https://lernort-studio.de/18_gestaltungswettbewerb/).'),
        ],
        gallery: [
          { src: '/images/gefuehle.jpg', alt: '“gefühle”: three stacked CRT televisions showing glitched video, with the potentiometer stand visitors turn to mix the image.' },
          { src: '/images/gefuehle-wir-sehen-rot.jpg', alt: 'Visitors in front of the stacked CRT televisions at the exhibition WIR SEHEN ROT!! by dings.' },
          { src: '/images/gefuehle-zine-seite.jpg', alt: 'A hand holds the exhibition zine open at the page about Demien Rapp, with a photo of the stacked televisions.' },
          { src: '/images/gefuehle-plakat-strasse.jpg', alt: 'Poster for dings. WIR SEHEN ROT!! in a display case on a street.' },
          { src: '/images/gefuehle-plakat.jpg', alt: 'Close-up of the poster: a red hand-drawn eye and the words dings, WIR SEHEN ROT.' },
          { src: '/images/gefuehle-zine.jpg', alt: 'Red zines laid out on a wooden counter next to a sign reading Zine & Plakat.' },
        ],
      },
      {
        id: 'uncut-2026',
        label: 'Uncut Award',
        title: 'Uncut Award',
        year: '2026',
        desc: [
          P('The [Uncut Award](https://www.uncut-award.de/) is the festival of the [Filmwerkstatt Düsseldorf](https://www.filmwerkstatt-duesseldorf.de/). On 10 October 2026 it drew around 150 visitors. I co-organised it: social media and parts of the organisation.'),
          P('For the evening I built a small video installation. A webcam watched the room and picked out the pixels that changed quickly when people moved. These were laid as red artefacts over black-and-white videos that members of the film club had shot at the Filmwerkstatt.'),
        ],
        gallery: [
          { src: '/images/uncut-2026.jpg', alt: 'Uncut Award 2026: a group on stage in red light in front of the festival logo, the audience in the foreground.' },
          { src: '/images/uncut-2026-installation.jpg', alt: 'The video installation: a black-and-white station scene projected with red artefacts where people moved, three people at the desk in front of it.' },
        ],
      },
      {
        id: 'glueck-exe',
        label: 'glück.exe',
        title: 'glück.exe',
        year: '2025',
        desc: [
          P('Nine floppy disks on a silver plate. Each one carries a part of happiness.'),
          P('Large programs once came on several disks. None of them ran alone. Happiness works the same way: it only exists when all of them come together.'),
          P('An Arduino shakes the disks at random, sometimes one, sometimes all at once, like a gift before it is opened. It never opens.'),
        ],
        video: {
          src: '/images/glueck-exe.mp4',
          poster: '/images/glueck-exe.jpg',
          label: 'glück.exe: nine floppy disks with handwritten labels on a silver plate, shaken at random by servo motors.',
        },
      },
      {
        id: 'soundwalk',
        label: 'Soundwalk',
        title: 'Soundwalk',
        year: '2026',
        desc: [
          P('Two sound works built from childhood and 18th-birthday recordings, processed with self-built algorithmic tools that layer and deform the sound. Memory as something that reshapes with every playback. Made in the Werk:Klub at [K21 Düsseldorf](https://www.kunstsammlung.de/en/).'),
          { lead: 'Nr. 5 · Erwachsenkdfsdhfdjmadherf · 5 min', break: true, audio: '/audio/soundwalk-5.mp3', text: 'Memory does not produce a past. It produces you. Chaotic. Unclear. Foggy.' },
          { lead: 'Nr. 7 · Kindsiuiuhfusadufnkskmdibi · 7 min', break: true, audio: '/audio/soundwalk-7.mp3', text: 'Memory is not a storage device. It invents. Again and again. What you held to be true may never have been so.' },
        ],
        gallery: [
          { src: '/images/soundwalk-qr-7.jpg', alt: 'A QR code printed on the stone floor at K21, labelled Demien Rapp, Kindsiuiuhfusadufnkskmdibi, 7:00, a visitor’s shoe at its edge.' },
          { src: '/images/soundwalk-hoeren.jpg', alt: 'A visitor listens to a piece on her phone after scanning a QR code on the floor.' },
          { src: '/images/soundwalk-qr-5.jpg', alt: 'QR code on the floor for Erwachsenkdfsdhfdjmadherf, 5:00.' },
          { src: '/images/soundwalk-boden.jpg', alt: 'The title Soundwalk, Projektpräsentation Werk:Klub, printed on the floor.' },
          { src: '/images/soundwalk-programm.jpg', alt: 'A visitor holds the printed programme of the Soundwalk behind their back.' },
          { src: '/images/soundwalk-rundgang.jpg', alt: 'Visitors gathered in the glass-roofed hall of K21 during the Soundwalk.' },
        ],
      },
      {
        id: 'ein-viertel',
        label: '1/4',
        title: '1/4',
        year: '2025',
        desc: [
          P('[BE A TRANSFORMER!](https://lernort-studio.de/be-a-transformer/) is a collaborative 5 × 12 m banner shown at [K21](https://www.kunstsammlung.de/en/). 1/4 is my part of it: 100 socially and politically significant events of this century, generated as AI images and composed into a single picture.'),
        ],
        gallery: [
          {
            src: '/images/ein-viertel-banner.jpg',
            alt: "The 5 × 12 m BE A TRANSFORMER! banner on the dome wall at K21; 1/4 is Demien's AI collage of 100 events of this century.",
            caption: 'BE A TRANSFORMER!, 5 × 12 m, K21 Düsseldorf',
            full: true,
          },
          { src: '/images/ein-viertel-halle.jpg', alt: 'The BE A TRANSFORMER! banner hanging on a free-standing white wall under the glass dome of K21.' },
          { src: '/images/ein-viertel-seite.jpg', alt: 'The banner seen from the side, the 1/4 collage in the lower left corner, sunlight falling through the glass roof.' },
          { src: '/images/ein-viertel-publikum.jpg', alt: 'A group of visitors standing in front of the banner at K21, 1/4 at the lower left.' },
          { src: '/images/ein-viertel-collage.mp4', poster: '/images/ein-viertel-collage.jpg', alt: 'A slow pan across the 1/4 collage: dense, colourful AI images of events of this century.' },
        ],
      },
      {
        id: 'uncut-2025',
        label: '2491',
        title: '2491',
        year: '2025',
        desc: [
          P('I made the short film [2491](https://youtu.be/7R7Ini7Ibq8) and submitted it to the [Uncut Award](https://www.uncut-award.de/) 2025 at the [Filmwerkstatt Düsseldorf](https://www.filmwerkstatt-duesseldorf.de/). A project against surveillance.'),
          { lead: 'Also in 2025:', text: 'I was the cameraman on the film project Last Slice, which went on to win the Audience Award.' },
        ],
        image: { src: '/images/uncut-2025.jpg', alt: 'Still from the short film 2491, shown at the Uncut Award.' },
      },
      {
        id: 'soiree-de-brioche',
        label: 'Soirée de Brioche',
        title: 'Soirée de Brioche',
        year: '2024',
        desc: [
          P('A drama about twins raised apart, and my first large film. I was director of photography, camera, stills and part of the direction; it premiered at the Metropol Kino Düsseldorf.'),
        ],
        image: { src: '/images/soiree-de-brioche.jpg', alt: 'Cover still from the feature film Soirée de Brioche.' },
      },
      {
        id: 'knisternder-bahnhof',
        label: 'Knisternder Bahnhof',
        title: 'Knisternder Bahnhof',
        year: '2024',
        desc: [
          P('I reinvented a cheap camera by circuit bending it, and shot a photo series with it in Düsseldorf.'),
          { lead: '[Circuit bending](https://en.wikipedia.org/wiki/Circuit_bending):', text: 'deliberately short-circuiting and altering a device’s electronics until it malfunctions in unpredictable ways. That is where these glitched, noisy, intensely colourful images come from.' },
        ],
        gallery: [
          {
            src: '/images/knisternder-bahnhof.jpg',
            alt: 'Knisternder Bahnhof: a grid of 24 glitched, intensely colourful photographs of Düsseldorf main station, shot on a circuit-bent camera.',
            caption: '24 shots, Düsseldorf main station',
          },
        ],
      },
      {
        id: 'x',
        label: 'X',
        title: 'X',
        year: '2026',
        desc: [
          P('Together with Destina Devrim Danacı I made the short film X, around 5 minutes, and submitted it to the [Uncut Award](https://www.uncut-award.de/) 2026. It is about not fitting in.'),
          P('X is an undefined variable: no place, no meaning, always searching. A constant back and forth, endless questioning and rethinking. How far is it put on display? Is there a place for me?'),
          P('[Watch X on YouTube](https://youtu.be/SlDFwhz2Ot0)'),
        ],
        gallery: [
          { src: '/images/x-block-2.jpg', alt: 'The programme slide UNCUT-FILME 2026 / BLOCK 2 in red light, X last on the list, people with a microphone in front of it.' },
        ],
      },
    ],
  },

  de: {
    lang: 'de',
    path: '/de',
    title: 'Demien Rapp. Künstler und Entwickler aus Düsseldorf',
    description:
      'Demien Rapp ist Künstler und Entwickler aus Düsseldorf. Arbeiten zwischen Technik und Kunst: Roboter, interaktive Installationen, Videoinstallationen, Soundarbeiten und selbst gebaute Browser-Tools.',
    skip: 'Zum Inhalt springen',
    intro: [
      '19, Düsseldorf. Ich nutze Technik als Medium, um meine Welt auszudrücken. Ich baue Installationen, Software und Maschinen. Was ich brauche, bringe ich in die Wirklichkeit.',
    ],
    contact: 'Schreib mir.',
    qrLabel: 'QR-Code, führt zu einem Porträt',
    qrAlt: 'QR-Code, der zu einem Porträt von Demien Rapp führt',
    profilesLabel: 'Profile',
    worksLabel: 'Arbeiten',
    close: 'Schließen',
    next: 'Weiter',
    back: 'Zurück',
    nextPicture: 'Nächstes Bild',
    backPicture: 'Voriges Bild',
    begin: 'Klick ins Bild',
    surprise: 'Eisbär',
    works: [
      {
        id: 'open-ground',
        label: 'Open Ground',
        title: 'Open Ground',
        year: '2026',
        desc: [
          P('Baugleiche Objekte wandern über eine vibrierende Platte. Jedes trägt einen Marker. Von oben schaut eine Kamera zu und gibt jedem Teil eine von drei Farben.'),
          P('Stoßen zwei zusammen, entscheidet Schere, Stein, Papier, welche Farbe sich durchsetzt. Das geht so lange, bis nur noch eine übrig ist. Dann beginnt die nächste Runde.'),
          P('Auf der Platte ändert sich dabei nichts. Gruppen und Konkurrenz gibt es nur im Bild der Kamera. Was du hier siehst, ist der Prototyp, eine größere Fassung ist in Arbeit.'),
          P('[Auf YouTube ansehen](https://youtu.be/hjxPlF3Sn0M)'),
        ],
        gallery: [
          { src: '/images/open-ground.jpg', alt: 'Open Ground: eine dunkle Wanne mit kleinen Objekten mit Markern auf einem Tisch, darüber eine Webcam an einem dünnen Aluminiumrohr, an der Wand ein Bildschirm, auf dem die Objekte rot, blau und grün eingerahmt sind.' },
          { src: '/images/open-ground-monitor.jpg', alt: 'Der Bildschirm von nahem: jeder Marker rot, blau oder grün eingerahmt, darunter seine Nummer.' },
          { src: '/images/open-ground-objekte.jpg', alt: 'Kleine weiße Plättchen auf Nagelbeinen, jedes mit einem schwarz-weißen Marker, dicht beieinander auf der grauen vibrierenden Platte.' },
          { src: '/images/open-ground-kamera.jpg', alt: 'Die Webcam an ihrem gebogenen Aluminiumrohr, mit Blick nach unten auf die Platte.' },
        ],
      },
      {
        id: 'fragmente',
        label: 'FRAGMENTE',
        title: 'FRAGMENTE',
        year: '2026',
        desc: [
          P('Ausstellung mit Christina Witthaus und Laura Maréchal. Natur trifft auf Technik: einzelne Teile, Materialien und Spuren, zusammengesetzt, bis etwas Neues entsteht.'),
          P('19. und 20. Dezember 2026 im 3KOMMA1 in Düsseldorf.'),
        ],
        gallery: [
          { src: '/images/fragmente-titel.jpg', alt: 'Zerrissene Nahaufnahmen von Pilzlamellen und Baumpilzen in Grün, Grau und Violett auf Weiß, darunter groß und schwarz FRAGMENTE.' },
          { src: '/images/fragmente-plakat.jpg', alt: 'Plakat der Ausstellung FRAGMENTE: Aufnahmen von Pilzen und Baumpilzen in Weiß, Grau und Violett, glitchartig zerrissen und verschmiert. Namen Laura Maréchal, Demien Rapp, Christina Witthaus. FRAGMENTE, 3KOMMA1, Schinkelstraße 43, 40211 Düsseldorf, 19.12.–20.12.2026, 12–20 Uhr.' },
        ],
        page: { href: '/ausstellung', label: 'Mehr zur Ausstellung' },
      },
      {
        id: 'mine',
        label: 'mine',
        title: 'mine',
        year: '2026',
        desc: [
          P('Ich habe einen Roboter gebaut, der auf die Nähe der Besucher reagiert: Je näher jemand an ihn herantritt, desto schneller fängt er an zu laufen.'),
          P('Das Besondere: Er kann sich nicht frei im Raum bewegen. Er ist an eine Steckdose gekettet.'),
          P('Ausgezeichnet mit dem Publikumspreis und dem Jurypreis beim 19. Gestaltungswettbewerb im Lernort Studio Düsseldorf.'),
        ],
        gallery: [
          { src: '/images/mine-publikum.mp4', poster: '/images/mine-publikum.jpg', alt: 'mine: zwei Besucher treten an den schwarzen Sockel, auf dem der Roboter steht.' },
          { src: '/images/mine-silber.jpg', alt: 'Der fertige Roboter, silbern lackiert, in einer Hand über einer Straße.' },
          { src: '/images/mine-prozess.jpg', alt: 'Ein einzelnes Beingestänge des Roboters in einer farbverschmierten Hand über der Werkbank.' },
          { src: '/images/mine.jpg', alt: 'mine: ein schwarz-weißes Foto eines niedrigen, spinnenartigen Laufroboters aus 3D-gedruckten Gestängen auf einem dunklen Tisch, von Hand metallisch lackiert und mit einem dünnen Kabel gefesselt.' },
          { src: '/images/mine-praesentation.mp4', poster: '/images/mine-praesentation.jpg', alt: 'Der Roboter auf seinem schwarzen Sockel, per Kabel an eine Steckdose gefesselt, aus mehreren Blickwinkeln.' },
          { src: '/images/mine-unlackiert.mp4', poster: '/images/mine-unlackiert.jpg', alt: 'Der Roboter vor dem Lackieren, schwarz und gelb, in einer Hand am Schreibtisch.' },
        ],
      },
      {
        id: 'n20-mini',
        label: 'N20 Mini',
        title: 'N20 Mini',
        year: '2026',
        page: { href: '/de/n20_mini', label: 'Laufen lassen und Dateien laden' },
        desc: [
          P('Ein Laufroboter mit vier Beinen und einem Motor. Er hat keinen Code, die Schritte entstehen durch die Form der Beine.'),
          P('Ich habe ihn so gebaut, dass ihn jeder mit einem 3D-Drucker nachbauen kann. Die Dateien sind gratis.'),
        ],
        gallery: [
          { src: '/images/klann-mini.jpg', alt: 'N20 Mini: ein kleiner vierbeiniger Laufroboter aus weiß gesprenkeltem Kunststoff auf einem Metalltisch.' },
          { src: '/n20_mini/underside.jpg', alt: 'Der Roboter in einer Hand, von unten gesehen, in der Mitte das große Zahnrad.' },
        ],
      },
      {
        id: 'photo-unit',
        label: 'PHOTO UNIT',
        title: 'PHOTO UNIT',
        year: '2026',
        page: { href: '/de/photo_unit', label: 'Mehr zur PHOTO UNIT' },
        desc: [
          P('Ich habe eine Fotobox in eine Weinkiste gebaut. Du drückst den Knopf, und ein paar Sekunden später kommt dein Foto auf Thermopapier aus dem Etikettendrucker.'),
          P('Drin steckt ein ThinkPad, dazu ein paar 3D-gedruckte Teile. Du kannst zwischen verschiedenen Looks wählen, und über einen QR-Code lädst du dein Foto direkt aufs Handy. Eine Etikettenrolle reicht für rund 300 Fotos, also für einen ganzen Abend.'),
          P('Alles ist so einfach wie möglich gebaut: einstecken, läuft.'),
          P('Beim Nachtyard in Düsseldorf im November 2026 hat sie an einem Abend rund 300 Fotos gedruckt.'),
          { big: true, text: 'Du willst die PHOTO UNIT auf deinem Event? Ich verleihe sie sehr gerne. [Schreib mir](mailto:demien.rp@gmail.com).' },
        ],
        gallery: [
          { src: '/images/photo-unit.jpg', alt: 'PHOTO UNIT: eine schwarze Holzkiste mit hochkant stehendem Bildschirm in weißem Rahmen, darauf ein gedithertes Livebild unter den Worten PHOTO UNIT und PRESS THE BUTTON, darunter ein runder weißer Knopf.' },
          { src: '/images/photo-unit-prints.jpg', alt: 'Ein Dutzend geditherte Schwarz-Weiß-Drucke auf einem Metalltisch, unter jedem steht made by rappde.com.' },
          { src: '/images/photo-unit-button.jpg', alt: 'Nahaufnahme der Kistenfront: auf dem Bildschirm steht PRESS THE BUTTON, Pfeile zeigen auf den runden weißen Knopf.' },
          { src: '/images/photo-unit-nachtyard.jpg', alt: 'PHOTO UNIT beim Nachtyard in Düsseldorf: die Kiste auf einem Stativ unter einer Softbox, auf dem Bildschirm steht FOTOBOX und PRESS THE BUTTON.' },
          { src: '/images/photo-unit-nachtyard-print.jpg', alt: 'Ein Gast beim Nachtyard fotografiert einen frischen Thermodruck mit dem Nachtyard-Logo.' },
        ],
      },
      {
        id: 'zahnbox',
        label: 'Zahnbox',
        title: 'Zahnbox',
        year: '2026',
        page: { href: '/de/zahnbox/', label: 'Die Box in Bewegung ansehen', file: true },
        desc: [
          P('Im Dentallabor liegen Fälle in Plastikschalen schief aufeinander, daneben lose Tüten. Irgendwann weiß keiner mehr, welches Teil zu wem gehört.'),
          P('Ich habe eine Box entworfen, in der jedes Teil seinen Platz hat. Große Fälle bekommen mehrere Boxen. Die schieben sich ineinander und gehen als ein Stapel zwischen Praxis und Labor hin und her.'),
          P('Ein Code vorne öffnet den Fall auf dem iPad, ein Schieber zeigt, wo die Box gerade ist. Bisher ist das ein fertiger Entwurf, die Bilder sind 3D-Renderings.'),
        ],
        gallery: [
          { src: '/images/zahnbox-ordnung.jpg', alt: 'Drei offene weiße Boxen nebeneinander, mit Zahnmodellen in dunklem Schaumstoff, Werkzeug in einer kleinen Schale und dem Zettel per Magnet am klaren Deckel.' },
          { src: '/images/zahnbox-chaos.jpg', alt: 'Drei Plastikschalen schief aufeinander, daneben zwei Tüten mit Zahnmodellen, Werkzeug und Zetteln, alles durcheinander.' },
          { src: '/images/zahnbox-stapel.jpg', alt: 'Drei geschlossene Boxen schieben sich zu einem Stapel ineinander.' },
          { src: '/images/zahnbox-ipad.jpg', alt: 'Ein iPad zeigt Fall 198405 mit rot markierter Brücke, daneben die geschlossene Box mit QR-Code und Schieber.' },
          { src: '/images/zahnbox-regal.jpg', alt: 'Weiße Boxen hängen in Reihen an Metallschienen an der Wand.' },
          { src: '/images/zahnbox-wagen.jpg', alt: 'Ein Rollwagen mit drei Ebenen voller gestapelter Boxen.' },
        ],
      },
      {
        id: 'mosh-unit',
        label: 'MOSH_UNIT',
        title: 'MOSH_UNIT',
        year: '2026',
        desc: [
          P('MOSH_UNIT ist ein Windows-Desktop-Tool, das ich gebaut habe: Es verwandelt gewöhnliches Video in Datamoshing-Glitch-Art, indem es den komprimierten Byte-Stream verbiegt. Version 2.0: Clip rein, einen von 13 Effekten anklicken, MP4 exportieren.'),
          P('[MOSH_UNIT holen](/de/mosh_unit)'),
        ],
        gallery: [
          { src: '/mosh/v2-melt.mp4', poster: '/mosh/v2-melt.jpg', alt: 'MOSH_UNIT: eine Schildkröte schwimmt durch eine zerfließende Stadt.' },
          { src: '/mosh/v2-shot-melt.jpg', alt: 'Der Editor von MOSH_UNIT 2.0 mit Timeline.' },
          { src: '/mosh/v2-shot-meltdown.jpg', alt: 'Der Look Meltdown auf einer Pusteblume.' },
          { src: '/mosh/v2-shot-pixelsort.jpg', alt: 'Pixel Sorting an einem Wasserfall.' },
        ],
      },
      {
        id: 'gefuehle',
        label: 'gefühle',
        title: 'gefühle',
        year: '2025',
        desc: [
          P('Drei gestapelte Röhrenfernseher laufen über einen analogen Video-Mixer. Besucher mixen per Potentiometer ein Selbstporträt in stark verzerrte Edits aus Natur und Stadt, ein „dirty mix“ meiner Welt.'),
          P('Ausgezeichnet mit dem Publikumspreis beim [18. Gestaltungswettbewerb im Lernort Studio Düsseldorf](https://lernort-studio.de/18_gestaltungswettbewerb/).'),
        ],
        gallery: [
          { src: '/images/gefuehle.jpg', alt: '„gefühle“: drei gestapelte Röhrenfernseher mit Glitch-Video, daneben das Potentiometer-Stativ, mit dem Besucher das Bild mischen.' },
          { src: '/images/gefuehle-wir-sehen-rot.jpg', alt: 'Besucher vor den gestapelten Röhrenfernsehern in der Ausstellung WIR SEHEN ROT!! von dings.' },
          { src: '/images/gefuehle-zine-seite.jpg', alt: 'Eine Hand hält das Ausstellungs-Zine auf der Seite über Demien Rapp aufgeschlagen, mit einem Foto der gestapelten Fernseher.' },
          { src: '/images/gefuehle-plakat-strasse.jpg', alt: 'Plakat von dings. WIR SEHEN ROT!! in einem Schaukasten an einer Straße.' },
          { src: '/images/gefuehle-plakat.jpg', alt: 'Nahaufnahme des Plakats: ein rot gezeichnetes Auge und die Worte dings, WIR SEHEN ROT.' },
          { src: '/images/gefuehle-zine.jpg', alt: 'Rote Zines auf einer Holztheke neben einem Schild mit der Aufschrift Zine & Plakat.' },
        ],
      },
      {
        id: 'uncut-2026',
        label: 'Uncut Award',
        title: 'Uncut Award',
        year: '2026',
        desc: [
          P('Der [Uncut Award](https://www.uncut-award.de/) ist das Festival der [Filmwerkstatt Düsseldorf](https://www.filmwerkstatt-duesseldorf.de/). Am 10. Oktober 2026 kamen rund 150 Besucher. Ich habe es mitorganisiert: Social Media und Teile der Organisation.'),
          P('Für den Abend habe ich eine kleine Videoinstallation gebaut. Eine Webcam war auf den Raum gerichtet und erkannte die Pixel, die sich schnell veränderten, wenn sich Leute bewegten. Die wurden als rote Artefakte über Schwarz-Weiß-Videos gelegt, die Mitglieder des Filmclubs in der Filmwerkstatt gedreht hatten.'),
        ],
        gallery: [
          { src: '/images/uncut-2026.jpg', alt: 'Uncut Award 2026: eine Gruppe in rotem Licht auf der Bühne vor dem Festival-Logo, im Vordergrund das Publikum.' },
          { src: '/images/uncut-2026-installation.jpg', alt: 'Die Videoinstallation: eine schwarz-weiße Bahnhofsszene, projiziert mit roten Artefakten dort, wo sich Leute bewegten, davor drei Leute am Pult.' },
        ],
      },
      {
        id: 'glueck-exe',
        label: 'glück.exe',
        title: 'glück.exe',
        year: '2025',
        desc: [
          P('Neun Disketten auf einer silbernen Platte. Auf jeder steht ein Teil von Glück.'),
          P('Große Programme kamen früher auf mehreren Disketten. Keine lief allein. Mit Glück ist es genauso: Es entsteht erst aus allen zusammen.'),
          P('Ein Arduino schüttelt die Disketten per Zufall, mal eine, mal alle gleichzeitig, wie ein Geschenk vor dem Auspacken. Es geht nie auf.'),
        ],
        video: {
          src: '/images/glueck-exe.mp4',
          poster: '/images/glueck-exe.jpg',
          label: 'glück.exe: neun Disketten mit handschriftlichen Etiketten auf einer silbernen Platte, von Servomotoren zufällig geschüttelt.',
        },
      },
      {
        id: 'soundwalk',
        label: 'Soundwalk',
        title: 'Soundwalk',
        year: '2026',
        desc: [
          P('Zwei Soundarbeiten aus Aufnahmen von Kindheit und 18. Geburtstag, verarbeitet mit selbst gebauten algorithmischen Tools, die den Ton schichten und verformen. Erinnerung als etwas, das sich mit jeder Wiedergabe neu formt. Entstanden im Werk:Klub im [K21 Düsseldorf](https://www.kunstsammlung.de/de/).'),
          { lead: 'Nr. 5 · Erwachsenkdfsdhfdjmadherf · 5 min', break: true, audio: '/audio/soundwalk-5.mp3', text: 'Erinnerung erzeugt keine Vergangenheit. Sie erzeugt dich. Chaotisch. Unklar. Nebelig.' },
          { lead: 'Nr. 7 · Kindsiuiuhfusadufnkskmdibi · 7 min', break: true, audio: '/audio/soundwalk-7.mp3', text: 'Erinnerung ist kein Speicher. Sie erfindet. Immer wieder. Was du für wahr hältst war vielleicht nie so.' },
        ],
        gallery: [
          { src: '/images/soundwalk-qr-7.jpg', alt: 'Ein QR-Code auf dem Steinboden im K21, beschriftet mit Demien Rapp, Kindsiuiuhfusadufnkskmdibi, 7:00, am Rand der Schuh eines Besuchers.' },
          { src: '/images/soundwalk-hoeren.jpg', alt: 'Eine Besucherin hört ein Stück auf ihrem Handy, nachdem sie einen QR-Code am Boden gescannt hat.' },
          { src: '/images/soundwalk-qr-5.jpg', alt: 'QR-Code am Boden für Erwachsenkdfsdhfdjmadherf, 5:00.' },
          { src: '/images/soundwalk-boden.jpg', alt: 'Der Titel Soundwalk, Projektpräsentation Werk:Klub, auf den Boden gedruckt.' },
          { src: '/images/soundwalk-programm.jpg', alt: 'Jemand hält das gedruckte Programm des Soundwalks hinter dem Rücken.' },
          { src: '/images/soundwalk-rundgang.jpg', alt: 'Besucher in der Glashalle des K21 während des Soundwalks.' },
        ],
      },
      {
        id: 'ein-viertel',
        label: '1/4',
        title: '1/4',
        year: '2025',
        desc: [
          P('[BE A TRANSFORMER!](https://lernort-studio.de/be-a-transformer/) ist ein gemeinschaftliches 5 × 12 m großes Banner im [K21](https://www.kunstsammlung.de/de/). 1/4 ist mein Teil davon: 100 gesellschaftlich und politisch relevante Ereignisse dieses Jahrhunderts, als KI-Bilder generiert und zu einem Bild zusammengesetzt.'),
        ],
        gallery: [
          {
            src: '/images/ein-viertel-banner.jpg',
            alt: 'Das 5 × 12 m große Banner BE A TRANSFORMER! an der Kuppelwand im K21; 1/4 ist Demiens KI-Collage aus 100 Ereignissen dieses Jahrhunderts.',
            caption: 'BE A TRANSFORMER!, 5 × 12 m, K21 Düsseldorf',
            full: true,
          },
          { src: '/images/ein-viertel-halle.jpg', alt: 'Das Banner BE A TRANSFORMER! an einer frei stehenden weißen Wand unter der Glaskuppel des K21.' },
          { src: '/images/ein-viertel-seite.jpg', alt: 'Das Banner von der Seite, die Collage 1/4 unten links, Sonnenlicht fällt durch das Glasdach.' },
          { src: '/images/ein-viertel-publikum.jpg', alt: 'Eine Gruppe Besucher*innen steht vor dem Banner im K21, 1/4 unten links.' },
          { src: '/images/ein-viertel-collage.mp4', poster: '/images/ein-viertel-collage.jpg', alt: 'Ein langsamer Schwenk über die Collage 1/4: dichte, bunte KI-Bilder von Ereignissen dieses Jahrhunderts.' },
        ],
      },
      {
        id: 'uncut-2025',
        label: '2491',
        title: '2491',
        year: '2025',
        desc: [
          P('Ich habe den Kurzfilm [2491](https://youtu.be/7R7Ini7Ibq8) gemacht und beim [Uncut Award](https://www.uncut-award.de/) 2025 in der [Filmwerkstatt Düsseldorf](https://www.filmwerkstatt-duesseldorf.de/) eingereicht. Ein Projekt gegen Überwachung.'),
          { lead: 'Außerdem 2025:', text: 'Beim Filmprojekt Last Slice war ich Kameramann, der Film hat den Publikumspreis gewonnen.' },
        ],
        image: { src: '/images/uncut-2025.jpg', alt: 'Standbild aus dem Kurzfilm 2491, gezeigt beim Uncut Award.' },
      },
      {
        id: 'soiree-de-brioche',
        label: 'Soirée de Brioche',
        title: 'Soirée de Brioche',
        year: '2024',
        desc: [
          P('Ein Drama über ein getrennt aufgewachsenes Zwillingspaar und mein erster großer Film. Ich war Director of Photography, Kamera, Foto und teils Regie; Premiere im Metropol Kino Düsseldorf.'),
        ],
        image: { src: '/images/soiree-de-brioche.jpg', alt: 'Cover-Still aus dem Spielfilm Soirée de Brioche.' },
      },
      {
        id: 'knisternder-bahnhof',
        label: 'Knisternder Bahnhof',
        title: 'Knisternder Bahnhof',
        year: '2024',
        desc: [
          P('Ich habe eine billige Kamera neu erfunden, indem ich sie per Circuit Bending umgebaut habe, und damit eine Fotoserie in Düsseldorf gemacht.'),
          { lead: '[Circuit Bending](https://en.wikipedia.org/wiki/Circuit_bending):', text: 'das gezielte Kurzschließen und Verändern der Elektronik eines Geräts, bis es unvorhersehbar fehlerhaft arbeitet. Daher kommen diese glitchenden, verrauschten, sehr bunten Bilder.' },
        ],
        gallery: [
          {
            src: '/images/knisternder-bahnhof.jpg',
            alt: 'Knisternder Bahnhof: ein Raster aus 24 glitchenden, sehr bunten Fotografien des Düsseldorfer Hauptbahnhofs, aufgenommen mit einer Circuit-Bending-Kamera.',
            caption: '24 Aufnahmen, Düsseldorf Hauptbahnhof',
          },
        ],
      },
      {
        id: 'x',
        label: 'X',
        title: 'X',
        year: '2026',
        desc: [
          P('Zusammen mit Destina Devrim Danacı habe ich den Kurzfilm X gemacht, rund 5 Minuten, und beim [Uncut Award](https://www.uncut-award.de/) 2026 eingereicht. Es geht ums Nicht-Reinpassen.'),
          P('X ist eine undefinierte Variable, ohne Platz, ohne Sinn, ständig auf der Suche. Ein ständiges Hin und Her, unaufhörliches Hinterfragen und Überdenken. Wie weit wird das vorgeführt? Gibt es einen Platz für mich?'),
          P('[X auf YouTube ansehen](https://youtu.be/SlDFwhz2Ot0)'),
        ],
        gallery: [
          { src: '/images/x-block-2.jpg', alt: 'Die Programmfolie UNCUT-FILME 2026 / BLOCK 2 in rotem Licht, X steht als Letztes auf der Liste, davor Leute mit Mikrofon.' },
        ],
      },
    ],
  },
}
