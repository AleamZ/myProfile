import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import './desk.css'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as Press } from 'react'
import { useLang } from '../i18n/LanguageProvider'
import { LANGS } from '../i18n/lang'
import { cv, modeLink } from '../v6/catalog'
import LookSelect from '../v6/LookSelect'
import { APPS, cvIcon } from './apps'
import Frame from './Frame'
import { still, useText } from './kit'
import Me from './Me'
import { chapterOf, placeOf, type AppId } from './route'

const BAR = 36,
  DOCK = 104
const phone = () => innerWidth <= 760 || innerHeight <= 500
type Win = {
  id: AppId
  x: number
  y: number
  w: number
  h: number
  /** Opens as a small widget; the dock or the green button makes it a full app. */
  mini: boolean
  full: boolean
  hidden: boolean
  moved: boolean
  go?: { section: string }
}
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b))
/** Where a window is drawn: above the dock, never over the menu bar, its title always in reach. The
 *  stored size stays as it was, so a window grows back when the browser does. */
const fitted = (o: Win): Win => {
  const w = Math.min(o.w, innerWidth - 24),
    h = Math.min(o.h, innerHeight - BAR - DOCK - 8)
  return {
    ...o,
    w,
    h,
    x: clamp(o.x, 130 - w, innerWidth - 130),
    y: clamp(o.y, BAR + 8, innerHeight - DOCK - 40),
  }
}
function place(id: AppId, mini = false): Win {
  const W = innerWidth,
    room = innerHeight - BAR - DOCK
  const at = (x: number, y: number, w: number, h: number): Win => {
    return { id, x, y, w, h, mini, full: false, hidden: false, moved: false }
  }
  if (id === 'me')
    return at(
      W * 0.042,
      BAR + room * 0.12,
      clamp(W * 0.37, 420, 640),
      clamp(room * 0.72, Math.min(428, room * 0.86), 500),
    )
  if (mini && id === 'hoka') {
    const w = clamp(W * 0.41, 380, 720)
    return at(W - w - W * 0.04, BAR + room * 0.07, w, w * 0.5625 + 38)
  }
  const player = Math.min(W * 0.785, W - 268)
  if (mini && id === 'sales-management') {
    const w = clamp(W * 0.27, 290, 420)
    return at(
      // The player beside it must not cover its button.
      Math.min(W * 0.49, player - w - 12),
      BAR + Math.min(room * 0.61, room - 228),
      w,
      clamp(room * 0.36, 220, 300),
    )
  }
  if (mini) return at(player, BAR + room - 276 - Math.max(0, room - 512) * 0.17, 252, 272)
  const [most, tall] = APPS.find((app) => app.id === id)!.size
  const w = Math.min(most, W - 72),
    h = Math.min(tall, room - 20)
  // Each app opens a little off the last one, so a window behind stays reachable.
  const step = (APPS.findIndex((app) => app.id === id) % 5) - 2
  return at((W - w) / 2 + step * 14, BAR + 12 + (room - 24 - h) / 2, w, h)
}
const usual = () => [
  place('hoka', true),
  place('sales-management', true),
  place('music-together', true),
  place('me'),
]
const section = (name?: string) => (name ? { section: name } : undefined)

export default function Desk({ ready }: { ready: () => void }) {
  const { lang, setLang } = useLang(),
    { t } = useText()
  const [asked] = useState(() => placeOf(location.hash))
  const [wins, set] = useState<Win[]>(() => [
    ...(phone() ? [] : usual()).filter((w) => w.id !== asked?.app),
    ...(asked ? [{ ...place(asked.app), go: section(asked.section) }] : []),
  ])
  const [small, narrow] = useState(phone),
    [, redraw] = useState(0)
  // The app that fills a phone's screen. Windows of the wide desktop stay as they are underneath.
  const [filling, fill] = useState<AppId | null>(asked?.app ?? null)
  const nodes = useRef(new Map<AppId, HTMLElement>()),
    icons = useRef(new Map<AppId, HTMLElement>()),
    back = useRef<Element | null>(null)
  const front = small ? filling : (wins.filter((w) => !w.hidden).slice(-1)[0]?.id ?? null)

  useEffect(ready, [ready])
  const laid = useRef(!phone())
  useEffect(() => {
    const fit = () => {
      narrow(phone())
      redraw((n) => n + 1)
      set((every) =>
        every.map((w) =>
          w.moved ? w : { ...place(w.id, w.mini), full: w.full, hidden: w.hidden, go: w.go },
        ),
      )
      if (phone() || laid.current) return
      laid.current = true
      set((every) => [...usual().filter((w) => !every.some((o) => o.id === w.id)), ...every])
    }
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [])
  useEffect(() => {
    // The app most visitors open first is fetched once the desktop has settled.
    const timer = setTimeout(() => void APPS[0].load().catch(() => {}), 1200)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    // On a wide screen the address follows the front window without filling the history.
    // An address that already opens it, like #skills, is more exact and stays.
    if (small || placeOf(location.hash)?.app === front) return
    const chapter = chapterOf(front)
    history.replaceState(
      null,
      '',
      location.pathname + location.search + (chapter === 'home' ? '' : '#' + chapter),
    )
  }, [small, front])

  const raise = useCallback((id: AppId) => {
    // The window in front is also the one that stays when the browser shrinks to a phone's width.
    fill(id === 'me' ? null : id)
    set((every) =>
      every[every.length - 1]?.id === id
        ? every
        : [...every.filter((w) => w.id !== id), every.find((w) => w.id === id)!],
    )
  }, [])
  /** Windows grow out of their icon and go back into it. A widget grows from where it is. */
  const zoom = (id: AppId, out: boolean, from?: DOMRect, then?: () => void) => {
    const el = nodes.current.get(id)
    if (!el || still() || !el.animate) return then?.()
    const a = el.getBoundingClientRect(),
      b =
        from ??
        icons.current.get(id)?.getBoundingClientRect() ??
        new DOMRect(innerWidth / 2 - 30, innerHeight - 70, 60, 60)
    const there = {
      transform: `translate(${b.x + b.width / 2 - a.x - a.width / 2}px, ${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.width / a.width}, ${b.height / a.height})`,
      opacity: from ? 1 : 0,
    }
    const here = { transform: 'none', opacity: 1 }
    const run = el.animate(out ? [here, there] : [there, { opacity: 1, offset: 0.5 }, here], {
      duration: out ? 230 : 330,
      easing: out ? 'cubic-bezier(.5,0,.8,.4)' : 'cubic-bezier(.16,.9,.3,1)',
    })
    if (then) run.finished.then(then, then)
  }
  const closing = useRef(new Set<AppId>()),
    fresh = useRef<{ id: AppId; from?: DOMRect } | null>(null),
    focusNext = useRef(false)
  const open = (id: AppId, to?: string, step = true) => {
    if (closing.current.delete(id))
      nodes.current
        .get(id)
        ?.getAnimations()
        .forEach((a) => a.cancel())
    const now = wins.find((w) => w.id === id)
    const visible = small ? filling === id : !!now && !now.hidden
    if (!visible || now?.mini) {
      fresh.current = {
        id,
        from: visible && now?.mini ? nodes.current.get(id)?.getBoundingClientRect() : undefined,
      }
      if (!visible) back.current = document.activeElement
    }
    set((every) => {
      const old = every.find((w) => w.id === id)
      const next = old && !old.mini ? { ...old, hidden: false } : place(id)
      return [...every.filter((w) => w.id !== id), { ...next, go: section(to) ?? old?.go }]
    })
    fill(id === 'me' ? null : id)
    // On a phone an app fills the screen, so the phone's own Back button has to lead home.
    if (small && step && filling !== id)
      history.pushState({ app: id, from: filling }, '', '#' + chapterOf(id))
    if (visible) nodes.current.get(id)?.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    if (focusNext.current) {
      focusNext.current = false
      const last = back.current as HTMLElement | null
      const usable =
        last?.isConnected && !last.closest('[inert],[hidden]') && last !== document.body
      const to = usable ? last : icons.current.get('guilink')
      to?.focus({ preventScroll: true })
    }
    if (!fresh.current) return
    const { id, from } = fresh.current
    fresh.current = null
    zoom(id, false, from)
    nodes.current.get(id)?.focus({ preventScroll: true })
  })
  const leave = (id: AppId, forget: boolean) => {
    closing.current.add(id)
    zoom(id, true, undefined, () => {
      if (!closing.current.delete(id)) return // opened again before it was gone
      fill((now) => (now === id ? null : now))
      if (small) history.replaceState(null, '', location.pathname + location.search)
      else
        set((every) => {
          const rest = every.filter((w) => w.id !== id),
            it = every.find((w) => w.id === id)
          return forget || !it ? rest : [{ ...it, hidden: true }, ...rest]
        })
      back.current = icons.current.get(id) ?? back.current
      focusNext.current = true
    })
  }
  const travel = useRef(() => {})
  useEffect(() => {
    // Back and Forward on a phone, and plain #links anywhere.
    travel.current = () => {
      const to = placeOf(location.hash)
      // Back returns to an app as it was left. Only a link asks for a section.
      if (to) open(to.app, history.state?.app ? undefined : to.section, false)
      else if (small && filling) leave(filling, false)
    }
  })
  useEffect(() => {
    const go = () => travel.current()
    addEventListener('popstate', go)
    return () => removeEventListener('popstate', go)
  }, [])

  const drag = (w: Win, raw: Win) => (e: Press<HTMLElement>) => {
    if (e.button || small || w.full || (e.target as HTMLElement).closest('button')) return
    const bar = e.currentTarget,
      from = { x: e.clientX - w.x, y: e.clientY - w.y }
    let last = w
    bar.setPointerCapture(e.pointerId)
    const move = (m: PointerEvent) => {
      last = fitted({ ...raw, x: m.clientX - from.x, y: m.clientY - from.y })
      const el = nodes.current.get(w.id)
      if (!el) return
      el.style.left = last.x + 'px'
      el.style.top = last.y + 'px'
    }
    const end = () => {
      bar.removeEventListener('pointermove', move)
      bar.removeEventListener('pointerup', end)
      bar.removeEventListener('pointercancel', end)
      const moved = last.x !== w.x || last.y !== w.y
      if (!moved) return
      set((every) =>
        every.map((o) => (o.id === w.id ? { ...o, x: last.x, y: last.y, moved: true } : o)),
      )
    }
    bar.addEventListener('pointermove', move)
    bar.addEventListener('pointerup', end)
    bar.addEventListener('pointercancel', end)
  }
  const grow = (w: Win) =>
    w.mini
      ? open(w.id)
      : set((every) => every.map((o) => (o.id === w.id ? { ...o, full: !o.full } : o)))
  const covered = small && !!front
  const icon = (id: AppId) => (el: HTMLElement | null) => {
    if (el) icons.current.set(id, el)
    else icons.current.delete(id)
  }
  const nameOf = (id?: AppId | null) => APPS.find((app) => app.id === id)?.name[lang]
  const homeName = t('Màn hình chính', 'Home screen', '홈 화면')
  // A fixed order keeps windows mounted, and so keeps their state, when another comes to the front.
  const order = [...wins].sort((a, b) => a.id.localeCompare(b.id))
  return (
    <div className="desk" data-small={small}>
      <header className="bar" inert={covered}>
        <a
          className="skip"
          href="#apps"
          onClick={(e) => {
            e.preventDefault()
            icons.current.get('guilink')?.focus()
          }}
        >
          {t('Bỏ qua tới các ứng dụng', 'Skip to the apps', '앱으로 건너뛰기')}
        </a>
        <button
          ref={icon('me')}
          className="brand"
          disabled={small}
          onClick={() => open('me')}
          aria-label={t(
            'AleamZ, mở cửa sổ Giới thiệu',
            'AleamZ, open the introduction',
            'AleamZ, 소개 창 열기',
          )}
        >
          <img src="/aleamz.png" width="22" height="22" alt="" />
          AleamZ
        </button>
        <a className="hire" href={modeLink(true)}>
          {t('Hồ sơ nhanh', 'Quick profile', '간단 프로필')}
        </a>
        <span className="gap" />
        <LookSelect
          now="desk"
          chapter={
            placeOf(location.hash)?.app === front
              ? location.hash.replace(/^#(case\/)?/, '')
              : chapterOf(front)
          }
        />
        <select
          aria-label={t('Ngôn ngữ', 'Language', '언어')}
          value={lang}
          onChange={(e) => setLang(LANGS.find((l) => l.code === e.target.value)!.code)}
        >
          {LANGS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
        <Clock />
      </header>
      <main>
        {small && (
          <div className="card" inert={covered}>
            <Me open={open} />
          </div>
        )}
        {order.map((raw) => {
          const w = fitted(raw),
            app = APPS.find((one) => one.id === w.id),
            z = wins.indexOf(raw) + 1
          const name = app?.name[lang] ?? t('Giới thiệu', 'About me', '소개')
          const from = small && history.state?.app === w.id ? nameOf(history.state.from) : undefined
          return (
            <section
              key={w.id}
              ref={(el) => {
                if (el) nodes.current.set(w.id, el)
                else nodes.current.delete(w.id)
              }}
              className="win"
              data-app={w.id}
              data-front={front === w.id}
              data-full={w.full}
              data-mini={w.mini && !small}
              hidden={w.hidden && !(small && filling === w.id)}
              inert={small && front !== w.id}
              tabIndex={-1}
              aria-label={name}
              style={
                small || w.full
                  ? { zIndex: z }
                  : { zIndex: z, left: w.x, top: w.y, width: w.w, height: w.h }
              }
              onPointerDownCapture={() => raise(w.id)}
              onFocusCapture={() => raise(w.id)}
            >
              <div
                className="title"
                onPointerDown={drag(w, raw)}
                onDoubleClick={(e) => {
                  if (!small && !(e.target as HTMLElement).closest('button')) grow(w)
                }}
              >
                {small ? (
                  <button
                    className="home"
                    onClick={() => (history.state?.app ? history.back() : leave(w.id, false))}
                  >
                    <svg viewBox="0 0 12 20" aria-hidden="true">
                      <path d="M10 2L2 10l8 8" />
                    </svg>
                    {from ?? homeName}
                  </button>
                ) : (
                  <div className="lights">
                    <button
                      aria-label={t(`Đóng ${name}`, `Close ${name}`, `${name} 닫기`)}
                      onClick={() => leave(w.id, true)}
                    />
                    <button
                      aria-label={t(`Thu nhỏ ${name}`, `Minimise ${name}`, `${name} 최소화`)}
                      onClick={() => leave(w.id, false)}
                    />
                    <button
                      aria-label={
                        w.full
                          ? t(`Thu lại ${name}`, `Restore ${name}`, `${name} 원래 크기로`)
                          : t(`Phóng to ${name}`, `Enlarge ${name}`, `${name} 크게 보기`)
                      }
                      onClick={() => grow(w)}
                    />
                  </div>
                )}
                <b>{name}</b>
              </div>
              <div className="body">
                {app ? (
                  <Frame app={app}>
                    <app.Body
                      mini={w.mini && !small}
                      shown={small ? filling === w.id : !w.hidden}
                      go={w.go}
                      open={open}
                    />
                  </Frame>
                ) : (
                  <Me open={open} />
                )}
              </div>
            </section>
          )
        })}
      </main>
      <nav className="dock" id="apps" aria-label={t('Ứng dụng', 'Apps', '앱')} inert={covered}>
        {APPS.map((app) => (
          <button
            key={app.id}
            ref={icon(app.id)}
            aria-label={app.name[lang]}
            data-id={app.id}
            data-on={wins.some((w) => w.id === app.id)}
            onPointerEnter={() => void app.load().catch(() => {})}
            onClick={() => open(app.id)}
          >
            {app.icon}
            <small>{(small ? app.short : app.name)[lang]}</small>
          </button>
        ))}
        <a href={cv} download aria-label={t('Tải CV', 'Download CV', '이력서 받기')}>
          {cvIcon}
          <small>{t('Tải CV', 'CV', '이력서')}</small>
        </a>
      </nav>
    </div>
  )
}

function Clock() {
  const { lang, t } = useText()
  const [now, tick] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => tick(new Date()), 10_000)
    return () => clearInterval(timer)
  }, [])
  return (
    <time className="clock" dateTime={now.toISOString()}>
      {t('TP.HCM', 'Ho Chi Minh City', '호찌민시')}{' '}
      {now.toLocaleTimeString(lang, {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })}
    </time>
  )
}
