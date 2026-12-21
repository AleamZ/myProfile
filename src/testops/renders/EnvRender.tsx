// What SMEW is (home section): an ORIGINAL illustration with demo data, captioned as such.
// A controlled environment with three gates across the top — Scope, Permission, Evidence. Left:
// your AI sends a request through MCP (typed in). Centre, inside the perimeter: the scope gate
// admits the two staging assets and blocks production with a Stop flag; the permission gate grants
// read-only database access; the three-step flow runs in the isolated zone. Right: the evidence gate
// seals screenshot, log and hash onto the result, which returns to the AI. Built from the render kit's
// primitives; layout, story and motion are its own. Text: ./strings-env.ts; motion: timelines.ts "env".
import type { CSSProperties } from 'react';
import { Ri } from './kit';
import type { IconName } from './sprite.ts';
import type { EnvStrings } from './strings-env';

const GATES: IconName[] = ['target', 'key', 'file'];
const ASSETS: { id: string; icon: IconName; out?: boolean }[] = [
  { id: '1', icon: 'globe' }, { id: '2', icon: 'code' }, { id: '3', icon: 'lock', out: true },
];
const ROWS: { id: string; icon: IconName }[] = [{ id: 'e1', icon: 'users' }, { id: 'e2', icon: 'tap' }, { id: 'e3', icon: 'db' }];
const CAPS: IconName[] = ['image', 'file-code', 'lock'];

export default function EnvRender({ s }: { s: EnvStrings }) {
  return (
    <div className="rv" style={{ '--rw': '1200', '--rh': '680' } as CSSProperties} role="img" aria-label={s.label}>
      <div className="r ce" data-render="env" aria-hidden="true">
        <div className="a-title">
          <img className="a-logo" src="/brand/smew-logo-64.png" alt="" aria-hidden="true" width={20} height={20} />
          <span className="a-word">SMEW</span>
          <span className="a-ws"><Ri n="layers" c="s12" />{s.title}</span>
          <span className="a-right">
            <span className="chip"><Ri n="server" c="s12" />{s.env}</span>
            <span className="chip rd"><Ri n="stop" c="s12" />{s.stop}</span>
          </span>
        </div>

        <div className="ce-body">
          <svg className="ce-wires" viewBox="0 0 1200 620" preserveAspectRatio="none">
            <path className="ce-w" data-w="in" d="M268 300C300 300 300 300 332 300" />
            <path className="ce-w" data-w="out" d="M868 300C900 300 900 300 932 300" />
          </svg>

          <aside className="ce-col ce-ai">
            <div className="ce-h"><Ri n="sparkles" c="s12" /><b>{s.aiT}</b><span className="chip or">{s.via}</span></div>
            <div className="ce-ask"><Ri n="terminal" c="s12" /><em data-type={s.ask} /></div>
          </aside>

          <section className="ce-env">
            <div className="ce-gates">
              {s.gates.map((g, i) => (
                <div key={g.name} className="ce-gate" data-g={String(i + 1)}>
                  <span className="ce-gi"><Ri n={GATES[i]} c="s12" /></span>
                  <span className="ce-tx"><b>{g.name}</b><em>{g.sub}</em></span>
                  <span className="ce-gk"><Ri n="check" c="s12" /></span>
                </div>
              ))}
            </div>
            <div className="ce-zone">
              <div className="ce-assets">
                {ASSETS.map((a, i) => (
                  <div key={a.id} className={a.out ? 'ce-asset out' : 'ce-asset'} data-a={a.id}>
                    <Ri n={a.icon} c="s12" />
                    <span className="ce-tx"><b>{s.assets[i].name}</b><em>{s.assets[i].sub}</em></span>
                    <span className="ce-ak"><Ri n={a.out ? 'x-octagon' : 'check'} c="s12" />{a.out ? s.blocked : ''}</span>
                  </div>
                ))}
              </div>
              <div className="ce-perm"><Ri n="key" c="s12" />{s.perm}</div>
              <div className="ce-run">
                <div className="ce-rh"><Ri n="play" c="s12" /><b>{s.runT}</b></div>
                {ROWS.map((x, i) => (
                  <div key={x.id} className="st ce-row" data-step={x.id} data-s="idle">
                    <span className="n">{String(i + 1)}</span>
                    <Ri n={x.icon} c="s12 ti" />
                    <span className="tx"><b>{s.rows[i].name}</b><em>{s.rows[i].detail}</em></span>
                    <span className="sg">
                      <i className="p" /><i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <aside className="ce-col ce-out">
            <div className="ce-h"><Ri n="send" c="s12" /><b>{s.resT}</b></div>
            <div className="ce-res">
              <span className="chip gr ce-ok"><Ri n="check" c="s12" />{s.resOk}</span>
              {s.caps.map((c, i) => (
                <div key={c} className="ce-cap" data-c={String(i + 1)}><Ri n={CAPS[i]} c="s12" /><span>{c}</span></div>
              ))}
              <div className="ce-back"><Ri n="sparkles" c="s12" />{s.back}</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
