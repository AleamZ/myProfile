

// Plays the animation of one product render (timelines.ts) on its server-rendered
// markup (`children`). Scales the 1200x740 render to the frame width; plays only
// while at least a quarter of it is on screen and the tab is visible; the button
// pauses it (end state shown). Owner 2026-10-25: renders play on every computer, also with
// the OS "reduce motion" / Windows "animation effects" setting on (they froze there); the
// pause button stays for anyone who wants them still. The markup itself never re-renders, so the timeline is the only
// thing that changes it.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { TimelineStrings } from './strings';
import { TIMELINES } from './timelines';
import type { RenderName } from './timelines';

export default function RenderPlayer({ name, t, plain = false, children }: {
  name: RenderName; t: TimelineStrings; plain?: boolean; children: ReactNode;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const updateRef = useRef<() => void>(() => {});

  useEffect(() => {
    const view = wrap.current?.querySelector<HTMLElement>('.rv');
    const r = view?.firstElementChild as HTMLElement | null;
    if (!view || !r) return;
    const def = TIMELINES[name];

    // Scale: --s = frame width / design width.
    const designW = parseFloat(getComputedStyle(view).getPropertyValue('--rw')) || 1200;
    const size = () => { if (view.clientWidth) r.style.setProperty('--s', (view.clientWidth / designW).toFixed(5)); };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(view);

    // Owner 2026-11-10: a render plays ONCE, from start to end, then stays on its end state (`final`); it never
    // loops while the visitor stays on it. It plays again only after it left the screen and comes back (or after
    // the pause button is pressed twice).
    let timers: number[] = [];
    let playing = false;
    let visible = false;
    let done = false;
    // Owner 2026-11-10 "a little faster": every timeline plays at SPEED times its written pace.
    const SPEED = 0.8;
    const sched = (ms: number, fn: () => void) => { timers.push(window.setTimeout(fn, ms * SPEED)); };
    const clear = () => { timers.forEach((id) => window.clearTimeout(id)); timers = []; };
    // End state: `final`, and `at-end` stops every looping spinner, caret or blinking dot (render.css); the live wires
    // keep flowing unless the visitor paused (`paused`).
    const still = () => { def.final(r, t); r.classList.add('at-end'); };
    const start = () => {
      r.classList.remove('at-end');
      def.reset(r, t);
      r.style.opacity = '1';
      for (const [ms, fn] of def.tl(r, t, sched)) sched(ms, () => { try { fn(); } catch { /* a missing node never breaks the page */ } });
      sched(def.dur, () => { timers = []; playing = false; done = true; still(); });
    };
    const update = () => {
      const should = visible && !pausedRef.current && !document.hidden;
      if (should && !playing && !done) { playing = true; start(); }
      else if (!should && playing) {
        playing = false;
        clear();
        r.style.opacity = '1';
        if (pausedRef.current) still();
      }
    };
    updateRef.current = () => { r.classList.toggle('paused', pausedRef.current); if (!pausedRef.current) done = false; update(); };
    still();

    const io = new IntersectionObserver((es) => {
      for (const e of es) visible = e.isIntersecting && e.intersectionRatio > 0.25;
      if (!visible) done = false;
      update();
    }, { threshold: [0, 0.25, 0.5] });
    io.observe(view);
    const onVis = () => update();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clear();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [name, t]);

  const toggle = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    updateRef.current();
  };

  return (
    <div ref={wrap} className={plain ? 'stage stage-wrap plain' : 'stage stage-wrap'}>
      {children}
      <button className="anim-toggle" type="button" aria-pressed={paused} aria-label={paused ? t.play : t.pause} onClick={toggle}>
        <svg className="icon i-pause" aria-hidden="true"><use href="#i-pause" /></svg>
        <svg className="icon i-play" aria-hidden="true"><use href="#i-playf" /></svg>
      </button>
    </div>
  );
}
