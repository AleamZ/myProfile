// Security Assessment (home section): an ORIGINAL illustration with demo data, captioned as such.
// A security console in three columns. Left: the SCOPE the customer authorized (three staging assets
// light up; production is locked outside the scope) and the rules of engagement. Centre: one scan
// RUN over the target, five checks lighting up one by one; the authorization check turns red.
// Right: the FINDING assembles itself — severity, the request log, a screenshot, how to reproduce,
// the remediation hint. Then the RETEST: the failed check runs again and passes, and the finding
// is stamped remediated. Built from the render kit's primitives (frame, title bar, chips, status
// rows); layout, story and motion are its own. Text: ./strings-sec.ts; motion: timelines.ts "security".
import type { CSSProperties } from 'react';
import { Ri } from './kit';
import type { IconName } from './sprite.ts';
import type { SecStrings } from './strings-sec';

const ASSETS: { id: string; icon: IconName; out?: boolean }[] = [
  { id: '1', icon: 'globe' }, { id: '2', icon: 'code' }, { id: '3', icon: 'db' }, { id: '4', icon: 'lock', out: true },
];
const CHECKS: { id: string; icon: IconName }[] = [
  { id: 'c1', icon: 'key' }, { id: 'c2', icon: 'history' }, { id: 'c3', icon: 'shield' }, { id: 'c4', icon: 'search' }, { id: 'c5', icon: 'lock' },
];
const EVIDENCE: { id: string; icon: IconName }[] = [
  { id: '1', icon: 'file-code' }, { id: '2', icon: 'image' }, { id: '3', icon: 'list-check' },
];

export default function SecRender({ s }: { s: SecStrings }) {
  return (
    <div className="rv" style={{ '--rw': '1200', '--rh': '680' } as CSSProperties} role="img" aria-label={s.label}>
      <div className="r sx" data-render="security" aria-hidden="true">
        <div className="a-title">
          <img className="a-logo" src="/brand/smew-logo-64.png" alt="" aria-hidden="true" width={20} height={20} />
          <span className="a-word">SMEW</span>
          <span className="a-ws"><Ri n="shield" c="s12" />{s.title}</span>
          <span className="a-right">
            <span className="chip"><Ri n="server" c="s12" />{s.env}</span>
            <span className="chip rd sx-stop"><Ri n="stop" c="s12" />{s.stop}</span>
          </span>
        </div>

        <div className="sx-body">
          <svg className="sx-wires" viewBox="0 0 1200 620" preserveAspectRatio="none">
            <path className="sx-w" data-w="scope" d="M300 300C330 300 330 300 360 300" />
            <path className="sx-w" data-w="find" d="M880 206C910 206 910 206 940 206" />
          </svg>

          <aside className="sx-col sx-scope">
            <div className="sx-h"><Ri n="target" c="s12" /><b>{s.scopeT}</b></div>
            {ASSETS.map((a, i) => (
              <div key={a.id} className={a.out ? 'sx-asset out' : 'sx-asset'} data-a={a.id}>
                <span className="sx-ai"><Ri n={a.icon} c="s12" /></span>
                <span className="sx-tx"><b>{s.assets[i].name}</b><em>{s.assets[i].sub}</em></span>
                <span className="sx-ok"><Ri n={a.out ? 'x' : 'check'} c="s12" /></span>
              </div>
            ))}
            <div className="sx-roe"><Ri n="info" c="s12" /><span>{s.roe}</span></div>
          </aside>

          <section className="sx-col sx-run">
            <div className="sx-rh">
              <span className="sx-round" data-r1={s.round1} data-r2={s.round2}>{s.round1}</span>
              <span className="sx-prog"><i /></span>
              <span className="chip sx-sum sx-sum-fail"><Ri n="alert" c="s12" />{s.sumFail}</span>
              <span className="chip gr sx-sum sx-sum-ok"><Ri n="check" c="s12" />{s.sumOk}</span>
            </div>
            <div className="sx-rows">
              {CHECKS.map((c, i) => (
                <div key={c.id} className="st sx-row" data-step={c.id} data-s="idle">
                  <span className="n">{String(i + 1)}</span>
                  <Ri n={c.icon} c="s12 ti" />
                  <span className="tx"><b>{s.checks[i].name}</b><em>{s.checks[i].detail}</em></span>
                  <span className="sg">
                    <i className="p" />
                    <i className="w" />
                    <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                    <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                  </span>
                </div>
              ))}
            </div>
            <div className="sx-note"><Ri n="eye" c="s12" />{s.note}</div>
          </section>

          <aside className="sx-col sx-find">
            <div className="sx-h"><Ri n="bug" c="s12" /><b>{s.findT}</b></div>
            <div className="sx-card">
              <div className="sx-ct">
                <span className="sx-sev">{s.sev}</span>
                <b>{s.findTitle}</b>
              </div>
              {EVIDENCE.map((e, i) => (
                <div key={e.id} className="sx-ev" data-ev={e.id}>
                  <Ri n={e.icon} c="s12" />
                  <span>{s.evidence[i]}</span>
                </div>
              ))}
              <div className="sx-fix"><Ri n="pencil" c="s12" /><span>{s.fix}</span></div>
              <div className="sx-done"><Ri n="check-circle-f" c="s12" />{s.done}</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
