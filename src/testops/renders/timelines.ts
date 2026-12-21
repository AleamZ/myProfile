// Animations of the product renders: for each render, a timeline of small DOM
// changes (class toggles, text, CSS custom properties) on the server-rendered
// markup. Only transform / opacity / colour transitions are animated (render.css).
// Driven by RenderPlayer (play when visible, pause on demand, static for
// prefers-reduced-motion). Ported from the approved landing-v3 build.
import type { TimelineStrings } from './strings.ts';

export type RenderName = 'flow' | 'flowmobile' | 'vars' | 'api' | 'db' | 'mobile' | 'tm' | 'report' | 'record' | 'load' | 'mock' | 'sched' | 'cicd' | 'exit' | 'apirun' | 'dbcheck' | 'ios' | 'gesture' | 'push' | 'aistep' | 'yourai' | 'hands' | 'agents' | 'parallel' | 'aicode' | 'hub' | 'hubsec' | 'security' | 'env' | 'build';
type Sched = (ms: number, fn: () => void) => void;
type Step = [number, () => void];

export interface Timeline {
  /** Starting state of a cycle. */
  reset(r: HTMLElement, t: TimelineStrings): void;
  /** End state, shown when paused and for reduced motion. */
  final(r: HTMLElement, t: TimelineStrings): void;
  /** Steps of one cycle, as [ms from start, action]. */
  tl(r: HTMLElement, t: TimelineStrings, sched: Sched): Step[];
  /** Length of one cycle in ms. */
  dur: number;
}

const $ = (r: ParentNode, s: string) => r.querySelector<HTMLElement>(s);
const $$ = (r: ParentNode, s: string) => Array.from(r.querySelectorAll<HTMLElement>(s));
const on = (el: Element | null, v = true) => { el?.classList.toggle('on', v); };
const setS = (el: Element | null, s: string) => { el?.setAttribute('data-s', s); };
const text = (el: Element | null, t: string) => { if (el) el.textContent = t; };
const fill = (s: string, n: number) => s.replace('{n}', String(n));

/** Point in render coordinates (the render is drawn at 1200x740 and scaled). */
function pos(r: HTMLElement, el: Element, fx = 0.5, fy = 0.5) {
  const rr = r.getBoundingClientRect();
  const t = el.getBoundingClientRect();
  const s = rr.width / r.offsetWidth || 1;
  return { x: (t.left - rr.left + t.width * fx) / s, y: (t.top - rr.top + t.height * fy) / s };
}
function cursorTo(r: HTMLElement, el: Element | null, fx?: number, fy?: number) {
  const c = $(r, '.cur-ptr');
  if (!c || !el) return;
  const p = pos(r, el, fx, fy);
  c.style.opacity = '1';
  c.style.setProperty('--cx', `${p.x - 3}px`);
  c.style.setProperty('--cy', `${p.y - 2}px`);
}
function cursorAt(r: HTMLElement, x: number, y: number, hide = false) {
  const c = $(r, '.cur-ptr');
  if (!c) return;
  c.style.setProperty('--cx', `${x}px`);
  c.style.setProperty('--cy', `${y}px`);
  c.style.opacity = hide ? '0' : '1';
}
function click(r: HTMLElement) {
  const c = $(r, '.cur-ptr');
  if (!c) return;
  c.classList.remove('click');
  void c.offsetWidth;
  c.classList.add('click');
}

/* 1. Flow run (hero) */
const flowGroups: Record<string, string[]> = { g1: ['s1', 's2'], g2: ['s3', 's4'], g3: ['s5', 's6'], g4: ['s7', 's8'] };
const flowEdgeAfter: Record<string, string> = { g1: 'e1', g2: 'e2', g3: 'e3' };
const groupOf = (sid: string) => Object.keys(flowGroups).find((g) => flowGroups[g].includes(sid)) ?? 'g1';
function flowCounts(r: HTMLElement, t: TimelineStrings, n: number) {
  text($(r, '[data-pass]'), fill(t.passedN, n));
  text($(r, '[data-sum]'), n === 0 ? t.neverRun : fill(t.summaryN, n));
}
const flow: Timeline = {
  reset(r, t) {
    r.classList.remove('running');
    $$(r, '[data-step]').forEach((s) => { setS(s, 'idle'); s.classList.remove('cur'); });
    $$(r, '.gn').forEach((g) => g.classList.remove('ok', 'act'));
    $$(r, '.edges .ok, [data-log], .toast').forEach((e) => on(e, false));
    const pr = $(r, '.progress');
    if (pr) pr.style.transform = 'scaleX(0)';
    flowCounts(r, t, 0);
    text($(r, '[data-when]'), t.ready);
    text($(r, '.rl'), t.runAll);
    cursorAt(r, 980, 470);
  },
  final(r, t) {
    $$(r, '[data-step]').forEach((s) => setS(s, 'ok'));
    $$(r, '.gn').forEach((g) => g.classList.add('ok'));
    $$(r, '.edges .ok, [data-log], .toast').forEach((e) => on(e));
    const pr = $(r, '.progress');
    if (pr) pr.style.transform = 'scaleX(1)';
    flowCounts(r, t, 8);
    text($(r, '[data-when]'), t.lastRun);
    text($(r, '.rl'), t.rerunAll);
    cursorAt(r, 0, 0, true);
  },
  tl(r, t) {
    const order = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
    const steps: Step[] = [
      [500, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [1500, () => { click(r); r.classList.add('running'); }],
    ];
    order.forEach((sid, i) => {
      const st = $(r, `[data-step="${sid}"]`);
      const g = groupOf(sid);
      steps.push([1800 + i * 430, () => { setS(st, 'run'); st?.classList.add('cur'); $(r, `[data-group="${g}"]`)?.classList.add('act'); }]);
      steps.push([1800 + i * 430 + 300, () => {
        setS(st, 'ok');
        st?.classList.remove('cur');
        on($(r, `[data-log="${sid}"]`));
        const pr = $(r, '.progress');
        if (pr) pr.style.transform = `scaleX(${(i + 1) / 8})`;
        flowCounts(r, t, i + 1);
        const gs = flowGroups[g];
        if (gs[gs.length - 1] === sid) {
          const ge = $(r, `[data-group="${g}"]`);
          ge?.classList.remove('act');
          ge?.classList.add('ok');
          $$(r, `[data-edge="${flowEdgeAfter[g]}"]`).forEach((e) => on(e));
        }
      }]);
    });
    steps.push([5400, () => {
      r.classList.remove('running');
      text($(r, '.rl'), t.rerunAll);
      text($(r, '[data-when]'), t.lastRun);
      on($(r, '.toast'));
      cursorAt(r, 1010, 380);
    }]);
    return steps;
  },
  dur: 10000,
};

/* 2. Variables passed between steps */
const vars: Timeline = {
  reset(r) {
    const d = $(r, '.var-dot');
    if (d) {
      d.style.transition = 'none';
      d.style.opacity = '0';
      d.style.setProperty('--dx', '0px');
      d.style.setProperty('--dy', '0px');
    }
    $$(r, '.glow').forEach((e) => e.classList.remove('glow'));
    $(r, '[data-group="g2"]')?.classList.remove('act');
    cursorAt(r, 0, 0, true);
  },
  final() { /* the idle picture is the end state */ },
  tl(r) {
    const out = $(r, '[data-chip="out"]');
    const inn = $(r, '[data-chip="in"]');
    const kv = $(r, '[data-kv="orderId"]');
    const d = $(r, '.var-dot');
    const stepOf = (el: Element | null) => el?.closest('.st');
    let dx = 0;
    let dy = 0;
    if (!out || !inn || !d) return [];
    return [
      [400, () => { kv?.classList.add('glow'); stepOf(out)?.classList.add('glow'); }],
      [1300, () => {
        const a = pos(r, out);
        const b = pos(r, inn);
        d.style.transition = 'none';
        d.style.left = `${a.x}px`;
        d.style.top = `${a.y}px`;
        d.style.setProperty('--dx', '0px');
        d.style.setProperty('--dy', '0px');
        void d.offsetWidth;
        d.style.transition = '';
        d.style.opacity = '1';
        dx = b.x - a.x;
        dy = b.y - a.y;
      }],
      [1500, () => { d.style.setProperty('--dx', `${dx}px`); d.style.setProperty('--dy', `${dy}px`); }],
      [2650, () => { d.style.opacity = '0'; stepOf(inn)?.classList.add('glow'); $(r, '[data-group="g2"]')?.classList.add('act'); }],
      [4300, () => { $(r, '[data-group="g2"]')?.classList.remove('act'); }],
    ];
  },
  dur: 5600,
};

/* 3. API Studio */
const api: Timeline = {
  reset(r) {
    r.classList.remove('sending', 'got', 'tests');
    $$(r, '[data-line], .tres').forEach((e) => on(e, false));
    $(r, '[data-rt="body"]')?.classList.add('on');
    $(r, '[data-rt="tests"]')?.classList.remove('on');
    cursorAt(r, 640, 600);
  },
  final(r) {
    r.classList.add('got', 'tests');
    $$(r, '[data-line], .tres').forEach((e) => on(e));
    $(r, '[data-rt="body"]')?.classList.remove('on');
    $(r, '[data-rt="tests"]')?.classList.add('on');
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [500, () => cursorTo(r, $(r, '.sendbtn'))],
      [1400, () => { click(r); r.classList.add('sending'); }],
      [2150, () => { r.classList.remove('sending'); r.classList.add('got'); }],
    ];
    $$(r, '[data-line]').forEach((l, i) => steps.push([2200 + i * 70, () => on(l)]));
    steps.push([3700, () => cursorTo(r, $(r, '[data-rt="tests"]'))]);
    steps.push([4500, () => {
      click(r);
      r.classList.add('tests');
      $(r, '[data-rt="body"]')?.classList.remove('on');
      $(r, '[data-rt="tests"]')?.classList.add('on');
    }]);
    $$(r, '.tres').forEach((e, i) => steps.push([4700 + i * 260, () => on(e)]));
    steps.push([5800, () => cursorAt(r, 760, 640)]);
    return steps;
  },
  dur: 9500,
};

/* 4. Database Studio */
const db: Timeline = {
  reset(r, t) {
    r.classList.remove('got');
    $$(r, '[data-sql], .tbl tbody tr').forEach((e) => on(e, false));
    text($(r, '[data-meta]'), t.notRun);
    cursorAt(r, 700, 300);
  },
  final(r, t) {
    r.classList.add('got');
    $$(r, '[data-sql], .tbl tbody tr').forEach((e) => on(e));
    text($(r, '[data-meta]'), t.dbMeta);
    cursorAt(r, 0, 0, true);
  },
  tl(r, t) {
    const steps: Step[] = [];
    $$(r, '[data-sql]').forEach((l, i) => steps.push([300 + i * 380, () => on(l)]));
    steps.push([2000, () => cursorTo(r, $(r, '.db-run'))]);
    steps.push([2900, () => { click(r); text($(r, '[data-meta]'), t.running); }]);
    steps.push([3300, () => { r.classList.add('got'); text($(r, '[data-meta]'), t.dbMeta); }]);
    $$(r, '.tbl tbody tr').forEach((e, i) => steps.push([3350 + i * 90, () => on(e)]));
    steps.push([4400, () => cursorAt(r, 820, 560)]);
    return steps;
  },
  dur: 8500,
};

/* 5. Mobile */
function typeInto(el: HTMLElement | null, str: string, ms: number, sched: Sched) {
  if (!el) return;
  const n = str.length;
  for (let k = 1; k <= n; k++) {
    sched(Math.round((k * ms) / n), () => { el.textContent = str.slice(0, k); el.parentElement?.classList.add('has'); });
  }
}
const mobile: Timeline = {
  reset(r, t) {
    r.classList.remove('running', 'home');
    $$(r, '[data-step]').forEach((s) => { setS(s, 'idle'); s.classList.remove('cur'); });
    $(r, '.gn')?.classList.remove('ok', 'act');
    on($(r, '.toast'), false);
    $$(r, '.inpm').forEach((i) => { i.classList.remove('foc', 'has'); const v = $(i, '.val'); if (v) v.textContent = ''; });
    text($(r, '.rl'), t.runAll);
    cursorAt(r, 600, 450);
  },
  final(r) {
    r.classList.add('home');
    $$(r, '[data-step]').forEach((s) => setS(s, 'ok'));
    $(r, '.gn')?.classList.add('ok');
    on($(r, '.toast'));
    cursorAt(r, 0, 0, true);
  },
  tl(r, t, sched) {
    const steps: Step[] = [
      [400, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [1200, () => { click(r); r.classList.add('running'); $(r, '.gn')?.classList.add('act'); cursorAt(r, 640, 420); }],
    ];
    const ids = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7'];
    const base = 1500;
    const gap = 560;
    const u = $(r, '[data-f="u"]');
    const p = $(r, '[data-f="p"]');
    const b = $(r, '[data-f="b"]');
    const fx = $(r, '.tapfx');
    ids.forEach((id, i) => {
      const st = $(r, `[data-step="${id}"]`);
      const at = base + i * gap;
      steps.push([at, () => {
        setS(st, 'run');
        st?.classList.add('cur');
        if (id === 'm2') u?.classList.add('foc');
        if (id === 'm3' && u) typeInto($(u, '.val'), t.typedEmail, 380, sched);
        if (id === 'm4') { u?.classList.remove('foc'); p?.classList.add('foc'); }
        if (id === 'm5' && p) typeInto($(p, '.val'), '••••••••', 300, sched);
        if (id === 'm6' && fx && b) {
          p?.classList.remove('foc');
          const sc = $(r, '.screen');
          if (sc) {
            const a = pos(r, b);
            const s0 = pos(r, sc, 0, 0);
            fx.style.left = `${a.x - s0.x}px`;
            fx.style.top = `${a.y - s0.y}px`;
          }
          fx.classList.remove('on');
          void fx.offsetWidth;
          fx.classList.add('on');
        }
      }]);
      steps.push([at + 420, () => { setS(st, 'ok'); st?.classList.remove('cur'); if (id === 'm6') r.classList.add('home'); }]);
    });
    steps.push([base + 7 * gap + 200, () => {
      r.classList.remove('running');
      const g = $(r, '.gn');
      g?.classList.remove('act');
      g?.classList.add('ok');
      on($(r, '.toast'));
      text($(r, '.rl'), t.rerunAll);
    }]);
    return steps;
  },
  dur: 10500,
};

/* 6. Test management */
function crit(r: HTMLElement, t: TimelineStrings, v: boolean) {
  const a = $(r, '[data-crit]');
  const b = $(r, '[data-crit2]');
  text(a, v ? t.critFail : t.critPending);
  if (a) a.className = v ? 'no' : '';
  text(b, v ? t.critOk : t.critPending);
  if (b) b.className = v ? 'ok' : '';
}
const tm: Timeline = {
  reset(r, t) {
    $$(r, '.sel-r, .actual').forEach((e) => e.classList.remove('set'));
    on($(r, '[data-defect]'), false);
    on($(r, '[data-ev]'), false);
    on($(r, '[data-bar]'), false);
    crit(r, t, false);
    text($(r, '[data-k="done"]'), '0/4');
    text($(r, '[data-k="pass"]'), '0');
    text($(r, '[data-k="fail"]'), '0');
    text($(r, '[data-k="def"]'), '0');
    cursorAt(r, 900, 560);
  },
  final(r, t) {
    $$(r, '.sel-r, .actual').forEach((e) => e.classList.add('set'));
    on($(r, '[data-defect]'));
    on($(r, '[data-ev]'));
    on($(r, '[data-bar]'));
    crit(r, t, true);
    text($(r, '[data-k="done"]'), '4/4');
    text($(r, '[data-k="pass"]'), '3');
    text($(r, '[data-k="fail"]'), '1');
    text($(r, '[data-k="def"]'), '1');
    cursorAt(r, 0, 0, true);
  },
  tl(r, t) {
    const rows = $$(r, 'tbody tr');
    let pass = 0;
    let fail = 0;
    const steps: Step[] = [[0, () => { pass = 0; fail = 0; }]];
    rows.forEach((row, i) => {
      const at = 600 + i * 1000;
      const isFail = !!$(row, '[data-defect]');
      steps.push([at, () => cursorTo(r, $(row, '.sel-r'), 0.4, 0.5)]);
      steps.push([at + 650, () => {
        click(r);
        $(row, '.sel-r')?.classList.add('set');
        if (isFail) fail++; else pass++;
        text($(r, '[data-k="done"]'), `${i + 1}/4`);
        text($(r, '[data-k="pass"]'), String(pass));
        text($(r, '[data-k="fail"]'), String(fail));
      }]);
      steps.push([at + 800, () => $(row, '.actual')?.classList.add('set')]);
      if (isFail) steps.push([at + 950, () => { on($(row, '[data-defect]')); on($(r, '[data-ev]')); text($(r, '[data-k="def"]'), '1'); }]);
    });
    steps.push([4800, () => { cursorAt(r, 1000, 620); on($(r, '[data-bar]')); crit(r, t, true); }]);
    return steps;
  },
  dur: 9000,
};

/* 7. Report */
function nums(r: HTMLElement, k: number) {
  $$(r, '[data-n]').forEach((e) => {
    const n = Math.round(Number(e.getAttribute('data-n')) * k);
    e.textContent = n + (e.getAttribute('data-suffix') ?? '');
  });
}
const report: Timeline = {
  reset(r) { r.classList.remove('done'); $$(r, '.segbar i').forEach((e) => on(e, false)); nums(r, 0); cursorAt(r, 0, 0, true); },
  final(r) { r.classList.add('done'); $$(r, '.segbar i').forEach((e) => on(e)); nums(r, 1); },
  tl(r) {
    const steps: Step[] = [[300, () => r.classList.add('done')]];
    $$(r, '.segbar i').forEach((e, i) => steps.push([600 + i * 45, () => on(e)]));
    for (let k = 1; k <= 12; k++) steps.push([600 + k * 90, () => nums(r, k / 12)]);
    return steps;
  },
  dur: 7000,
};

/* 9. AI record: recorder + AI cursor + AI proposal */
/** Text an element shows in the final state (kept from the server markup). */
function fullText(el: HTMLElement | null): string {
  if (!el) return '';
  if (el.dataset.full === undefined) el.dataset.full = el.textContent ?? '';
  return el.dataset.full;
}
function typeFull(el: HTMLElement | null, ms: number, sched: Sched, at: number) {
  const str = fullText(el);
  for (let k = 1; k <= str.length; k++) sched(at + Math.round((k * ms) / str.length), () => text(el, str.slice(0, k)));
}
const record: Timeline = {
  reset(r) {
    r.classList.remove('p-products', 'armed', 'synth');
    $$(r, '.ar-st, .ar-pop, .ar-ack, .ar-prop, .ar-row, .ar-toast').forEach((e) => on(e, false));
    $$(r, '.ar-inp').forEach((i) => i.classList.remove('foc'));
    $$(r, '.ar-inp .val, [data-typed]').forEach((e) => { fullText(e); text(e, ''); });
    $(r, '.ar-h1-wrap')?.classList.remove('aimed');
    $(r, '.ar-chip-text')?.classList.remove('sel');
    cursorAt(r, 520, 620);
  },
  final(r) {
    r.classList.add('p-products');
    r.classList.remove('armed', 'synth');
    $$(r, '.ar-inp .val, [data-typed]').forEach((e) => text(e, fullText(e)));
    $$(r, '.ar-st, .ar-prop, .ar-row').forEach((e) => on(e));
    $$(r, '.ar-pop, .ar-ack, .ar-toast').forEach((e) => on(e, false));
    $(r, '.ar-h1-wrap')?.classList.remove('aimed');
    cursorAt(r, 0, 0, true);
  },
  tl(r, _t, sched) {
    const st = (id: string) => $(r, `[data-rec="${id}"]`);
    const email = $(r, '[data-f="email"]');
    const pw = $(r, '[data-f="pw"]');
    const steps: Step[] = [
      [300, () => on(st('r1'))],
      [700, () => cursorTo(r, email, 0.3, 0.5)],
      [1500, () => { click(r); email?.classList.add('foc'); }],
      [2300, () => { email?.classList.remove('foc'); on(st('r2')); }],
      [2500, () => cursorTo(r, pw, 0.3, 0.5)],
      [3200, () => { click(r); pw?.classList.add('foc'); }],
      [3800, () => { pw?.classList.remove('foc'); on(st('r3')); }],
      [4000, () => cursorTo(r, $(r, '[data-f="submit"]'))],
      [4800, () => { click(r); r.classList.add('p-products'); on(st('r4')); }],
      [5400, () => cursorTo(r, $(r, '.ar-cursor-btn'))],
      [6200, () => { click(r); r.classList.add('armed'); }],
      [6500, () => cursorTo(r, $(r, '.ar-h1'), 0.4, 0.5)],
      [7200, () => $(r, '.ar-h1-wrap')?.classList.add('aimed')],
      [7600, () => { click(r); on($(r, '.ar-pop')); }],
      [9500, () => cursorTo(r, $(r, '.ar-chip-text'))],
      [10200, () => { click(r); $(r, '.ar-chip-text')?.classList.add('sel'); }],
      [10600, () => on($(r, '.ar-ack'))],
      [11800, () => { on($(r, '.ar-pop'), false); $(r, '.ar-h1-wrap')?.classList.remove('aimed'); r.classList.remove('armed'); on(st('r5')); }],
      [12300, () => cursorTo(r, $(r, '.ar-stop'))],
      [13100, () => { click(r); r.classList.add('synth'); }],
      [14600, () => { r.classList.remove('synth'); on($(r, '.ar-prop')); }],
      [17200, () => cursorTo(r, $(r, '.ar-apply'))],
      [18100, () => { click(r); on($(r, '.ar-prop'), false); on($(r, '.ar-toast')); }],
      [18600, () => cursorAt(r, 760, 600)],
    ];
    typeFull($(email ?? r, '.val'), 550, sched, 1600);
    typeFull($(pw ?? r, '.val'), 400, sched, 3300);
    typeFull($(r, '[data-typed]'), 1500, sched, 7900);
    $$(r, '.ar-row').forEach((e, i) => steps.push([14800 + i * 160, () => on(e)]));
    return steps;
  },
  dur: 21500,
};

/* 10. Load test: Run Configuration, then live Load run, then verdict against CI Gates */
function liveNums(r: HTMLElement, k: number, vuK: number) {
  $$(r, '.lt-kpis [data-n]').forEach((e, i) => {
    const target = Number(e.getAttribute('data-n'));
    const dec = Number(e.getAttribute('data-dec') ?? 0);
    const v = target * (i === 0 ? vuK : k);
    e.textContent = v.toFixed(dec) + (e.getAttribute('data-suffix') ?? '');
  });
}
const load: Timeline = {
  reset(r) {
    r.classList.add('reset');
    r.classList.remove('running');
    on($(r, '.lt-verdict'), false);
    $$(r, '[data-gate]').forEach((g) => g.classList.remove('ok'));
    liveNums(r, 0, 0);
    cursorAt(r, 900, 600);
  },
  final(r) {
    r.classList.remove('reset', 'running');
    liveNums(r, 1, 1);
    $$(r, '[data-gate]').forEach((g) => g.classList.add('ok'));
    on($(r, '.lt-verdict'));
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [500, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [1200, () => { click(r); r.classList.add('running'); r.classList.remove('reset'); cursorAt(r, 980, 640); }],
    ];
    for (let k = 1; k <= 30; k++) steps.push([1200 + k * 200, () => liveNums(r, k / 30, Math.min(1, k / 5))]);
    steps.push([7400, () => r.classList.remove('running')]);
    $$(r, '[data-gate]').forEach((g, i) => steps.push([7600 + i * 250, () => g.classList.add('ok')]));
    steps.push([8200, () => on($(r, '.lt-verdict'))]);
    steps.push([8900, () => cursorTo(r, $(r, '.lt-export'))]);
    return steps;
  },
  dur: 12000,
};

/* 12. Mock Server: start the server, open the payment error endpoint, save it, switch it on. */
const mock: Timeline = {
  reset(r) {
    r.classList.remove('run', 'dlg');
    on($(r, '[data-sw="2"]'), false);
    cursorAt(r, 900, 420);
  },
  final(r) {
    r.classList.add('run', 'dlg');
    on($(r, '[data-sw="2"]'));
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    return [
      [600, () => cursorTo(r, $(r, '.mk-go'))],
      [1400, () => { click(r); r.classList.add('run'); }],
      [2500, () => cursorTo(r, $(r, '[data-edit="2"]'))],
      [3200, () => { click(r); r.classList.add('dlg'); }],
      [5800, () => cursorTo(r, $(r, '.mk-save'))],
      [6500, () => { click(r); r.classList.remove('dlg'); }],
      [7300, () => cursorTo(r, $(r, '[data-sw="2"]'))],
      [8000, () => { click(r); on($(r, '[data-sw="2"]')); }],
      [9000, () => cursorAt(r, 1000, 640)],
    ];
  },
  dur: 11000,
};

/* 13. Schedules: schedule the sign-in regression at 02:00, results to the test log. */
const typeData = (el: HTMLElement | null, upto: number) => { if (el) el.textContent = (el.dataset.type ?? '').slice(0, upto); };
const sched: Timeline = {
  reset(r) {
    r.classList.remove('dlg');
    $(r, '[data-card="new"]')?.classList.remove('done');
    $$(r, '[data-sw]').forEach((e) => on(e, false));
    typeData($(r, '.sc-type'), 0);
    on($(r, '.toast'), false);
    cursorAt(r, 760, 300);
  },
  final(r) {
    r.classList.add('dlg');
    $(r, '[data-card="new"]')?.classList.add('done');
    $$(r, '[data-sw]').forEach((e) => on(e));
    typeData($(r, '.sc-type'), 99);
    on($(r, '.toast'), false);
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [500, () => cursorTo(r, $(r, '[data-sched]'))],
      [1200, () => { click(r); r.classList.add('dlg'); }],
      [2000, () => cursorTo(r, $(r, '[data-sw="cron"]'))],
      [2600, () => { click(r); on($(r, '[data-sw="cron"]')); }],
      [3100, () => cursorTo(r, $(r, '.sc-type'), 0.2)],
    ];
    const full = $(r, '.sc-type')?.dataset.type ?? '';
    for (let k = 1; k <= full.length; k++) steps.push([3500 + k * 90, () => typeData($(r, '.sc-type'), k)]);
    steps.push(
      [4800, () => cursorTo(r, $(r, '[data-sw="off"]'))],
      [5400, () => { click(r); on($(r, '[data-sw="off"]')); }],
      [6100, () => cursorTo(r, $(r, '.sc-save'))],
      [6800, () => { click(r); r.classList.remove('dlg'); $(r, '[data-card="new"]')?.classList.add('done'); on($(r, '.toast')); }],
      [7600, () => cursorAt(r, 1000, 560)],
    );
    return steps;
  },
  dur: 10500,
};

/* 14. CI/CD: the CI job log, line by line, then the JUnit view. */
const cicd: Timeline = {
  reset(r) {
    r.classList.remove('ok');
    $$(r, '[data-ln], [data-tr]').forEach((e) => on(e, false));
    cursorAt(r, 0, 0, true);
  },
  final(r) {
    r.classList.add('ok');
    $$(r, '[data-ln], [data-tr]').forEach((e) => on(e));
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [];
    const lines = $$(r, '[data-ln]');
    lines.forEach((e, i) => steps.push([400 + i * 650, () => on(e)]));
    const end = 400 + lines.length * 650;
    steps.push([end, () => r.classList.add('ok')]);
    $$(r, '[data-tr]').forEach((e, i) => steps.push([end + 300 + i * 250, () => on(e)]));
    return steps;
  },
  dur: 10000,
};

/* 15. Test objectives: measure against the round's test run, open the release objective, check each exit criterion. */
const exit: Timeline = {
  reset(r) {
    r.classList.remove('scoped', 'form', 'sum');
    $$(r, '[data-cr]').forEach((e) => e.classList.remove('ev'));
    cursorAt(r, 820, 300);
  },
  final(r) {
    r.classList.add('scoped', 'form', 'sum');
    $$(r, '[data-cr]').forEach((e) => e.classList.add('ev'));
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [500, () => cursorTo(r, $(r, '[data-scope]'))],
      [1200, () => { click(r); r.classList.add('scoped'); }],
      [2500, () => cursorTo(r, $(r, '[data-row="release"]'), 0.15)],
      [3200, () => { click(r); r.classList.add('form'); }],
      [3600, () => cursorAt(r, 1000, 640)],
    ];
    $$(r, '[data-cr]').forEach((e, i) => steps.push([4200 + i * 800, () => e.classList.add('ev')]));
    steps.push([4200 + 3 * 800 + 300, () => r.classList.add('sum')]);
    return steps;
  },
  dur: 10500,
};

/* 16. API test run: run the order API suite (one request fails, the database check passes), open the Test Report, expand the failed step and the database check. */
const RN_STEPS = ['s1', 's2', 's3', 's4', 's5', 's6'];
const RN_FAIL = 's4';
function rnCounts(r: HTMLElement, pass: number, fail: number) {
  text($(r, '[data-pass]'), String(pass));
  text($(r, '[data-fail]'), String(fail));
}
const apirun: Timeline = {
  reset(r) {
    r.classList.remove('running', 'done', 'rep');
    $$(r, '[data-step]').forEach((e) => { setS(e, 'idle'); e.classList.remove('cur'); });
    $$(r, '.gn').forEach((g) => g.classList.remove('ok', 'ng', 'act'));
    $$(r, '[data-log], [data-row], [data-det]').forEach((e) => on(e, false));
    const pr = $(r, '.progress');
    if (pr) pr.style.transform = 'scaleX(0)';
    rnCounts(r, 0, 0);
    cursorAt(r, 980, 420);
  },
  final(r) {
    r.classList.remove('running');
    r.classList.add('done', 'rep');
    $$(r, '[data-step]').forEach((e) => { setS(e, e.dataset.step === RN_FAIL ? 'fail' : 'ok'); e.classList.remove('cur'); });
    $(r, '[data-group="g1"]')?.classList.add('ng');
    $(r, '[data-group="g2"]')?.classList.add('ok');
    $$(r, '[data-log], [data-row], [data-det]').forEach((e) => on(e));
    const pr = $(r, '.progress');
    if (pr) pr.style.transform = 'scaleX(1)';
    rnCounts(r, 5, 1);
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [500, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [1300, () => { click(r); r.classList.add('running'); }],
    ];
    let pass = 0;
    let fail = 0;
    RN_STEPS.forEach((sid, i) => {
      const at = 1600 + i * 420;
      steps.push([at, () => {
        const st = $(r, `[data-step="${sid}"]`);
        setS(st, 'run');
        st?.classList.add('cur');
        $(r, `[data-group="${sid === 's6' ? 'g2' : 'g1'}"]`)?.classList.add('act');
      }]);
      steps.push([at + 300, () => {
        const st = $(r, `[data-step="${sid}"]`);
        const bad = sid === RN_FAIL;
        setS(st, bad ? 'fail' : 'ok');
        st?.classList.remove('cur');
        if (bad) fail += 1; else pass += 1;
        rnCounts(r, pass, fail);
        on($(r, `[data-log="${sid}"]`));
        const pr = $(r, '.progress');
        if (pr) pr.style.transform = `scaleX(${(i + 1) / RN_STEPS.length})`;
        if (sid === 's5') { const g = $(r, '[data-group="g1"]'); g?.classList.remove('act'); g?.classList.add('ng'); }
        if (sid === 's6') { const g = $(r, '[data-group="g2"]'); g?.classList.remove('act'); g?.classList.add('ok'); }
      }]);
    });
    const end = 1600 + RN_STEPS.length * 420;
    steps.push(
      [end, () => { r.classList.remove('running'); r.classList.add('done'); pass = 0; fail = 0; }],
      [end + 500, () => cursorTo(r, $(r, '[data-open]'), 0.4)],
      [end + 1200, () => { click(r); r.classList.add('rep'); }],
    );
    $$(r, '[data-row]').forEach((e, i) => steps.push([end + 1500 + i * 120, () => on(e)]));
    steps.push(
      [end + 2600, () => cursorTo(r, $(r, '[data-row="s4"]'), 0.3)],
      [end + 3200, () => { click(r); on($(r, '[data-det="s4"]')); }],
      [end + 4300, () => cursorTo(r, $(r, '[data-row="s6"]'), 0.3)],
      [end + 4900, () => { click(r); on($(r, '[data-det="s6"]')); }],
      [end + 5700, () => cursorAt(r, 1100, 690)],
    );
    return steps;
  },
  dur: 15500,
};

/* 17. Data verification: run the flow, then the Assert tab of the database step checks the order row (one assertion fails). */
const dbcheck: Timeline = {
  reset(r) {
    r.classList.remove('running', 'done');
    $$(r, '[data-step]').forEach((e) => { setS(e, 'idle'); e.classList.remove('cur'); });
    $$(r, '.gn').forEach((g) => g.classList.remove('ok', 'ng', 'act'));
    $$(r, '.edges .ok').forEach((e) => on(e, false));
    $$(r, '[data-as]').forEach((e) => e.classList.remove('ev'));
    const pr = $(r, '.progress');
    if (pr) pr.style.transform = 'scaleX(0)';
    cursorAt(r, 700, 300);
  },
  final(r) {
    r.classList.remove('running');
    r.classList.add('done');
    $$(r, '[data-step]').forEach((e) => { setS(e, e.dataset.step === 's3' ? 'fail' : 'ok'); e.classList.remove('cur'); });
    $(r, '[data-group="g1"]')?.classList.add('ok');
    $(r, '[data-group="g2"]')?.classList.add('ng');
    $$(r, '.edges .ok').forEach((e) => on(e));
    $$(r, '[data-as]').forEach((e) => e.classList.add('ev'));
    const pr = $(r, '.progress');
    if (pr) pr.style.transform = 'scaleX(1)';
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [500, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [1300, () => { click(r); r.classList.add('running'); }],
    ];
    ['s1', 's2', 's3'].forEach((sid, i) => {
      const at = 1600 + i * 550;
      steps.push([at, () => {
        const st = $(r, `[data-step="${sid}"]`);
        setS(st, 'run');
        st?.classList.add('cur');
        $(r, `[data-group="${sid === 's3' ? 'g2' : 'g1'}"]`)?.classList.add('act');
      }]);
      steps.push([at + 400, () => {
        const st = $(r, `[data-step="${sid}"]`);
        setS(st, sid === 's3' ? 'fail' : 'ok');
        st?.classList.remove('cur');
        const pr = $(r, '.progress');
        if (pr) pr.style.transform = `scaleX(${(i + 1) / 3})`;
        if (sid === 's2') { const g = $(r, '[data-group="g1"]'); g?.classList.remove('act'); g?.classList.add('ok'); $$(r, '.edges .ok').forEach((e) => on(e)); }
        if (sid === 's3') { const g = $(r, '[data-group="g2"]'); g?.classList.remove('act'); g?.classList.add('ng'); r.classList.remove('running'); r.classList.add('done'); }
      }]);
    });
    steps.push([3400, () => cursorAt(r, 1080, 560)]);
    $$(r, '[data-as]').forEach((e, i) => steps.push([3500 + i * 550, () => e.classList.add('ev')]));
    steps.push(
      [6000, () => cursorTo(r, $(r, '[data-as="3"]'), 0.55, 0.3)],
      [7200, () => cursorAt(r, 1120, 700)],
    );
    return steps;
  },
  dur: 10500,
};

/** Ripple of a tap on the phone screen, centred on `el`. */
function tapOn(r: HTMLElement, el: Element | null) {
  const fx = $(r, '.tapfx');
  const sc = $(r, '.screen');
  if (!fx || !el || !sc) return;
  const a = pos(r, el);
  const s0 = pos(r, sc, 0, 0);
  fx.style.left = `${a.x - s0.x}px`;
  fx.style.top = `${a.y - s0.y}px`;
  fx.classList.remove('on');
  void fx.offsetWidth;
  fx.classList.add('on');
}
/** Every step of a run back to idle, or all passed. */
const stepsTo = (r: HTMLElement, st: string) => $$(r, '[data-step]').forEach((e) => { setS(e, st); e.classList.remove('cur'); });
/** The group card turns green and the toast shows: the end of a run. */
function runDone(r: HTMLElement) {
  r.classList.remove('running');
  const g = $(r, '.gn');
  g?.classList.remove('act');
  g?.classList.add('ok');
  on($(r, '.toast'));
}

/* 18. iPhone testing: the sign-in flow on Pixel 7 and iPhone 15 at once; each step passes on both, the view switches to the iPhone. */
const IO_STEPS = ['i1', 'i2', 'i3', 'i4', 'i5'];
const ios: Timeline = {
  reset(r) {
    r.classList.remove('running', 'home', 'iph');
    stepsTo(r, 'idle');
    $$(r, '.io-c').forEach((e) => setS(e, 'idle'));
    $(r, '.gn')?.classList.remove('ok', 'act');
    on($(r, '.toast'), false);
    cursorAt(r, 700, 420);
  },
  final(r) {
    r.classList.add('home', 'iph');
    stepsTo(r, 'ok');
    $$(r, '.io-c').forEach((e) => setS(e, 'ok'));
    runDone(r);
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [400, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [1200, () => { click(r); r.classList.add('running'); $(r, '.gn')?.classList.add('act'); cursorAt(r, 600, 600); }],
    ];
    IO_STEPS.forEach((id, i) => {
      const at = 1500 + i * 900;
      const st = () => $(r, `[data-step="${id}"]`);
      const cell = (c: string) => $(r, `[data-step="${id}"] [data-c="${c}"]`);
      steps.push([at, () => { setS(st(), 'run'); st()?.classList.add('cur'); setS(cell('a'), 'run'); setS(cell('i'), 'run'); }]);
      steps.push([at + 350, () => setS(cell('a'), 'ok')]);
      steps.push([at + 650, () => { setS(cell('i'), 'ok'); setS(st(), 'ok'); st()?.classList.remove('cur'); if (id === 'i4') r.classList.add('home'); }]);
    });
    steps.push([3300, () => r.classList.add('iph')]);
    steps.push([6200, () => runDone(r)]);
    return steps;
  },
  dur: 10000,
};

/* 19. Multi-touch gestures: run the free gesture step; finger 1 pushes the joystick while finger 2 holds the throttle. */
const gesture: Timeline = {
  reset(r) {
    r.classList.remove('running', 'play', 'done');
    cursorAt(r, 640, 320);
  },
  final(r) {
    r.classList.remove('running');
    r.classList.add('play', 'done');
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    return [
      [500, () => cursorTo(r, $(r, '.ge-run'), 0.4, 0.5)],
      [1200, () => { click(r); r.classList.add('running'); cursorAt(r, 1040, 660); }],
      [1500, () => r.classList.add('play')],
      [3600, () => { r.classList.remove('running'); r.classList.add('done'); }],
    ];
  },
  dur: 8000,
};

/* 20. Push notifications: OTP sign-in; the notification arrives, its code lands in {{otp}} and is typed into the app. */
const PU_STATES = ['running', 'home', 'typed', 'sent', 'notif', 'got', 'otp'];
const push: Timeline = {
  reset(r) {
    r.classList.remove(...PU_STATES);
    stepsTo(r, 'idle');
    $(r, '.gn')?.classList.remove('ok', 'act');
    on($(r, '.toast'), false);
    cursorAt(r, 700, 420);
  },
  final(r) {
    // End state: the code typed into the app and the notification it came from still on screen.
    r.classList.remove('home');
    r.classList.add('typed', 'sent', 'notif', 'got', 'otp');
    stepsTo(r, 'ok');
    runDone(r);
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [400, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [1200, () => { click(r); r.classList.add('running'); $(r, '.gn')?.classList.add('act'); cursorAt(r, 620, 660); }],
    ];
    const at = (id: string, ms: number, run: () => void, okMs: number, ok?: () => void) => {
      const st = () => $(r, `[data-step="${id}"]`);
      steps.push([ms, () => { setS(st(), 'run'); st()?.classList.add('cur'); run(); }]);
      steps.push([okMs, () => { setS(st(), 'ok'); st()?.classList.remove('cur'); ok?.(); }]);
    };
    at('p1', 1500, () => {}, 1900);
    at('p2', 2200, () => r.classList.add('typed'), 2650);
    at('p3', 2950, () => { tapOn(r, $(r, '.pu-send')); r.classList.add('sent'); }, 3350);
    at('p4', 3650, () => {}, 4800, () => r.classList.add('got'));
    steps.push([4300, () => r.classList.add('notif')]);
    at('p5', 5100, () => r.classList.add('otp'), 5600, () => r.classList.remove('notif'));
    at('p6', 5900, () => r.classList.add('home'), 6350);
    steps.push([6500, () => runDone(r)]);
    return steps;
  },
  dur: 10500,
};

/* 21. AI step: test a customer-service chatbot; one AI step writes the customer's message, another judges the bot's reply. */
const AIS_PLAN: [string, number, number, string?][] = [
  ['a1', 1500, 1900], ['a2', 2200, 3000, 'chat1'], ['a3', 3300, 3700], ['a4', 4000, 4900, 'chat2'], ['a5', 5200, 6400, 'judged'],
];
const aistep: Timeline = {
  reset(r) {
    r.classList.remove('running', 'chat1', 'chat2', 'judged');
    stepsTo(r, 'idle');
    $(r, '.gn')?.classList.remove('ok', 'act');
    on($(r, '.toast'), false);
    cursorAt(r, 700, 420);
  },
  final(r) {
    r.classList.add('chat1', 'chat2', 'judged');
    stepsTo(r, 'ok');
    runDone(r);
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [400, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [1200, () => { click(r); r.classList.add('running'); $(r, '.gn')?.classList.add('act'); cursorAt(r, 560, 690); }],
    ];
    for (const [id, run, ok, cls] of AIS_PLAN) {
      const st = () => $(r, `[data-step="${id}"]`);
      steps.push([run, () => { setS(st(), 'run'); st()?.classList.add('cur'); }]);
      steps.push([ok, () => { setS(st(), 'ok'); st()?.classList.remove('cur'); if (cls) r.classList.add(cls); }]);
    }
    steps.push([6700, () => runDone(r)]);
    return steps;
  },
  dur: 11000,
};

/* 22. Your own AI: name the connection, paste the key, test the connection, save it. */
const yourai: Timeline = {
  reset(r) {
    r.classList.remove('testing', 'tested', 'saved');
    $$(r, '[data-in]').forEach((e) => { e.classList.remove('foc'); typeData($(e, 'em'), 0); });
    on($(r, '.toast'), false);
    cursorAt(r, 900, 260);
  },
  final(r) {
    r.classList.remove('testing');
    r.classList.add('tested', 'saved');
    $$(r, '[data-in]').forEach((e) => { e.classList.remove('foc'); typeData($(e, 'em'), 999); });
    on($(r, '.toast'), false);
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const name = $(r, '[data-in="name"]');
    const key = $(r, '[data-in="key"]');
    const nameEm = name ? $(name, 'em') : null;
    const keyEm = key ? $(key, 'em') : null;
    const steps: Step[] = [
      [500, () => cursorTo(r, name, 0.3)],
      [1100, () => { click(r); name?.classList.add('foc'); }],
    ];
    const nameLen = (nameEm?.dataset.type ?? '').length;
    for (let k = 1; k <= nameLen; k++) steps.push([1300 + k * 55, () => typeData(nameEm, k)]);
    const t1 = 1300 + nameLen * 55 + 300;
    steps.push([t1, () => cursorTo(r, key, 0.3)], [t1 + 600, () => { click(r); name?.classList.remove('foc'); key?.classList.add('foc'); }]);
    const keyLen = (keyEm?.dataset.type ?? '').length;
    for (let k = 1; k <= keyLen; k++) steps.push([t1 + 800 + k * 35, () => typeData(keyEm, k)]);
    const t2 = t1 + 800 + keyLen * 35 + 300;
    steps.push(
      [t2, () => { key?.classList.remove('foc'); cursorTo(r, $(r, '.ya-try')); }],
      [t2 + 600, () => { click(r); r.classList.add('testing'); }],
      [t2 + 1800, () => { r.classList.remove('testing'); r.classList.add('tested'); }],
      [t2 + 2600, () => cursorTo(r, $(r, '.ya-save'))],
      [t2 + 3200, () => { click(r); r.classList.add('saved'); on($(r, '.toast')); }],
      [t2 + 4000, () => cursorAt(r, 1100, 700)],
    );
    return steps;
  },
  dur: 13000,
};

/* 23. AI hands (home #ai-hands, coming soon): the customer asks, the AI picks a workflow and fills the link, SMEW runs it, the results go back and the AI replies. */
const HD_PLAN: [string, number, number][] = [['h1', 3600, 4000], ['h2', 4200, 4700], ['h3', 4900, 5300], ['h4', 5500, 6100]];
const HD_CLS = ['m1', 'm2', 'm3', 'picked', 'res'];
const hands: Timeline = {
  reset(r) {
    r.classList.remove('running', ...HD_CLS);
    stepsTo(r, 'idle');
    $(r, '.gn')?.classList.remove('ok', 'act');
    on($(r, '.toast'), false);
    typeData($(r, '.hd-in em'), 0);
  },
  final(r) {
    r.classList.add(...HD_CLS);
    stepsTo(r, 'ok');
    typeData($(r, '.hd-in em'), 999);
    runDone(r);
  },
  tl(r) {
    const em = $(r, '.hd-in em');
    const steps: Step[] = [
      [500, () => r.classList.add('m1')],
      [1300, () => r.classList.add('m2')],
      [2100, () => r.classList.add('picked')],
    ];
    const len = (em?.dataset.type ?? '').length;
    for (let k = 1; k <= len; k++) steps.push([2300 + k * 25, () => typeData(em, k)]);
    steps.push([3400, () => { r.classList.add('running'); $(r, '.gn')?.classList.add('act'); }]);
    for (const [id, run, ok] of HD_PLAN) {
      const st = () => $(r, `[data-step="${id}"]`);
      steps.push([run, () => { setS(st(), 'run'); st()?.classList.add('cur'); }]);
      steps.push([ok, () => { setS(st(), 'ok'); st()?.classList.remove('cur'); }]);
    }
    steps.push([6300, () => { runDone(r); r.classList.add('res'); }], [7300, () => r.classList.add('m3')]);
    return steps;
  },
  dur: 11500,
};

/* 24. Online agents: tick one device on each of three agents, run the flow on all three, each device reports, the failing one is listed first and its detail opens. */
const AG_CK = ['c1', 'c2', 'c3'];
const AG_DONE: [string, number, string][] = [['r3', 5000, 'ok'], ['r2', 5600, 'ok'], ['r1', 6300, 'fail']];
const agents: Timeline = {
  reset(r) {
    r.classList.remove('running', 'picked', 'det');
    $$(r, '[data-ck]').forEach((e) => on(e, false));
    $$(r, '[data-row]').forEach((e) => setS(e, 'idle'));
    cursorAt(r, 260, 160);
  },
  final(r) {
    r.classList.remove('running');
    r.classList.add('picked', 'det');
    $$(r, '[data-ck]').forEach((e) => on(e));
    $$(r, '[data-row]').forEach((e) => setS(e, e.classList.contains('ag-bad') ? 'fail' : 'ok'));
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [];
    AG_CK.forEach((id, i) => {
      const el = () => $(r, `[data-ck="${id}"]`);
      steps.push([500 + i * 700, () => cursorTo(r, el(), 0.08, 0.5)]);
      steps.push([1050 + i * 700, () => { click(r); on(el()); if (i === AG_CK.length - 1) r.classList.add('picked'); }]);
    });
    steps.push(
      [2900, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [3600, () => { click(r); r.classList.add('running'); $$(r, '[data-row]').forEach((e) => setS(e, 'run')); cursorAt(r, 1150, 700); }],
    );
    for (const [id, at, st] of AG_DONE) steps.push([at, () => setS($(r, `[data-row="${id}"]`), st)]);
    steps.push([6500, () => r.classList.remove('running')], [7000, () => r.classList.add('det')]);
    return steps;
  },
  dur: 11500,
};

/* 25. Parallel device testing: start one run, the six steps tick on three device lanes at once at different speeds, one device fails a step (the next is blocked), the combined report line shows. */
const PD_LANES: { id: string; start: number; every: number; failAt?: number }[] = [
  { id: 'l3', start: 1900, every: 560 },
  { id: 'l1', start: 1900, every: 720 },
  { id: 'l2', start: 1900, every: 820, failAt: 5 },
];
/** Final state of a step on a lane: passed, failed at failAt, blocked after it. */
const pdFinal = (failAt: number | undefined, i: number) => (failAt === undefined || i < failAt ? 'ok' : i === failAt ? 'fail' : 'blocked');
const parallel: Timeline = {
  reset(r) {
    r.classList.remove('running', 'done');
    $$(r, '[data-lane]').forEach((e) => setS(e, 'idle'));
    $$(r, '[data-lane] [data-i]').forEach((e) => setS(e, 'idle'));
    cursorAt(r, 900, 160);
  },
  final(r) {
    r.classList.remove('running');
    r.classList.add('done');
    for (const l of PD_LANES) {
      const lane = $(r, `[data-lane="${l.id}"]`);
      setS(lane, l.failAt ? 'fail' : 'ok');
      $$(lane ?? r, '[data-i]').forEach((e) => setS(e, pdFinal(l.failAt, Number(e.dataset.i))));
    }
    cursorAt(r, 0, 0, true);
  },
  tl(r) {
    const steps: Step[] = [
      [500, () => cursorTo(r, $(r, '.runbtn'), 0.3, 0.5)],
      [1300, () => {
        click(r);
        r.classList.add('running');
        $$(r, '[data-lane]').forEach((e) => setS(e, 'run'));
        $$(r, '[data-lane] [data-i="1"]').forEach((e) => setS(e, 'run'));
        cursorAt(r, 1150, 700);
      }],
    ];
    let last = 0;
    for (const l of PD_LANES) {
      const step = (i: number) => $(r, `[data-lane="${l.id}"] [data-i="${i}"]`);
      for (let i = 1; i <= 6; i++) {
        const at = l.start + i * l.every;
        const st = pdFinal(l.failAt, i);
        if (st === 'blocked') {
          steps.push([at - l.every, () => setS(step(i), 'blocked')]);
          continue;
        }
        steps.push([at, () => { setS(step(i), st); if (st === 'ok' && i < 6) setS(step(i + 1), 'run'); }]);
        last = Math.max(last, at);
      }
      const end = l.start + (l.failAt ?? 6) * l.every + 150;
      steps.push([end, () => setS($(r, `[data-lane="${l.id}"]`), l.failAt ? 'fail' : 'ok')]);
      last = Math.max(last, end);
    }
    steps.push([last + 400, () => { r.classList.remove('running'); r.classList.add('done'); }]);
    return steps;
  },
  dur: 11500,
};

/* 26. Code and test with your own AI: the developer asks in the terminal, the AI changes the code and creates the five steps on the canvas, runs them, the email check fails, the AI fixes the code and reruns until every step passes. */
const AC_STEPS = ['a1', 'a2', 'a3', 'a4', 'a5'];
const AC_CLS = ['made', 'res', 'r1', 'r2'];
const aicode: Timeline = {
  reset(r) {
    r.classList.remove('running', ...AC_CLS);
    stepsTo(r, 'idle');
    $$(r, '[data-step], [data-l]').forEach((e) => on(e, false));
    $(r, '[data-l="4"]')?.classList.remove('old');
    $(r, '.gn')?.classList.remove('ok', 'act', 'ng');
    on($(r, '.toast'), false);
    typeData($(r, '.ac-ask em'), 0);
  },
  final(r) {
    r.classList.add('made', 'res', 'r2');
    $(r, '[data-l="4"]')?.classList.add('old');
    stepsTo(r, 'ok');
    $$(r, '[data-step], [data-l]').forEach((e) => on(e));
    $(r, '.gn')?.classList.remove('ng');
    typeData($(r, '.ac-ask em'), 999);
    runDone(r);
  },
  tl(r) {
    const em = $(r, '.ac-ask em');
    const st = (id: string) => $(r, `[data-step="${id}"]`);
    const line = (n: number) => on($(r, `[data-l="${n}"]`));
    const steps: Step[] = [];
    const len = (em?.dataset.type ?? '').length;
    for (let k = 1; k <= len; k++) steps.push([300 + k * 22, () => typeData(em, k)]);
    const t0 = 300 + len * 22;
    steps.push([t0 + 400, () => line(1)], [t0 + 1000, () => { line(2); r.classList.add('made'); }]);
    AC_STEPS.forEach((id, i) => steps.push([t0 + 1200 + i * 280, () => on(st(id))]));
    // First run: steps 1 to 3 pass, the email check fails, the last step does not run.
    const run1 = t0 + 2900;
    steps.push([run1, () => { line(3); r.classList.add('running', 'r1'); $(r, '.gn')?.classList.add('act'); setS(st('a1'), 'run'); st('a1')?.classList.add('cur'); }]);
    ['a1', 'a2', 'a3'].forEach((id, i) => {
      const next = AC_STEPS[i + 1];
      steps.push([run1 + 400 + i * 400, () => { setS(st(id), 'ok'); st(id)?.classList.remove('cur'); setS(st(next), 'run'); st(next)?.classList.add('cur'); }]);
    });
    steps.push([run1 + 1700, () => { setS(st('a4'), 'fail'); st('a4')?.classList.remove('cur'); r.classList.remove('running'); const g = $(r, '.gn'); g?.classList.remove('act'); g?.classList.add('ng'); }]);
    steps.push([run1 + 2200, () => line(4)]);
    // The AI fixes the code and reruns: every step passes.
    const run2 = run1 + 3100;
    steps.push([run2, () => { line(5); $(r, '[data-l="4"]')?.classList.add('old'); stepsTo(r, 'idle'); r.classList.remove('r1'); r.classList.add('running', 'r2'); const g = $(r, '.gn'); g?.classList.remove('ng'); g?.classList.add('act'); }]);
    AC_STEPS.forEach((id, i) => {
      steps.push([run2 + 200 + i * 350, () => { setS(st(id), 'run'); st(id)?.classList.add('cur'); }]);
      steps.push([run2 + 500 + i * 350, () => { setS(st(id), 'ok'); st(id)?.classList.remove('cur'); }]);
    });
    steps.push([run2 + 2300, () => { runDone(r); r.classList.add('res'); line(6); }]);
    return steps;
  },
  dur: 15000,
};

/* 27. SMEW as the hub of automation testing (strategy illustration): (1) a request arrives from one entry,
   a different one every cycle (tester, AI in a terminal through MCP, a project coded with AI); (2) the AI looks up
   what the workspace already has; (3) it reuses the existing studio, adds one step and edits one, no duplicate
   studio; (4) the run goes out: the first run fails at the total check and files a defect with evidence, the rerun
   passes, the result lands in the test log, CI is green, the schedule and the dashboard pick it up. */
const HB_STEPS = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'];
const HB_CLS = ['b1', 'b2', 'b3', 'b4', 'look', 'reuse', 'r1', 'r2', 'running', 'still'];
/** Step numbers of the studio: the added step counts only once it is shown. */
const hbNumber = (r: HTMLElement) => {
  let i = 0;
  $$(r, '[data-step]').forEach((e) => { if (!e.classList.contains('hb-new') || e.classList.contains('on')) text($(e, '.n'), String(++i)); });
};
const hub: Timeline = {
  reset(r) {
    r.classList.remove(...HB_CLS);
    // The request comes from a different entry every cycle.
    const n = (Number(r.dataset.n ?? '0') % 3) + 1;
    r.dataset.n = String(n);
    r.dataset.src = String(n);
    stepsTo(r, 'idle');
    $$(r, '[data-f], [data-u], [data-o], .hb-row, .hb-w, .hb-new').forEach((e) => on(e, false));
    $(r, '.gn')?.classList.remove('ok', 'act', 'ng', 'sel');
    on($(r, '.toast'), false);
    typeData($(r, '.hb-ask em'), 0);
    hbNumber(r);
  },
  final(r) {
    r.classList.remove('b1', 'b2', 'b3', 'b4', 'r1', 'running');
    r.classList.add('look', 'reuse', 'r2', 'still');
    r.dataset.src = '2';
    $$(r, '[data-f], [data-u], [data-o], .hb-row, .hb-wu, .hb-wo, .hb-new').forEach((e) => on(e));
    $$(r, '.hb-we').forEach((e) => on(e, e.dataset.we === '2'));
    stepsTo(r, 'ok');
    $(r, '.gn')?.classList.remove('ng', 'sel');
    typeData($(r, '.hb-ask em'), 999);
    hbNumber(r);
    runDone(r);
  },
  tl(r) {
    const em = $(r, '.hb-ask em');
    const st = (id: string) => $(r, `[data-step="${id}"]`);
    const g = () => $(r, '.gn');
    const out = (id: string) => { on($(r, `[data-o="${id}"]`)); on($(r, `[data-wo="${id}"]`)); };
    const beat = (n: number) => { r.classList.remove('b1', 'b2', 'b3', 'b4'); r.classList.add(`b${n}`); };
    const steps: Step[] = [];
    // 1. The request arrives from one entry.
    steps.push([200, () => { beat(1); on($(r, `[data-we="${r.dataset.src}"]`)); }]);
    const len = (em?.dataset.type ?? '').length;
    for (let k = 1; k <= len; k++) steps.push([500 + k * 24, () => typeData(em, k)]);
    // 2. The AI looks up what the workspace already has.
    const t2 = 500 + len * 24 + 600;
    steps.push([t2, () => { beat(2); r.classList.add('look'); }]);
    ['1', '2', '3', '4'].forEach((id, i) => steps.push([t2 + 400 + i * 350, () => {
      on($(r, `[data-f="${id}"]`)); on($(r, `[data-u="${id}"]`)); on($(r, `[data-wu="${id}"]`));
    }]));
    // 3. Reuse the existing studio: add one step, edit one, no duplicate studio.
    const t3 = t2 + 2400;
    steps.push([t3, () => { beat(3); r.classList.add('reuse'); g()?.classList.add('sel'); }]);
    steps.push([t3 + 500, () => { on($(r, '.hb-new')); hbNumber(r); }]);
    // 4. The run goes out: run 1 fails at the total check and files a defect, run 2 passes.
    const t4 = t3 + 2200;
    steps.push([t4, () => { beat(4); r.classList.add('running', 'r1'); const n = g(); n?.classList.remove('sel'); n?.classList.add('act'); setS(st('b1'), 'run'); st('b1')?.classList.add('cur'); }]);
    ['b1', 'b2', 'b3'].forEach((id, i) => {
      const next = HB_STEPS[i + 1];
      steps.push([t4 + 350 + i * 350, () => { setS(st(id), 'ok'); st(id)?.classList.remove('cur'); setS(st(next), 'run'); st(next)?.classList.add('cur'); }]);
    });
    steps.push([t4 + 1450, () => { setS(st('b4'), 'fail'); st('b4')?.classList.remove('cur'); r.classList.remove('running'); const n = g(); n?.classList.remove('act'); n?.classList.add('ng'); }]);
    steps.push([t4 + 1800, () => { out('log'); on($(r, '.hb-row1')); }]);
    steps.push([t4 + 2200, () => out('bug')]);
    const t5 = t4 + 3400;
    steps.push([t5, () => { r.classList.remove('r1'); r.classList.add('r2', 'running'); stepsTo(r, 'idle'); const n = g(); n?.classList.remove('ng'); n?.classList.add('act'); }]);
    HB_STEPS.forEach((id, i) => {
      steps.push([t5 + 200 + i * 300, () => { setS(st(id), 'run'); st(id)?.classList.add('cur'); }]);
      steps.push([t5 + 450 + i * 300, () => { setS(st(id), 'ok'); st(id)?.classList.remove('cur'); }]);
    });
    steps.push([t5 + 1900, () => { runDone(r); on($(r, '.hb-row2')); out('ci'); }]);
    steps.push([t5 + 2300, () => out('sched')]);
    steps.push([t5 + 2600, () => out('dash')]);
    return steps;
  },
  dur: 19500,
};

/* 28. Security Assessment (home section, SecRender.tsx): the three authorized staging assets light up
   (production stays locked outside the scope); run 1 goes through five checks and the authorization
   check fails; the finding assembles its evidence and the remediation hint; the retest runs the
   checks again, all pass, and the finding is stamped remediated. */
const SX_CLS = ['r1', 'r2', 'found', 'fixed'];
const SX_ROWS = ['c1', 'c2', 'c3', 'c4', 'c5'];
const sxRound = (r: HTMLElement, k: 'r1' | 'r2') => { const el = $(r, '.sx-round'); text(el, el?.dataset[k] ?? ''); };
const security: Timeline = {
  reset(r) {
    r.classList.remove(...SX_CLS);
    $$(r, '.sx-asset, .sx-w, .sx-ev, .sx-fix').forEach((e) => on(e, false));
    stepsTo(r, 'idle');
    sxRound(r, 'r1');
  },
  final(r) {
    r.classList.remove('r1');
    r.classList.add('r2', 'found', 'fixed');
    $$(r, '.sx-asset:not(.out), .sx-w, .sx-ev, .sx-fix').forEach((e) => on(e));
    on($(r, '.sx-w[data-w="find"]'), false);
    stepsTo(r, 'ok');
    sxRound(r, 'r2');
  },
  tl(r) {
    const st = (id: string) => $(r, `[data-step="${id}"]`);
    const steps: Step[] = [];
    // 1. The authorized scope lights up; production stays outside it.
    ['1', '2', '3'].forEach((id, i) => steps.push([300 + i * 350, () => on($(r, `.sx-asset[data-a="${id}"]`))]));
    steps.push([1500, () => { on($(r, '.sx-w[data-w="scope"]')); r.classList.add('r1'); }]);
    // 2. Run 1: five checks, one after another; authorization fails.
    const t1 = 1800;
    SX_ROWS.forEach((id, i) => {
      steps.push([t1 + i * 600, () => { setS(st(id), 'run'); st(id)?.classList.add('cur'); }]);
      steps.push([t1 + i * 600 + 480, () => { setS(st(id), id === 'c1' ? 'fail' : 'ok'); st(id)?.classList.remove('cur'); }]);
    });
    // 3. The finding assembles its evidence and the remediation hint.
    const t2 = t1 + SX_ROWS.length * 600 + 300;
    steps.push([t2, () => { r.classList.add('found'); on($(r, '.sx-w[data-w="find"]')); }]);
    ['1', '2', '3'].forEach((id, i) => steps.push([t2 + 500 + i * 550, () => on($(r, `.sx-ev[data-ev="${id}"]`))]));
    steps.push([t2 + 2300, () => on($(r, '.sx-fix'))]);
    // 4. Retest after the fix: every check passes; the finding is remediated.
    const t3 = t2 + 4600;
    steps.push([t3, () => { r.classList.remove('r1'); r.classList.add('r2'); stepsTo(r, 'idle'); sxRound(r, 'r2'); on($(r, '.sx-w[data-w="find"]'), false); }]);
    SX_ROWS.forEach((id, i) => {
      steps.push([t3 + 300 + i * 420, () => { setS(st(id), 'run'); st(id)?.classList.add('cur'); }]);
      steps.push([t3 + 300 + i * 420 + 340, () => { setS(st(id), 'ok'); st(id)?.classList.remove('cur'); }]);
    });
    steps.push([t3 + 300 + SX_ROWS.length * 420 + 300, () => r.classList.add('fixed')]);
    return steps;
  },
  dur: 16500,
};

/* 30. Controlled environment (home section, EnvRender.tsx): the AI's request is typed in; the scope gate
   admits the two staging assets and blocks production; the permission gate grants read-only database
   access; the three-step flow runs inside the isolated zone; the evidence gate seals screenshot, log
   and hash onto the result, which goes back to the AI. */
const CE_CLS = ['ask', 'g1', 'g2', 'run', 'g3', 'back'];
const CE_ROWS = ['e1', 'e2', 'e3'];
const env: Timeline = {
  reset(r) {
    r.classList.remove(...CE_CLS);
    $$(r, '.ce-asset, .ce-w, .ce-cap').forEach((e) => on(e, false));
    $(r, '.ce-asset.out')?.classList.remove('blocked');
    stepsTo(r, 'idle');
    typeData($(r, '.ce-ask em'), 0);
  },
  final(r) {
    r.classList.add(...CE_CLS);
    $$(r, '.ce-asset:not(.out), .ce-w, .ce-cap').forEach((e) => on(e));
    $(r, '.ce-asset.out')?.classList.add('blocked');
    stepsTo(r, 'ok');
    typeData($(r, '.ce-ask em'), 999);
  },
  tl(r) {
    const em = $(r, '.ce-ask em');
    const st = (id: string) => $(r, `[data-step="${id}"]`);
    const steps: Step[] = [];
    // 1. The AI's request arrives through MCP.
    steps.push([300, () => r.classList.add('ask')]);
    const len = (em?.dataset.type ?? '').length;
    for (let k = 1; k <= len; k++) steps.push([400 + k * 24, () => typeData(em, k)]);
    // 2. Scope gate: staging assets admitted, production blocked.
    const t1 = 400 + len * 24 + 500;
    steps.push([t1, () => { r.classList.add('g1'); on($(r, '.ce-w[data-w="in"]')); on($(r, '.ce-asset[data-a="1"]')); }]);
    steps.push([t1 + 300, () => on($(r, '.ce-asset[data-a="2"]'))]);
    steps.push([t1 + 800, () => $(r, '.ce-asset.out')?.classList.add('blocked')]);
    // 3. Permission gate: read-only database, approval for active checks.
    const t2 = t1 + 1900;
    steps.push([t2, () => r.classList.add('g2')]);
    // 4. The flow runs inside the isolated zone.
    const t3 = t2 + 1100;
    steps.push([t3, () => r.classList.add('run')]);
    CE_ROWS.forEach((id, i) => {
      steps.push([t3 + 200 + i * 520, () => { setS(st(id), 'run'); st(id)?.classList.add('cur'); }]);
      steps.push([t3 + 200 + i * 520 + 420, () => { setS(st(id), 'ok'); st(id)?.classList.remove('cur'); }]);
    });
    // 5. Evidence gate: screenshot, log and hash sealed onto the result; back to the AI.
    const t4 = t3 + 200 + CE_ROWS.length * 520 + 300;
    steps.push([t4, () => { r.classList.add('g3'); on($(r, '.ce-w[data-w="out"]')); }]);
    ['1', '2', '3'].forEach((id, i) => steps.push([t4 + 400 + i * 350, () => on($(r, `.ce-cap[data-c="${id}"]`))]));
    steps.push([t4 + 1900, () => r.classList.add('back')]);
    return steps;
  },
  dur: 14500,
};

/* 30. Build (home hero): the cursor builds the flow on the canvas, then runs it. It adds a step group from the
   dock, drags the node into place, connects it by dragging between two handles, picks two actions from the
   "what do you want to do?" palette, asks the in-app AI for the last group, and presses Run all (the run part is
   the flow timeline above, shifted). Works on the flow markup with the `bld` class (FlowRender `b`). */
const BUILD_RUN = 13400;
const BUILD_SPAWN = { x: 40, y: 190 };
const hov = (el: Element | null, v = true) => { el?.classList.toggle('hv', v); };
function press(el: Element | null, sched: Sched) {
  if (!el) return;
  el.classList.add('pr');
  sched(180, () => el.classList.remove('pr'));
}
const curDown = (r: HTMLElement, v: boolean) => { $(r, '.cur-ptr')?.classList.toggle('down', v); };
function edgeParts(r: HTMLElement, id: string) {
  return { all: $$(r, `[data-base="${id}"]`), line: $(r, `[data-base="${id}"][data-line]`) as unknown as SVGPathElement | null };
}
function edgeClear(r: HTMLElement, id: string, hidden: boolean) {
  const e = edgeParts(r, id);
  e.all.forEach((x) => { x.classList.toggle('off', hidden); x.style.transition = ''; x.style.strokeDasharray = ''; x.style.strokeDashoffset = ''; });
}
function edgeDraw(r: HTMLElement, id: string, ms: number, sched: Sched) {
  const e = edgeParts(r, id);
  const l = e.line;
  if (!l) return;
  const len = l.getTotalLength();
  l.style.transition = 'none';
  l.style.strokeDasharray = String(len);
  l.style.strokeDashoffset = String(len);
  l.classList.remove('off');
  void l.getBoundingClientRect();
  l.style.transition = `stroke-dashoffset ${ms}ms ease-in-out`;
  l.style.strokeDashoffset = '0';
  sched(ms, () => e.all.forEach((x) => x.classList.remove('off')));
}
const build: Timeline = {
  reset(r, t) {
    flow.reset(r, t);
    const g3 = $(r, '[data-group="g3"]');
    const g4 = $(r, '[data-group="g4"]');
    [g3, g4].forEach((g) => { g?.classList.add('off', 'empty'); g?.classList.remove('sel', 'aiw', 'pop'); });
    if (g3) g3.style.transform = `translate(${BUILD_SPAWN.x}px,${BUILD_SPAWN.y}px)`;
    ['s5', 's6', 's7', 's8'].forEach((id) => { const st = $(r, `[data-step="${id}"]`); st?.classList.add('off'); st?.classList.remove('in'); });
    edgeClear(r, 'e2', true);
    edgeClear(r, 'e3', true);
    $$(r, '.bh, .pal, .aip').forEach((e) => e.classList.remove('on', 'done'));
    $$(r, '.hv, .pr').forEach((e) => e.classList.remove('hv', 'pr'));
    text($(r, '[data-ai-q]'), '');
    curDown(r, false);
    r.dataset.ph = '1';
    cursorAt(r, 560, 470);
  },
  final(r, t) {
    flow.final(r, t);
    $$(r, '.gn').forEach((g) => { g.classList.remove('off', 'empty', 'sel', 'aiw', 'pop'); g.style.transform = ''; });
    $$(r, '.st').forEach((st) => st.classList.remove('off', 'in'));
    edgeClear(r, 'e2', false);
    edgeClear(r, 'e3', false);
    $$(r, '.bh, .pal, .aip').forEach((e) => e.classList.remove('on', 'done'));
    $$(r, '.hv, .pr').forEach((e) => e.classList.remove('hv', 'pr'));
    curDown(r, false);
    r.dataset.ph = '6';
  },
  tl(r, t, sched) {
    const g3 = $(r, '[data-group="g3"]');
    const g4 = $(r, '[data-group="g4"]');
    const grp = $(r, '[data-b="grp"]');
    const ai = $(r, '[data-b="ai"]');
    const pal = $(r, '.pal');
    const aip = $(r, '.aip');
    const q = $(r, '[data-ai-q]');
    const add3 = g3 ? $(g3, '.add') : null;
    const stepIn = (id: string) => { const st = $(r, `[data-step="${id}"]`); st?.classList.remove('off'); st?.classList.add('in'); };
    const pick = (act: string, at: number, stepId: string, last: boolean): Step[] => {
      const it = $(r, `.pal-i[data-act="${act}"]`);
      return [
        [at, () => cursorTo(r, add3)],
        [at + 550, () => { click(r); press(add3, sched); on(pal); }],
        [at + 1000, () => { cursorTo(r, it, 0.3, 0.5); hov(it); }],
        [at + 1600, () => { click(r); press(it, sched); }],
        [at + 1750, () => { on(pal, false); hov(it, false); stepIn(stepId); if (last) g3?.classList.remove('empty', 'sel'); }],
      ];
    };
    const ask = q?.dataset.aiQ ?? '';
    const ph = (n: number) => { r.dataset.ph = String(n); };
    const steps: Step[] = [
      // 1. add a step group from the dock
      [0, () => ph(1)],
      [300, () => { cursorTo(r, grp); hov(grp); }],
      [900, () => { click(r); press(grp, sched); g3?.classList.remove('off'); g3?.classList.add('pop', 'sel'); }],
      [1250, () => hov(grp, false)],
      // 2. drag the node into its place
      [1400, () => { ph(2); cursorTo(r, g3 ? $(g3, '.gh') : null, 0.45, 0.5); }],
      [1950, () => curDown(r, true)],
      [2100, () => {
        const gh = g3 ? $(g3, '.gh') : null;
        if (!g3 || !gh) return;
        const p = pos(r, gh, 0.45, 0.5);
        g3.classList.remove('pop');
        g3.classList.add('drag');
        g3.style.transform = '';
        cursorAt(r, p.x - 3 - BUILD_SPAWN.x, p.y - 2 - BUILD_SPAWN.y);
      }],
      [2750, () => { curDown(r, false); g3?.classList.remove('drag'); }],
      // 3. connect the previous group to it
      [3050, () => { ph(3); $$(r, '.bh[data-h^="e2"]').forEach((h) => on(h)); cursorTo(r, $(r, '.bh[data-h="e2a"]')); }],
      [3600, () => curDown(r, true)],
      [3700, () => { cursorTo(r, $(r, '.bh[data-h="e2b"]')); edgeDraw(r, 'e2', 520, sched); }],
      [4300, () => { curDown(r, false); click(r); $$(r, '.bh').forEach((h) => on(h, false)); }],
      // 4. two actions from the palette
      [4600, () => ph(4)],
      ...pick('open', 4600, 's5', false),
      ...pick('assert', 6700, 's6', true),
      // 5. the in-app AI adds the last group
      [8800, () => { ph(5); cursorTo(r, ai, 0.3, 0.5); hov(ai); }],
      [9400, () => { click(r); press(ai, sched); on(aip); }],
      [9600, () => {
        const each = ask.length ? Math.min(42, 1300 / ask.length) : 0;
        Array.from(ask).forEach((_, i) => sched(i * each, () => text(q, Array.from(ask).slice(0, i + 1).join(''))));
      }],
      [11150, () => { hov(ai, false); g4?.classList.remove('off'); g4?.classList.add('pop', 'aiw'); }],
      [11500, () => stepIn('s7')],
      [11850, () => { stepIn('s8'); g4?.classList.remove('empty'); }],
      [12150, () => edgeDraw(r, 'e3', 420, sched)],
      [12650, () => { g4?.classList.remove('aiw', 'pop'); aip?.classList.add('done'); }],
      [BUILD_RUN, () => ph(6)],
      [BUILD_RUN + 300, () => on(aip, false)],
    ];
    for (const [ms, fn] of flow.tl(r, t, sched)) steps.push([ms + BUILD_RUN, fn]);
    return steps;
  },
  dur: BUILD_RUN + 9200,
};

export const TIMELINES: Record<RenderName, Timeline> = { flow, flowmobile: flow, vars, api, db, mobile, tm, report, record, load, mock, sched, cicd, exit, apirun, dbcheck, ios, gesture, push, aistep, yourai, hands, agents, parallel, aicode, hub, hubsec: hub, security, env, build };
