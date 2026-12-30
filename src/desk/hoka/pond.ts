import { art, ELEMENTS, type Parts } from './genes'
import { paint } from './shader'

const ASSETS = '/projects/hoka/assets/'
export const COLORS = ['#ffd35f', '#98f966', '#4fbaff', '#ff6539', '#ff984c']
/** Seconds from pressing the button to an open shell, and to the end of the show. */
export const OPEN = 2.1,
  DONE = 3
// The painting has a large fish on each side. Above the reef it is read through its empty middle, so
// only water, light and the reef are left for the pond.
const code = `
uniform vec3 res,ring,tint;uniform vec2 pan,nest;uniform float time,flash;
uniform sampler2D pic0;
float caustic(vec2 p,float t){
  vec2 i=p;float c=1.;
  for(int n=0;n<4;n++){
    float a=t*(1.-3.5/float(n+1));
    i=p+vec2(cos(a-i.x)+sin(a+i.y),sin(a-i.y)+cos(a+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+a)/.005),p.y/(cos(i.y+a)/.005)));
  }
  return clamp(pow(abs(1.17-pow(c/4.,1.4)),8.),0.,1.);
}
void main(){
  vec2 at=gl_FragCoord.xy/res.z;at.y=res.y-at.y;
  vec2 far=at-ring.xy;
  float r=length(far),o=ring.z*620.;
  at+=normalize(far+.01)*sin((r-o)*.09)*exp(-pow((r-o)*.016,2.))*16.*max(0.,1.-ring.z);
  at+=vec2(sin(at.y*.021+time*.9),cos(at.x*.017-time*.7))*1.7;
  // The top and the reef keep their shape. A tall window only stretches the open water between them.
  float s=max(res.x*1.05,min(res.x*2.3,res.y*1.2))/1672.;
  float top=235.*s,reef=376.*s,v;
  if(at.y<top)v=at.y/s/941.;
  else if(at.y>res.y-reef)v=1.-(res.y-at.y)/s/941.;
  else v=mix(.25,.6,(at.y-top)/max(1.,res.y-reef-top));
  float x=(at.x-res.x*.5);
  float near=smoothstep(.6,1.,v);
  float u=.5+x/(1672.*s)-pan.x*mix(.006,.03,near);
  v-=pan.y*.02*near;
  float line=u<.24?.645:u<.7?.6:u<.84?mix(.6,.71,(u-.7)/.14):mix(.71,.645,smoothstep(.84,.96,u));
  vec3 open=texture2D(pic0,vec2(.5+x/res.x*.27,v)).rgb;
  vec3 c=mix(open,texture2D(pic0,vec2(u,clamp(v,0.,.995))).rgb,smoothstep(line-.025,line+.03,v));
  vec2 sun=at-vec2(res.x*.5,-res.y*.45);
  float a=atan(sun.x,sun.y);
  float rays=pow(.5+.5*sin(a*23.+time*.25+sin(a*9.-time*.17)*2.),3.)*(.6+.4*sin(a*51.-time*.4));
  c+=vec3(.3,.8,.72)*rays*.2*(1.-smoothstep(.05,.8,at.y/res.y));
  float floorAt=smoothstep(.8,.99,v);
  if(floorAt>0.)c+=vec3(.75,1.,.7)*caustic(mod(vec2(x/s*.011,(v-.8)*40.),6.283)-250.,time*.5)*floorAt*.4;
  float lit=exp(-length(at-nest)/(res.y*.36));
  c+=tint*lit*(.13+flash*1.25);
  c*=1.-.32*smoothstep(.5,1.1,length((at/res.xy-.5)*vec2(1.15,1.)));
  gl_FragColor=vec4(c,1.);
}`

type Spot = { x: number; y: number }
export type Slot = Spot & { w: number }
export type State = {
  parents: [number, number]
  /** The fish in the middle, once one has hatched or was picked from the collection. */
  child: Parts | null
  /** Seconds since the button was pressed, or null when no egg is on its way. */
  egg: number | null
  school: Parts[]
  slots: { father: Slot; mother: Slot; nest: Slot }
  look: Spot
  calm: boolean
}
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => {
  const k = clamp(v)
  return k * k * (3 - 2 * k)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const pulse = (t: number, at: number, r: number) => 1 - smooth(Math.abs(t - at) / r)
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

// Where the shell breaks: the same seam and branches as the game and its landing page.
const SEAM = [
  [-8, 76], [10, 44], [-11, 24], [14, 3], [-6, -14], [6, -35], [-17, -65],
  [-33, 29], [-49, 12], [35, 12], [50, -4], [-32, -24], [-42, -46], [29, -42],
] // prettier-ignore
const FROM = [0, 1, 2, 3, 4, 5, 2, 7, 3, 9, 4, 11, 5]
const DELAY = [0, 0.09, 0.2, 0.28, 0.42, 0.52, 0.18, 0.25, 0.35, 0.44, 0.4, 0.5, 0.58]

type Swimmer = Spot & { vx: number; vy: number; key: string; seed: number }

export function pond(host: HTMLElement, front: HTMLCanvasElement, redraw: () => void) {
  const ctx = front.getContext('2d')
  const sprites = new Map<string, HTMLCanvasElement | null>()
  /** The game art, lit from above like the pond. */
  const sprite = (src: string) => {
    const old = sprites.get(src)
    if (old !== undefined) return old
    sprites.set(src, null)
    const image = new Image()
    image.onload = () => {
      const w = 640,
        h = Math.round((w * image.naturalHeight) / image.naturalWidth)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const c = canvas.getContext('2d')
      if (!c) return
      c.drawImage(image, 0, 0, w, h)
      c.globalCompositeOperation = 'overlay'
      const light = c.createLinearGradient(0, 0, 0, h)
      light.addColorStop(0.1, 'rgba(214,255,240,.62)')
      light.addColorStop(0.55, 'rgba(255,190,120,.16)')
      light.addColorStop(1, 'rgba(0,44,62,.6)')
      c.fillStyle = light
      c.fillRect(0, 0, w, h)
      c.globalCompositeOperation = 'destination-in'
      c.drawImage(image, 0, 0, w, h)
      sprites.set(src, canvas)
      redraw()
    }
    image.src = src
    return null
  }
  const eggs = new Map<string, HTMLImageElement>()
  const egg = (element: number) => {
    const name = ELEMENTS[element]
    if (!eggs.has(name)) {
      const image = new Image()
      image.src = ASSETS + 'Egg' + name + '.png'
      eggs.set(name, image)
    }
    return eggs.get(name)!
  }

  let W = 0,
    H = 0,
    time = 0,
    ring = { x: 0, y: 0, age: 9 },
    turn = 0,
    lift = 0,
    call: (Spot & { left: number }) | null = null,
    opened = false,
    fresh = 9
  const pan = { x: 0, y: 0 }
  let school: Swimmer[] = []
  const scene = paint(code, [ASSETS + 'lagoon.webp'], () => {
    host.append(scene!.canvas)
    redraw()
  })
  const size = () => {
    W = host.clientWidth
    H = host.clientHeight
    const dots = Math.min(devicePixelRatio, 2)
    front.width = W * dots
    front.height = H * dots
    ctx?.setTransform(dots, 0, 0, dots, 0, 0)
    scene?.fit(W, H, Math.min(dots, 1.25))
    redraw()
  }
  const watch = new ResizeObserver(size)
  watch.observe(host)
  size()

  /** One picture cut into upright slices, so a fish can wave its tail and turn in depth. */
  function swim(
    c: CanvasRenderingContext2D,
    src: string,
    at: Spot,
    w: number,
    o: { right?: boolean; beat: number; turn?: number; calm: boolean },
  ) {
    const image = sprite(src)
    if (!image) return
    const h = (w * image.height) / image.width,
      angle = o.turn ?? 0,
      cos = Math.cos(angle),
      sin = Math.sin(angle)
    const spine = (u: number) => {
      const tail = clamp((u - 0.5) / 0.5),
        wave = o.calm ? 0 : tail * tail
      const near = 1 / (1 + (u - 0.5) * sin * 0.75)
      return {
        x: w * ((u - 0.5) * cos * near - wave * (0.018 + 0.028 * Math.sin(o.beat))),
        y: w * wave * 0.036 * Math.sin(o.beat - 1.9 * tail),
        h: h * near * (1 + 0.05 * wave * Math.cos(o.beat - 1.9 * tail)),
      }
    }
    c.save()
    c.translate(at.x, at.y)
    if (o.right) c.scale(-1, 1)
    const n = w < 110 ? 18 : 46
    let a = spine(0)
    for (let i = 0; i < n; i++) {
      const b = spine((i + 1) / n),
        cut = image.width / n
      c.save()
      c.transform(1, (b.y - a.y) / Math.max(0.5, b.x - a.x), 0, 1, a.x, a.y)
      c.drawImage(
        image,
        i * cut,
        0,
        cut,
        image.height,
        0,
        -a.h / 2,
        Math.max(0.5, b.x - a.x) + 0.7,
        a.h,
      )
      c.restore()
      a = b
    }
    c.restore()
  }
  function glint(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
    if (r < 0.4) return
    const glow = c.createRadialGradient(x, y, 0, x, y, r)
    glow.addColorStop(0, '#fff')
    glow.addColorStop(0.24, color + 'cc')
    glow.addColorStop(1, color + '00')
    c.fillStyle = glow
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  function shell(c: CanvasRenderingContext2D, t: number, element: number, at: Spot, size: number) {
    const image = egg(element),
      color = COLORS[element]
    const grow = smooth((t - 0.35) / 0.35),
      charge = smooth((t - 1.5) / 0.55)
    if (!grow || t > OPEN) return
    const rock = 4 * pulse(t, 0.95, 0.2) + 6 * pulse(t, 1.3, 0.2) + 4 * pulse(t, 1.7, 0.3)
    c.save()
    c.translate(at.x, at.y)
    c.rotate((-Math.sin(t * 26) * rock * Math.PI) / 180)
    c.scale((size / 214) * grow * (1 + 0.09 * charge), (size / 214) * grow * (1 + 0.09 * charge))
    c.globalAlpha = 1 - smooth((t - OPEN + 0.1) / 0.1)
    glint(c, 0, 0, 150 + 60 * charge, color)
    if (image.naturalWidth) c.drawImage(image, -107, -107, 214, 214)
    c.lineCap = 'round'
    FROM.forEach((j, i) => {
      const long = clamp((t - 0.95 - DELAY[i]) / 0.12)
      if (!long) return
      const [x, y] = SEAM[j],
        [toX, toY] = SEAM[i + 1]
      c.beginPath()
      c.moveTo(x, -y)
      c.lineTo(mix(x, toX, long), -mix(y, toY, long))
      c.lineWidth = i < 6 ? 3.6 : 2.2
      c.strokeStyle = '#371e18cd'
      c.stroke()
      if (!charge) return
      c.save()
      c.globalAlpha *= charge
      c.shadowColor = color
      c.shadowBlur = 22
      c.strokeStyle = '#fffbe6'
      c.stroke()
      c.restore()
    })
    c.restore()
  }
  function bubbles(c: CanvasRenderingContext2D) {
    c.strokeStyle = '#d8fff7'
    for (let i = 0; i < 22; i++) {
      const life = (time * (0.035 + (i % 5) * 0.011) + i * 0.618) % 1,
        r = 1.5 + (i % 4) * 1.3
      const x = ((i * 0.377) % 1) * W + Math.sin(time * 0.8 + i * 2) * 14,
        y = H * (1.02 - life * 1.06)
      c.globalAlpha = 0.5 * Math.sin(life * Math.PI)
      c.lineWidth = 1
      c.beginPath()
      c.arc(x, y, r, 0, 7)
      c.stroke()
    }
    c.globalAlpha = 1
  }
  function shoal(c: CanvasRenderingContext2D, dt: number, state: State) {
    const keys = state.school.map(art)
    // The newest ten swim behind the parents. The shelf keeps all of them.
    const live = keys.slice(-10)
    school = school.filter((fish) => live.includes(fish.key))
    for (const key of live)
      if (!school.some((fish) => fish.key === key))
        school.push({
          key,
          seed: Math.random() * 9,
          x: state.slots.nest.x,
          y: state.slots.nest.y,
          vx: 0,
          vy: 0,
        })
    if (call && (call.left -= dt) < 0) call = null
    for (const fish of school) {
      const s = fish.seed + time * 0.11
      const to = call
        ? { x: call.x + Math.cos(s * 9) * 46, y: call.y + Math.sin(s * 7) * 26 }
        : {
            x: W * (0.5 + 0.47 * Math.sin(s * 1.7 + fish.seed)),
            y: H * (0.4 + 0.24 * Math.sin(s * 2.3)),
          }
      const pull = call ? 2.6 : 0.7
      fish.vx += ((to.x - fish.x) * pull - fish.vx * 2.2) * dt
      fish.vy += ((to.y - fish.y) * pull - fish.vy * 2.2) * dt
      if (state.calm) Object.assign(fish, to)
      fish.x += fish.vx * dt
      fish.y += fish.vy * dt
      c.globalAlpha = 0.72
      swim(c, fish.key, fish, Math.min(96, W * 0.13), {
        right: fish.vx > 0,
        beat: time * 7 + fish.seed * 5,
        calm: state.calm,
      })
      c.globalAlpha = 1
    }
  }
  function frame(dt: number, state: State) {
    if (!ctx || !W) return
    const { slots, calm, look } = state
    time += dt
    ring.age += dt
    fresh += dt
    const ease = Math.min(1, dt * 4)
    pan.x += ((calm ? 0 : look.x) - pan.x) * ease
    pan.y += ((calm ? 0 : look.y) - pan.y) * ease
    const t = state.egg
    if (t === null) opened = false
    const element = state.child?.[1] ?? state.parents[0]
    if (t !== null && t >= OPEN && !opened) {
      opened = true
      fresh = 0
      ring = { x: slots.nest.x, y: slots.nest.y, age: 0 }
    }
    if (scene) {
      const [r, g, b] = rgb(COLORS[element])
      scene.set('time', calm ? 3 : time)
      scene.set('pan', pan.x, pan.y)
      scene.set('nest', slots.nest.x, slots.nest.y)
      scene.set('tint', r, g, b)
      scene.set('ring', ring.x, ring.y, calm ? 9 : ring.age)
      const rise = t === null ? 0 : smooth((t - 1.5) / 0.6) * 0.45 * (t < OPEN ? 1 : 0)
      scene.set('flash', calm ? 0 : Math.max(rise, Math.exp(-fresh * 3.2)))
      scene.draw(dt)
    }
    ctx.clearRect(0, 0, W, H)
    if (!calm) bubbles(ctx)
    shoal(ctx, dt, state)

    // ---- Parents: they come together over the egg, then swim back ----
    const meet = t === null ? 0 : smooth(t / 0.6) * (1 - smooth((t - 1.05) / 0.8))
    ;[slots.father, slots.mother].forEach((slot, i) => {
      const beat = time * (i ? 3.9 : 4.3) + i,
        side = i ? 1 : -1
      const at = {
        x:
          mix(slot.x, slots.nest.x + side * slot.w * 0.62, meet) +
          (calm ? 0 : Math.sin(time * 0.9 + i * 2) * 5),
        y: slot.y + (calm ? 0 : Math.sin(time * 1.3 + i * 2) * 5) - meet * 14,
      }
      const own = state.parents[i],
        color = COLORS[own]
      ctx.globalAlpha = 0.42
      glint(ctx, at.x, at.y, slot.w * 0.55, color)
      ctx.globalAlpha = 1
      swim(ctx, art([own, own, own, own]), at, slot.w, {
        right: !i,
        beat: beat * (1 + meet),
        turn: calm ? 0 : (i ? -1 : 1) * look.x * 0.55,
        calm,
      })
      if (t === null || calm || t > OPEN) return
      // Sparks of each parent's element spiral into the shell.
      for (let k = 0; k < 16; k++) {
        const life = clamp((t - 0.3 - k * 0.045) / 0.75)
        if (!life || life === 1) continue
        const angle = k * 0.7 + life * 5 * side
        const x = mix(at.x, slots.nest.x, smooth(life)) + Math.cos(angle) * 34 * (1 - life)
        const y = mix(at.y, slots.nest.y, smooth(life)) + Math.sin(angle) * 34 * (1 - life)
        glint(ctx, x, y, 5 + 8 * Math.sin(life * Math.PI), color)
      }
    })

    // ---- The egg, then the young fish ----
    if (t !== null) shell(ctx, t, element, slots.nest, slots.nest.w * 0.5)
    turn += ((calm ? 0 : look.x * 1.5) - turn) * ease
    lift += ((calm ? 0 : look.y * 16) - lift) * ease
    if (state.child && (t === null || t >= OPEN)) {
      const out = clamp(fresh / 0.55)
      const scale = calm || fresh > 3 ? 1 : 0.4 + 0.6 * smooth(out) + 0.12 * Math.sin(out * Math.PI)
      const at = { x: slots.nest.x, y: slots.nest.y + lift + (calm ? 0 : Math.sin(time * 1.5) * 6) }
      halo(ctx, at, slots.nest.w * 0.62, COLORS[element], calm)
      swim(ctx, art(state.child), at, slots.nest.w * scale, { beat: time * 4.6, turn, calm })
    }
    if (!calm && fresh < 1) {
      for (let i = 0; i < 18; i++) {
        const u = clamp((fresh - 0.02 * (i % 4)) / 0.9),
          reach = (1 - (1 - u) ** 2) * slots.nest.w * (0.46 + 0.1 * (i % 3))
        glint(
          ctx,
          slots.nest.x + Math.cos(i * 2.4) * reach,
          slots.nest.y + Math.sin(i * 2.4) * reach * 0.62 - 24 * u,
          (10 + (i % 3) * 5) * Math.sin(u * Math.PI),
          i % 2 ? COLORS[state.parents[0]] : COLORS[state.parents[1]],
        )
      }
      glint(ctx, slots.nest.x, slots.nest.y, slots.nest.w * 0.9 * pulse(fresh, 0, 0.3), '#fff2c4')
    }
  }
  function halo(c: CanvasRenderingContext2D, at: Spot, r: number, color: string, calm: boolean) {
    c.save()
    c.translate(at.x, at.y)
    c.scale(1, 0.72)
    c.rotate(calm ? 0 : time * 0.12)
    const light = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r)
    light.addColorStop(0, color + '66')
    light.addColorStop(0.6, color + '22')
    light.addColorStop(1, color + '00')
    c.fillStyle = light
    for (let i = 0; i < 12; i++) {
      c.beginPath()
      c.moveTo(0, 0)
      c.arc(0, 0, r, (i * Math.PI) / 6, (i * Math.PI) / 6 + 0.24)
      c.fill()
    }
    c.beginPath()
    c.arc(0, 0, r, 0, 7)
    c.fill()
    c.restore()
  }
  return {
    frame,
    /** Fetches the art of an egg and its fish while the parents are still meeting. */
    prepare(parts: Parts) {
      egg(parts[1])
      sprite(art(parts))
    },
    /** A touch on the water sends a ring and calls the small fish over. */
    touch(x: number, y: number) {
      ring = { x, y, age: 0.45 }
      call = { x, y, left: 3 }
    },
    free() {
      watch.disconnect()
      scene?.free()
      sprites.clear()
    },
  }
}
