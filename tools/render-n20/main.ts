import { studio, type Shot } from './engine'

/* ?all renders everything into out/, without it window.shoot is there to try one shot. */
const FRAMES = 48
const log = document.getElementById('log')!
await document.fonts.load('54px Endless')
const shoot = await studio(document.querySelector('canvas')!)
Object.assign(window, { shoot })
const save = async (name: string, shot: Shot) => {
  await fetch('/save?name=' + name, { method: 'POST', body: await shoot(shot) })
}
const stills = location.search === '?stills'
const views = location.search === '?print' ? ['print'] : ['robot', 'motor', 'print']
if (location.search) {
  for (const dark of [false, true]) {
    const t = dark ? 'dark' : 'light'
    const big = { dark, w: 1440, h: 900, ratio: 1 }
    for (let i = 0; i < FRAMES && !stills; i++) {
      log.textContent = `${t} ${i}`
      const n = String(i).padStart(2, '0')
      if (views[1]) await save(`robot-${t}-${n}`, { ...big, look: 'walk', turn: i / FRAMES })
      if (views[1]) await save(`motor-${t}-${n}`, { ...big, look: 'xray', turn: i / FRAMES })
      await save(`print-${t}-${n}`, { ...big, look: 'print', print: (i + 1) / FRAMES })
    }
    for (let i = 0; i < 6; i++) await save(`step${i + 1}-${t}`, { dark, look: 'build', build: i === 5 ? 8 : i + 0.3, dist: i === 3 ? 430 : 300, w: 960, h: 720, ratio: 1 })
    await save(`drawing-${t}`, { dark, look: 'draw', turn: 0.1, w: 640, h: 540, ratio: 2.5 })
  }
}
log.textContent = 'done'
