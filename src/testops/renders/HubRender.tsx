// SMEW as the hub of automation testing (2026-10-26, home #hub and /platform/hub): a STRATEGY
// ILLUSTRATION with demo data, captioned as such on the page, not a screen of the app. Left: what flows IN,
// the three entries that send work (a tester in the app, the developer's AI in an IDE or a terminal through
// MCP, a project coded with AI) and what the workspace already holds (Testware test cases, data sources and
// environments, API and database, the web, mobile and API targets). Centre: SMEW with an Integration
// Studio canvas. Right: what flows OUT (runs and reports, a defect with evidence, CI/CD, schedules, the team
// dashboard). The animation (timelines.ts "hub") cycles four beats: (1) a request arrives from one entry
// (the entry changes every cycle); (2) the AI looks up what the workspace already has; (3) it reuses the
// existing studio, adds one step and edits one, no duplicate studio; (4) the run goes out: the first run
// fails at the total check and files a defect with a screenshot and the log, the rerun passes, the result
// lands in the test log and the CI pipeline is green. No counts or metrics are claimed.
// Written by hand in the render kit (light theme). Text: ./strings.ts; motion: ./timelines.ts.
import type { CSSProperties } from 'react';
import { Ri } from './kit';
import type { IconName } from './sprite.ts';
import type { RenderStrings } from './strings';

type K = keyof RenderStrings;

/** Who sends work in (left, top): each has a connector into the hub. */
const ENTRIES: { id: string; icon: IconName; t: K; e: K; y: number }[] = [
  { id: '1', icon: 'users', t: 'hbE1', e: 'hbE1s', y: 154 },
  { id: '2', icon: 'terminal', t: 'hbE2', e: 'hbE2s', y: 226 },
  { id: '3', icon: 'workflow', t: 'hbE3', e: 'hbE3s', y: 298 },
];
/** What the workspace already holds (left, bottom). */
const USES: { id: string; icon: IconName; t: K; y: number }[] = [
  { id: '1', icon: 'clipboard', t: 'hbR1', y: 392 },
  { id: '2', icon: 'table', t: 'hbR2', y: 444 },
  { id: '3', icon: 'db', t: 'hbR3', y: 496 },
  { id: '4', icon: 'globe', t: 'hbR4', y: 548 },
];
/** What flows out (right): connector end y of each card. */
const OUTS = { log: 200, bug: 292, ci: 372, sched: 434, dash: 508 } as const;
/** What the AI finds in the workspace (beat 2). */
const FOUND: { id: string; icon: IconName; k: K; t: K }[] = [
  { id: '1', icon: 'workflow', k: 'hbK1', t: 'hbF1' },
  { id: '2', icon: 'layers', k: 'hbK2', t: 'hbF2' },
  { id: '3', icon: 'clipboard', k: 'hbK3', t: 'hbF3' },
  { id: '4', icon: 'table', k: 'hbK4', t: 'hbF4' },
];
/** The steps of the existing studio; b3 is added, b4 edited (beat 3). */
const STEPS: { id: string; icon: IconName; t: K; e: K; v?: boolean; tag?: 'new' | 'edit' }[] = [
  { id: 'b1', icon: 'layers', t: 'hbS1', e: 'hbS1e' },
  { id: 'b2', icon: 'tap', t: 'hbS2', e: 'hbS2e' },
  { id: 'b3', icon: 'keyboard', t: 'hbS3', e: 'hbS3e', v: true, tag: 'new' },
  { id: 'b4', icon: 'list-check', t: 'hbS4', e: 'hbS4e', tag: 'edit' },
  { id: 'b5', icon: 'db', t: 'hbS5', e: 'hbS5e' },
];
const BEATS: K[] = ['hbB1', 'hbB2', 'hbB3', 'hbB4'];

/** Port of the hub on each side, where the connectors meet. */
const HUB_L = 344;
const HUB_R = 856;
const PORT_Y = 340;
const inPath = (y: number) => `M280 ${y}C312 ${y} 312 ${PORT_Y} ${HUB_L} ${PORT_Y}`;
const outPath = (y: number) => `M${HUB_R} ${PORT_Y}C888 ${PORT_Y} 888 ${y} 920 ${y}`;

/** Home icon sets: who sends work in, and the stages of the flow (strings-home.ts tells the story). */
const HOME_E: IconName[] = ['sparkles', 'users', 'branch'];
const HOME_S: IconName[] = ['clipboard', 'globe', 'db', 'shield', 'dashboard'];
/** Who it serves, shown as a band above the hub on the home page. */
const HOME_SERVE: { icon: IconName; label: string }[] = [
  { icon: 'branch', label: 'CI/CD' }, { icon: 'check-circle', label: 'QA' }, { icon: 'lock', label: 'Security' }, { icon: 'building', label: 'Management' },
];

/** sec: a security step inside the flow; home: the landing-hero story (band, icons, taller canvas). */
export default function HubRender({ s, sec = false, home = false }: { s: RenderStrings; sec?: boolean; home?: boolean }) {
  const steps = sec
    ? [...STEPS, { id: 'b6', icon: 'shield' as IconName, t: 'hbS6' as K, e: 'hbS6e' as K }]
    : STEPS;
  return (
    <div className="rv" style={{ "--rw": "1200", "--rh": home ? "740" : "680" } as CSSProperties} role="img" aria-label={s.hubLabel}>
      <div className={home ? "r hb home" : "r hb"} data-render="hub" data-src="2" aria-hidden="true">
        {home && (
          <div className="hb-serve">
            {HOME_SERVE.map((x) => <span key={x.label} className="hb-serve-chip"><Ri n={x.icon} c="s12" />{x.label}</span>)}
          </div>
        )}
        <div className="hb-shift">
        <svg className="hb-wires" viewBox="0 0 1200 680" preserveAspectRatio="none">
          {ENTRIES.map((x) => <path key={x.id} className="hb-w hb-we" data-we={x.id} d={inPath(x.y)} />)}
          {USES.map((x) => <path key={x.id} className="hb-w hb-wu" data-wu={x.id} d={inPath(x.y)} />)}
          {Object.entries(OUTS).map(([id, y]) => <path key={id} className="hb-w hb-wo" data-wo={id} d={outPath(y)} />)}
          <circle className="hb-port" cx={HUB_L} cy={PORT_Y} r="5" />
          <circle className="hb-port" cx={HUB_R} cy={PORT_Y} r="5" />
        </svg>

        <div className="hb-col hb-left">
          <span className="hb-colh"><Ri n="import" c="s12" />{s.hbIn}</span>
          {ENTRIES.map((x, i) => (
            <div key={x.id} className="hb-card hb-entry" data-e={x.id} style={{ top: x.y - 32 }}>
              <span className="hb-ico"><Ri n={home ? HOME_E[i] : x.icon} c="s16" /></span>
              <span className="hb-tx"><b>{s[x.t]}</b><em>{s[x.e]}</em></span>
              <span className="hb-send"><Ri n="send" c="s12" /></span>
            </div>
          ))}
          <span className="hb-grp" style={{ top: 344 }}>{s.hbUses}</span>
          {USES.map((x) => (
            <div key={x.id} className="hb-card hb-use" data-u={x.id} style={{ top: x.y - 22 }}>
              <Ri n={x.icon} c="s12" />
              <b>{s[x.t]}</b>
            </div>
          ))}
        </div>

        <div className="hb-hub">
          <div className="hb-hh">
            <img className="a-logo" src="/brand/smew-logo-64.png" alt="" aria-hidden="true" width={20} height={20} />
            <span className="hb-ht"><b>{s.hbHub}</b><em>{s.hbHubSub}</em></span>
            <span className="chip or">{s.hbStudio}</span>
          </div>
          <ol className="hb-beats">
            {BEATS.map((k, i) => (
              <li key={k} data-b={String(i + 1)}><i>{String(i + 1)}</i>{s[k]}</li>
            ))}
          </ol>
          <div className="hb-req">
            <span className="hb-from">{s.hbFrom}</span>
            <span className="chip hb-src hb-src1"><Ri n="users" c="s12" />{s.hbSrc1}</span>
            <span className="chip hb-src hb-src2"><Ri n="terminal" c="s12" />{s.hbSrc2}</span>
            <span className="chip hb-src hb-src3"><Ri n="workflow" c="s12" />{s.hbSrc3}</span>
            <div className="hb-ask"><Ri n="sparkles" c="s12" /><em data-type={s.hbAsk} /></div>
          </div>
          <div className="hb-look">
            <div className="hb-lh"><Ri n="search" c="s12" /><b>{s.hbLook}</b></div>
            <div className="hb-found">
              {FOUND.map((x) => (
                <div key={x.id} className="hb-f" data-f={x.id}>
                  <Ri n={x.icon} c="s12" />
                  <span className="hb-tx"><em>{s[x.k]}</em><b>{s[x.t]}</b></span>
                  <span className="hb-ok"><Ri n="check" c="s12" />{s.hbFound}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="hb-cv">
            <div className="gn hb-g">
              <div className="gh">
                <span className="ico"><Ri n="workflow" c="s12" /></span>
                <span className="t"><b>{s.hbWf}</b><span>{s.hbWfSub}</span></span>
                <span className="chip hb-nodup"><Ri n="copy" c="s12" />{s.hbNoDup}</span>
                <span className="chip rd hb-run hb-r1">{s.hbRun1}</span>
                <span className="chip gr hb-run hb-r2">{s.hbRun2}</span>
              </div>
              <div className="gb">
                {steps.map((x, i) => (
                  <div key={x.id} className={x.tag === 'new' ? 'st hb-new' : 'st'} data-step={x.id} data-s="idle">
                    <span className="n">{String(i + 1)}</span>
                    <Ri n={home && HOME_S[i] ? HOME_S[i] : x.icon} c="s12 ti" />
                    <span className="tx">
                      <b>{s[x.t]}</b>
                      <em>{x.v ? <span className="v">{s[x.e]}</span> : s[x.e]}</em>
                    </span>
                    {x.tag === 'new' && <span className="hb-tag hb-tnew"><Ri n="plus" c="s12" />{s.hbNew}</span>}
                    {x.tag === 'edit' && <span className="hb-tag hb-tedit"><Ri n="pencil" c="s12" />{s.hbEdited}</span>}
                    <span className="sg">
                      <i className="p" />
                      <i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="hb-col hb-right">
          <span className="hb-colh"><Ri n="send" c="s12" />{s.hbOut}</span>
          <div className="hb-card hb-out" data-o="log" style={{ top: 162 }}>
            <div className="hb-oh"><Ri n="list-check" c="s12" /><b>{s.hbO1}</b></div>
            <div className="hb-row hb-row1"><Ri n="x-circle-f" c="s12" />{s.hbO1a}</div>
            <div className="hb-row hb-row2"><Ri n="check-circle-f" c="s12" />{s.hbO1b}</div>
          </div>
          <div className="hb-card hb-out" data-o="bug" style={{ top: 248 }}>
            <div className="hb-oh"><Ri n="bug" c="s12" /><b>{s.hbO2}</b></div>
            <span className="hb-sub">{s.hbO2s}</span>
            <div className="hb-ev">
              <span><Ri n="image" c="s12" />{s.hbShot}</span>
              <span><Ri n="file" c="s12" />{s.hbLog}</span>
            </div>
          </div>
          <div className="hb-card hb-out" data-o="ci" style={{ top: 346 }}>
            <div className="hb-oh"><Ri n="branch" c="s12" /><b>{s.hbO3}</b><span className="chip gr hb-ci"><Ri n="check" c="s12" />{s.hbCi}</span></div>
          </div>
          <div className="hb-card hb-out" data-o="sched" style={{ top: 408 }}>
            <div className="hb-oh"><Ri n="calendar" c="s12" /><b>{s.hbO4}</b><span className="hb-when">{s.hbO4s}</span></div>
          </div>
          <div className="hb-card hb-out" data-o="dash" style={{ top: 470 }}>
            <div className="hb-oh"><Ri n="dashboard" c="s12" /><b>{s.hbO5}</b></div>
            <div className="hb-bars"><i /><i /><i /><i /><i /><i /><i /></div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
