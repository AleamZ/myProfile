import { LENS, pose } from './flight'
import { river } from './river'
import { stops } from './stops'

/**
 * The browser builds a small GPU program the first time it draws each kind of shadow, gradient or
 * tilted picture. On a first visit that takes up to a third of a second each, in the middle of the
 * flight. So the story is drawn once, too faint to see, while the loading screen is still up.
 */
export function rehearse(view: HTMLElement) {
  const boot = document.getElementById('boot')
  if (!boot || boot.dataset.step === '3') return () => {}
  const copy = view.cloneNode(true) as HTMLElement
  copy.inert = true
  copy.setAttribute('aria-hidden', 'true')
  for (const node of copy.querySelectorAll('[id]')) node.removeAttribute('id')
  const box = document.createElement('div')
  box.className = 'st st-rehearsal'
  box.append(copy)
  document.body.append(box)
  const w = copy.clientWidth,
    h = copy.clientHeight
  const water = river(
    copy.querySelector('canvas')!,
    stops.map((s) => s.glow),
  )
  water.size()
  copy.querySelectorAll<HTMLElement>('.st-sky i').forEach((tint, i) => {
    tint.style.opacity = i < 2 ? '0.5' : '0'
  })
  // A photo, because those take a path of their own through the graphics card.
  const photo = new Image()
  photo.src = stops[0].shots[0].src + '-s.webp'
  const items = [...copy.querySelectorAll<HTMLElement>('.st-stop')]
  for (const item of items) {
    item.style.perspectiveOrigin = '70% 45%'
    for (const shot of item.querySelectorAll<HTMLElement>('.st-shot')) {
      shot.prepend(photo.cloneNode())
    }
  }
  const kinds = [
    stops.findIndex((s) => s.id === 'pascal'),
    stops.findIndex((s) => s.cards),
    stops.findIndex((s) => s.shots.some((shot) => shot.sound)),
  ]
  let frame = 0,
    count = 0
  const draw = () => {
    // A few frames for each stop that shows something of its own, with the next one far behind it.
    const turn = kinds[Math.floor(count / 5)]
    items.forEach((item, i) => {
      const shown = i === turn || i === turn + 1
      item.style.visibility = shown ? 'visible' : 'hidden'
      if (!shown) return
      for (const node of item.querySelectorAll<HTMLElement>('[data-at]')) {
        const [x, y, width, depth = 0] = node.dataset.at!.split(',').map(Number)
        const at = pose(i === turn ? 0.12 : -0.4, x * 6, depth)
        node.style.width = width * 6 + 'px'
        node.style.opacity = i === turn ? '1' : '0.5'
        node.style.transform = `translate(-50%,-50%) translate3d(${w * 0.7 + at.x}px,${h * 0.45 + y * 6}px,${at.z}px) rotateY(3deg) rotateX(2deg)`
      }
    })
    water.paint(turn + 0.3, w * 0.7, h * 0.45, 1)
    if (++count < kinds.length * 5 && boot.dataset.step !== '3') frame = requestAnimationFrame(draw)
    else end()
  }
  const end = () => {
    cancelAnimationFrame(frame)
    box.remove()
  }
  copy.style.setProperty('perspective', LENS + 'px')
  let ended = false
  photo
    .decode?.()
    .catch(() => {})
    .then(() => {
      if (!ended) frame = requestAnimationFrame(draw)
    })
  return () => {
    ended = true
    end()
  }
}
