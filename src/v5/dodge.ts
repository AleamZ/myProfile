import * as T from 'three'

// One wave at a time. Lock the target at spawn, leaving the pilot time to evade.
export function dodgeGame(scene: T.Scene) {
  const hud = document.querySelector<HTMLElement>('.flight-game')
  const field = new T.Group()
  field.name = 'Dodge field'
  scene.add(field)
  const rock = new T.IcosahedronGeometry(1, 0)
  const shell = new T.MeshStandardMaterial({
    color: '#461527',
    metalness: 0.55,
    roughness: 0.47,
    emissive: '#4c0b19',
  })
  const wire = new T.MeshBasicMaterial({ color: '#ff603c', wireframe: true, toneMapped: false })
  const edge = new T.MeshBasicMaterial({ color: '#ffb05c', toneMapped: false })
  const circle = new T.TorusGeometry(1, 0.036, 8, 56)
  const warning = new T.MeshBasicMaterial({
    color: '#ff1f3d',
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
  })
  const mines = Array.from({ length: 2 }, () => {
    const body = new T.Group()
    body.add(new T.Mesh(rock, shell), new T.Mesh(rock, wire))
    const band = new T.Mesh(circle, edge)
    band.scale.setScalar(1.18)
    band.rotation.x = 0.6
    body.add(band)
    const marker = new T.Mesh(circle, warning)
    marker.renderOrder = 8
    field.add(body, marker)
    return { body, marker, x: 0, y: 0 }
  })
  const ripple = new T.Mesh(
    circle,
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }),
  )
  field.add(ripple)
  let elapsed = 0,
    round = 0,
    score = 0,
    streak = 0,
    record = 0,
    active = 0,
    flight = -1
  let duration = 2,
    flash = 0,
    hit = false,
    spawn = true,
    count = 1
  try {
    record = Number(localStorage.getItem('v5-dodge-best')) || 0
  } catch {
    /* session score only */
  }
  function display() {
    if (!hud) return
    for (const [key, value] of Object.entries({ score, streak, record })) {
      const label = hud.querySelector<HTMLElement>('[data-' + key + ']')
      if (label) label.textContent = String(value).padStart(2, '0')
    }
  }
  function reset() {
    field.visible = false
    if (hud) hud.hidden = true
    active = elapsed = flash = round = score = streak = 0
    flight = -1
    spawn = true
  }
  reset()
  return function update(
    dt: number,
    dive: number,
    step: number,
    robot: T.Group,
    unit: number,
    span: number,
    arc: number,
  ) {
    const leg = Math.floor(step)
    if (dive < 0.98 || (flight !== -1 && flight !== leg)) {
      if (flight !== -1) reset()
      return
    }
    flight = leg
    active += dt
    if (active < 0.55) return
    const pos = robot.position
    const radius = unit * 0.64
    if (spawn) {
      spawn = false
      elapsed = 0
      field.visible = true
      if (hud) {
        hud.hidden = false
        hud.dataset.result = ''
      }
      display()
      duration = Math.max(1.38, 2.45 - round * 0.085)
      count = round >= 3 && round % 2 === 1 ? 2 : 1
      const originX = arc * 0.52 * unit
      const originY = -0.56 * unit
      mines.forEach((mine, i) => {
        mine.body.visible = mine.marker.visible = i < count
        if (i >= count) return
        // A second shard blocks a neighbouring lane, never the entire flight corridor.
        mine.x = originX + T.MathUtils.clamp((pos.x - originX) * 0.78, -span * 0.72, span * 0.72)
        mine.y = originY + (pos.y - originY) * 0.75
        if (i) mine.x += (mine.x >= originX ? -1 : 1) * span * 0.92
      })
    }
    if (flash === 0) elapsed += dt
    const progress = Math.min(1, elapsed / duration)
    const size = radius * Math.min(1, elapsed * 3.5)
    let collision = false
    for (let i = 0; i < count; i++) {
      const { body, marker, x, y } = mines[i]
      body.position.set(x, y, pos.z - 17 * (1 - progress))
      body.rotation.set(active * 1.23, active * 0.88 + i, active * 0.61)
      body.scale.setScalar(size)
      marker.position.set(x, y, pos.z)
      marker.scale.setScalar(size * (1.98 + 0.68 * (1 - progress)))
      collision ||=
        Math.hypot((pos.x - x) / (radius + unit * 0.65), (pos.y - y) / (radius + unit * 0.91)) < 1
    }
    warning.opacity = 0.48 + 0.48 * progress
    if (progress >= 1) {
      hit = collision
      if (hit) streak = 0
      else {
        streak++
        score += 10 * Math.min(streak, 5)
        if (score > record) {
          record = score
          try {
            localStorage.setItem('v5-dodge-best', String(record))
          } catch {
            /* session score only */
          }
        }
      }
      if (hud) hud.dataset.result = hit ? 'hit' : 'safe'
      display()
      flash = 0.52
      ripple.position.copy(pos)
      ripple.material.color.set(hit ? '#ff4b40' : '#78ffdf')
      for (const mine of mines) mine.body.visible = mine.marker.visible = false
      round++
      elapsed = 0
    }
    ripple.visible = flash > 0
    if (flash > 0) {
      flash = Math.max(0, flash - dt)
      ripple.scale.setScalar(unit * (1.2 + (0.52 - flash) * 3))
      ripple.material.opacity = flash * 1.8
      if (flash === 0) spawn = true
    }
  }
}
