import { paint } from '../hoka/shader'
import dayMap from './img/day-map.webp'
import nightMap from './img/night-map.webp'
import type { Kind, Trip } from './fishing'

// The maps say how near each part of the picture is (red) and where the water lies (green).
// The night picture is mirrored, which puts its open water where the day has it.
const PICTURE = 1920 / 804,
  /** Water added below the picture, as a share of its height. */
  MORE = 0.24
const code = `
uniform vec2 pan;uniform vec3 res;uniform vec4 box;uniform vec3 ring;uniform float time,night;
uniform sampler2D pic0,pic1,pic2,pic3;
float back(float v){return 1.-abs(mod(v,2.)-1.);}
vec3 look(sampler2D pic,sampler2D map,vec2 p,vec2 from,vec2 size){
  float d=texture2D(map,clamp(p,0.,1.)).r;
  d=max(d,smoothstep(.9,1.2,p.y));
  p+=(d-.45)*pan;
  float water=max(texture2D(map,clamp(p,0.,1.)).g,smoothstep(.97,1.01,p.y));
  float close=smoothstep(.55,1.24,p.y);
  float k=mix(210.,54.,close);
  float a=p.y*k+time*1.5+sin(p.x*17.+time*.5)*1.6;
  vec2 wave=vec2(sin(a)+.5*sin(a*.53+p.x*41.-time*.9),.6*cos(a*.8-p.x*29.))*mix(.0009,.0044,close);
  vec2 far=(p-ring.xy)*vec2(${PICTURE.toFixed(3)},2.6);
  float r=length(far),o=ring.z*.34;
  wave+=normalize(far+.0001)*sin((r-o)*90.)*exp(-pow((r-o)*22.,2.))*.007*max(0.,1.-ring.z*.7);
  p+=wave*water;
  vec3 here=texture2D(pic,clamp(p,0.,1.)).rgb;
  vec2 q=from+size*vec2(back(p.x*1.3),back((p.y-1.)*1.9+.2));
  vec3 more=texture2D(pic,q).rgb*mix(1.,.8,smoothstep(1.,1.26,p.y));
  vec3 c=mix(here,more,smoothstep(.975,1.03,p.y+.012*sin(p.x*46.+time*.7)));
  float spark=pow(max(0.,sin(a*1.7+p.x*63.)*sin(p.x*97.-a*.6+time)),14.);
  return c+water*spark*mix(.12,.34,close);
}
void main(){
  vec2 at=gl_FragCoord.xy/res.z;
  vec2 p=(vec2(at.x,res.y-at.y)-box.xy)/box.zw;
  vec3 a=vec3(0.),b=vec3(0.);
  if(night<1.)a=look(pic0,pic1,p,vec2(0.,.86),vec2(.27,.14));
  if(night>0.)b=look(pic2,pic3,vec2(1.-p.x,p.y),vec2(.7,.84),vec2(.29,.15));
  gl_FragColor=vec4(mix(a,b,night),1.);
}`

type Spot = { x: number; y: number }
type Drop = Spot & { vx: number; vy: number; age: number; size: number }
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (v: number) => {
  const k = Math.min(1, Math.max(0, v))
  return k * k * (3 - 2 * k)
}
export type View = {
  trip: Trip
  night: boolean
  /** No drifting, sparks or splashes: only what the game needs. */
  calm: boolean
  /** Where the pointer is, from -0.5 to 0.5. */
  look: Spot
  /** Width that no panel covers. */
  room: number
}

/** Draws the lake: the real picture given depth and moving water, then the visitor's own rod. */
export function lake(host: HTMLElement, front: HTMLCanvasElement, fish: Record<Kind, string>) {
  const ctx = front.getContext('2d')
  const sprites = {} as Record<Kind, HTMLImageElement>
  for (const [kind, src] of Object.entries(fish)) {
    sprites[kind as Kind] = new Image()
    sprites[kind as Kind].src = src
  }
  let stale = true
  const scene = paint(
    code,
    [
      '/projects/hamlet/assets/hero.webp',
      dayMap,
      '/projects/hamlet/assets/gallery/night-fishing.webp',
      nightMap,
    ],
    () => {
      stale = true
      host.append(scene!.canvas)
    },
  )
  let W = 0,
    H = 0,
    box = { x: 0, y: 0, w: 1, h: 1 }
  const size = () => {
    W = host.clientWidth
    H = host.clientHeight
    const dots = Math.min(devicePixelRatio, 2)
    front.width = W * dots
    front.height = H * dots
    ctx?.setTransform(dots, 0, 0, dots, 0, 0)
    scene?.fit(W, H, Math.min(dots, 1.5))
    stale = true
  }
  const watch = new ResizeObserver(size)
  watch.observe(host)
  size()

  let time = 0,
    dark = -1,
    before: Trip['phase'] = 'idle',
    ring = { x: 0, y: 0, age: 9 }
  const pan = { x: 0, y: 0 }
  // Where the float last touched the water.
  let last: Spot = { x: 0, y: 0 }
  let drops: Drop[] = []
  const splash = (at: Spot, many: number, force: number) => {
    for (let i = 0; i < many; i++)
      drops.push({
        ...at,
        vx: (Math.random() - 0.5) * 170 * force,
        vy: -(60 + Math.random() * 210) * force,
        age: 0,
        size: 1 + Math.random() * 2.6,
      })
  }
  const ripple = (at: Spot) => {
    ring = { x: (at.x - box.x) / box.w, y: (at.y - box.y) / box.h, age: 0 }
  }

  function frame(dt: number, view: View) {
    if (!ctx || !W) return
    const { trip, calm, room } = view
    time += dt
    ring.age += dt * 0.75
    const target = view.night ? 1 : 0
    dark =
      dark < 0 || calm
        ? target
        : dark + Math.sign(target - dark) * Math.min(dt * 1.1, Math.abs(target - dark))
    const ease = Math.min(1, dt * 3.4)
    pan.x += ((calm ? 0 : view.look.x) - pan.x) * ease
    pan.y += ((calm ? 0 : view.look.y) - pan.y) * ease

    const wide = room > H * 0.95
    const high = Math.max(H / (1 + MORE), (W * 1.03) / PICTURE)
    const w = high * PICTURE
    const home = { x: room * (wide ? 0.23 : 0.36), y: 0 }
    // The float lands on open water beside the jetty, in both pictures.
    box = {
      x: Math.max(W - w * 0.985, Math.min(-w * 0.015, home.x - w * 0.27)),
      y: H - high * (1 + MORE),
      w,
      h: high,
    }
    home.x = box.x + w * 0.27 - 0.5 * pan.x * w * 0.05
    home.y = box.y + high * (wide ? 0.97 : 1.02) - 0.5 * pan.y * high * 0.05
    if (scene && (!calm || stale || trip.phase !== before || dark % 1)) {
      scene.set('box', box.x, box.y, box.w, box.h)
      scene.set('pan', pan.x * 0.05, pan.y * 0.05)
      scene.set('ring', ring.x, ring.y, calm ? 9 : ring.age)
      scene.set('time', calm ? 0 : time)
      scene.set('night', dark)
      scene.draw(dt)
      stale = false
    }
    ctx.clearRect(0, 0, W, H)
    if (!calm) glow(ctx)

    // ---- Rod and float ----
    const unit = Math.min(1, H / 520)
    const hand = { x: room * (wide ? 0.8 : 1.02), y: H + 24 }
    const pull = trip.phase === 'reel' ? trip.tension : trip.phase === 'bite' ? 0.35 : 0.06
    const tip = { x: room * (wide ? 0.54 : 0.72), y: H * (wide ? 0.36 : 0.3) }
    if (!calm) tip.y += Math.sin(time * 1.3) * 3
    if (trip.phase === 'cast') {
      const back = smooth(trip.t / 0.24) * (1 - smooth((trip.t - 0.26) / 0.16))
      const over = smooth((trip.t - 0.26) / 0.16) * (1 - smooth((trip.t - 0.44) / 0.4))
      tip.x += back * room * 0.24 - over * room * 0.07
      tip.y += -back * H * 0.12 + over * H * 0.16
    }
    tip.x += (home.x - tip.x) * pull * 0.24
    tip.y += (home.y - tip.y) * pull * 0.42
    const bobber = { ...home }
    let under = 0
    if (trip.phase === 'idle' || trip.phase === 'lost' || trip.phase === 'caught') {
      const swing = calm ? 0 : Math.sin(time * 1.9) * 9
      bobber.x = tip.x + swing
      bobber.y = tip.y + H * 0.2
    } else if (trip.phase === 'cast') {
      const k = smooth((trip.t - 0.34) / 0.5)
      bobber.x = mix(tip.x, home.x, k)
      bobber.y = mix(tip.y + H * 0.12 * (1 - k), home.y, k) - Math.sin(k * Math.PI) * H * 0.2
    } else if (trip.phase === 'wait') {
      bobber.y += calm ? 0 : Math.sin(time * 2.4) * 2.4
      // A small tremble just before the bite tells an attentive visitor to get ready.
      if (trip.delay - trip.t < 0.5) under = 3 * Math.abs(Math.sin(trip.t * 17))
    } else if (trip.phase === 'bite') {
      under = 13 * unit + (calm ? 0 : 5 * Math.sin(trip.t * 15))
      bobber.x += calm ? 0 : Math.sin(trip.t * 11) * 4
    } else {
      bobber.x = mix(home.x, mix(home.x, hand.x, 0.4), trip.near)
      bobber.x += Math.sin(trip.t * 2.3) * 34 * unit * (1 - trip.near * 0.6)
      bobber.y += trip.near * H * 0.05 + Math.sin(trip.t * 1.6) * 7
      under = 9 * unit
    }
    const wet = !['idle', 'lost', 'caught', 'cast'].includes(trip.phase)
    if (trip.phase !== before) {
      if (trip.phase === 'wait') {
        ripple(home)
        splash(home, 10, 0.55)
      }
      if (trip.phase === 'bite') {
        ripple(home)
        splash(home, 14, 0.7)
      }
      if (trip.phase === 'caught' || (trip.phase === 'lost' && before !== 'wait')) {
        ripple(last)
        splash(last, 34, 1.25)
      }
      before = trip.phase
    }
    if (trip.phase === 'reel' && Math.random() < dt * 9) {
      splash(bobber, 3, 0.5)
      if (ring.age > 0.6) ripple(bobber)
    }
    if (wet) last = bobber

    if (trip.phase === 'wait' || trip.phase === 'bite' || trip.phase === 'reel')
      shadow(ctx, trip, bobber, unit, calm)
    if (wet) {
      ctx.strokeStyle = '#ffffff99'
      ctx.lineWidth = 1.4
      for (let i = 0; i < 2; i++) {
        const age = calm ? 0.4 + i * 0.3 : (time * 0.55 + i / 2) % 1
        ctx.globalAlpha = (1 - age) * 0.75
        ctx.beginPath()
        ctx.ellipse(bobber.x, bobber.y + 2, (9 + age * 34) * unit, (3 + age * 11) * unit, 0, 0, 7)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }
    ctx.strokeStyle = '#fffffff0'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(tip.x, tip.y)
    const slack = trip.phase === 'reel' ? (1 - trip.tension) * 0.16 : wet ? 0.16 : 0
    ctx.quadraticCurveTo(
      (tip.x + bobber.x) / 2,
      (tip.y + bobber.y) / 2 + H * slack,
      bobber.x,
      bobber.y - 9 * unit + under,
    )
    ctx.stroke()
    float(ctx, bobber, under, unit, wet)
    if (trip.phase === 'bite') alarm(ctx, { x: bobber.x, y: bobber.y - 62 * unit }, unit, calm)
    rod(ctx, hand, tip, pull, unit)

    if (calm) drops = []
    drops = drops.filter((d) => d.age < 0.9)
    ctx.fillStyle = '#eefaff'
    for (const d of drops) {
      d.age += dt
      d.vy += 560 * dt
      d.x += d.vx * dt
      d.y += d.vy * dt
      ctx.globalAlpha = Math.max(0, 1 - d.age * 1.15)
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.size, 0, 7)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    if (trip.phase === 'caught' && !calm && trip.t < 0.85) {
      // Out of the water, over the jetty and towards the visitor.
      const k = trip.t / 0.85,
        img = sprites[trip.kind]
      const wideAs = mix(46, 210, k) * unit
      ctx.save()
      ctx.translate(
        mix(last.x, hand.x - room * 0.16, k),
        last.y - Math.sin(k * Math.PI * 0.82) * H * 0.42,
      )
      ctx.rotate(mix(1.1, -0.35, k) + Math.sin(k * 24) * 0.09)
      ctx.globalAlpha = 1 - smooth((k - 0.82) / 0.18)
      if (img.naturalWidth)
        ctx.drawImage(
          img,
          -wideAs / 2,
          -wideAs / 3.4,
          wideAs,
          (wideAs * img.naturalHeight) / img.naturalWidth,
        )
      ctx.restore()
    }
  }
  function glow(c: CanvasRenderingContext2D) {
    for (let i = 0; i < 16; i++) {
      const x = ((i * 0.618 + time * 0.006 * (1 + (i % 3))) % 1) * W,
        y = H * (0.2 + ((i * 0.37) % 0.5)) + Math.sin(time * 0.7 + i) * 16
      const size = dark > 0.5 ? 9 : 4
      const light = c.createRadialGradient(x, y, 0, x, y, size)
      const strength = 0.45 + 0.45 * Math.sin(time * 1.4 + i * 2)
      light.addColorStop(
        0,
        dark > 0.5 ? `rgba(240,255,150,${strength})` : `rgba(255,252,214,${strength * 0.7})`,
      )
      light.addColorStop(1, 'rgba(230,255,120,0)')
      c.fillStyle = light
      c.fillRect(x - size, y - size, size * 2, size * 2)
    }
  }
  return {
    frame,
    /** The visitor touches the water. */
    touch: (x: number, y: number) => ripple({ x, y }),
    free() {
      watch.disconnect()
      scene?.free()
    },
  }
}

function shadow(c: CanvasRenderingContext2D, trip: Trip, at: Spot, unit: number, calm: boolean) {
  const close = trip.phase === 'wait' ? smooth(trip.t / trip.delay) : 1
  const angle = calm ? 2.6 : trip.phase === 'reel' ? trip.t * 2.1 : 2.4 + trip.t * 0.9
  const reach = mix(150, trip.phase === 'reel' ? 16 : 30, close) * unit
  const long = { perch: 30, carp: 36, loach: 40 }[trip.kind] * unit
  c.save()
  c.translate(at.x + Math.cos(angle) * reach, at.y + 12 * unit + Math.sin(angle) * reach * 0.3)
  c.rotate(Math.sin(angle) * 0.35)
  c.scale(Math.sin(angle) > 0 ? 1 : -1, 0.42)
  c.globalAlpha = 0.16 + 0.34 * close
  c.fillStyle = '#062a3a'
  c.beginPath()
  c.ellipse(0, 0, long, trip.kind === 'loach' ? long * 0.26 : long * 0.46, 0, 0, 7)
  const flick = calm ? 0 : Math.sin(trip.t * 13) * 7
  c.moveTo(-long * 0.8, 0)
  c.lineTo(-long * 1.5, -long * 0.45 + flick)
  c.lineTo(-long * 1.5, long * 0.45 + flick)
  c.fill()
  c.restore()
}
function float(c: CanvasRenderingContext2D, at: Spot, under: number, unit: number, wet: boolean) {
  const r = 9 * unit
  c.save()
  if (wet) {
    // Whatever is below the surface is not drawn.
    c.beginPath()
    c.rect(at.x - 40, at.y - 90, 80, 93)
    c.clip()
  }
  c.translate(at.x, at.y + under)
  c.fillStyle = '#7a4320'
  c.fillRect(-1.6 * unit, -r * 2.5, 3.2 * unit, r * 1.8)
  const red = c.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.2)
  red.addColorStop(0, '#ff9b84')
  red.addColorStop(0.5, '#e23b26')
  red.addColorStop(1, '#96170f')
  c.fillStyle = red
  c.beginPath()
  c.arc(0, 0, r, 0, 7)
  c.fill()
  c.fillStyle = '#fff7e8'
  c.beginPath()
  c.arc(0, 0, r, 0.35, Math.PI - 0.35)
  c.fill()
  c.restore()
}
function alarm(c: CanvasRenderingContext2D, at: Spot, unit: number, calm: boolean) {
  const r = (21 + (calm ? 0 : 3 * Math.sin(performance.now() / 70))) * unit
  c.fillStyle = '#fff6d8'
  c.strokeStyle = '#c23b1e'
  c.lineWidth = 3
  c.beginPath()
  c.arc(at.x, at.y, r, 0, 7)
  c.fill()
  c.stroke()
  c.fillStyle = '#c23b1e'
  c.fillRect(at.x - 2.6 * unit, at.y - r * 0.58, 5.2 * unit, r * 0.68)
  c.beginPath()
  c.arc(at.x, at.y + r * 0.42, 3.2 * unit, 0, 7)
  c.fill()
}
function rod(c: CanvasRenderingContext2D, hand: Spot, tip: Spot, pull: number, unit: number) {
  const bow = { x: mix(hand.x, tip.x, 0.42) + 26 * pull, y: mix(hand.y, tip.y, 0.66) - 70 * pull }
  const at = (k: number): Spot => {
    const a = (1 - k) * (1 - k),
      b = 2 * (1 - k) * k,
      e = k * k
    return { x: a * hand.x + b * bow.x + e * tip.x, y: a * hand.y + b * bow.y + e * tip.y }
  }
  const stick = (from: number, to: number, width: number, color: string, shift = 0) => {
    c.strokeStyle = color
    const n = Math.max(1, Math.round((to - from) * 30))
    for (let i = 0; i < n; i++) {
      const k = from + ((to - from) * i) / n,
        a = at(k),
        b = at(k + (to - from) / n + 0.004)
      c.lineWidth = Math.max(1.4, mix(17, 3, k) * width * unit)
      c.beginPath()
      c.moveTo(a.x + shift * mix(1, 0.3, k), a.y)
      c.lineTo(b.x + shift * mix(1, 0.3, k), b.y)
      c.stroke()
    }
  }
  c.lineCap = 'round'
  stick(0, 1, 1.28, '#2b1509')
  stick(0, 1, 1, '#8a4b22')
  stick(0, 1, 0.42, '#c98243', -3 * unit)
  for (const k of [0.22, 0.44, 0.66, 0.84]) {
    stick(k, k + 0.035, 1.5, '#3b1d0d')
    stick(k + 0.004, k + 0.03, 1.2, '#e0b36c')
  }
}
