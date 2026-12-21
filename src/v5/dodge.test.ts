import { it, expect } from 'vitest'
import * as T from 'three'
import { dodgeGame } from './dodge'

it('locks the hazard, awards a dodge once, breaks the combo on impact and exits on scroll', () => {
  const hud = document.createElement('aside')
  hud.className = 'flight-game'
  hud.innerHTML = '<b data-score></b><b data-streak></b><b data-record></b>'
  document.body.append(hud)
  try {
    const scene = new T.Scene(),
      robot = new T.Group()
    const tick = dodgeGame(scene)
    const frames = (n: number) => {
      for (let i = 0; i < n; i++) tick(0.05, 1, 6.5, robot, 1, 2.55, 0)
    }
    frames(6)
    expect(hud.hidden).toBe(true)
    frames(20)
    expect(hud.hidden).toBe(false)
    const field = scene.getObjectByName('Dodge field')!
    const mine = field.children[0]
    const start = mine.position.clone()
    robot.position.x = 2
    frames(10)
    expect(mine.position.x).toBe(start.x)
    expect(mine.position.z).toBeGreaterThan(start.z)
    frames(26)
    expect(hud.dataset.result).toBe('safe')
    expect(hud.querySelector('[data-score]')?.textContent).toBe('10')
    expect(hud.querySelector('[data-streak]')?.textContent).toBe('01')
    frames(60)
    expect(hud.dataset.result).toBe('hit')
    expect(hud.querySelector('[data-streak]')?.textContent).toBe('00')
    expect(hud.querySelector('[data-score]')?.textContent).toBe('10')
    tick(0.05, 0, 7, robot, 1, 2.55, 0)
    expect(field.visible).toBe(false)
    expect(hud.hidden).toBe(true)
  } finally {
    hud.remove()
    localStorage.removeItem('v5-dodge-best')
  }
})
