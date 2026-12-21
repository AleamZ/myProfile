import {getLanding,type LpTone} from './landing'
import type {Lang} from '../i18n/lang'
import {Icon} from './renders/kit'
import Stage from './renders/Stage'
type PageCtx={locale:Lang}
function Head({ eyebrow, title, lead, id }: { eyebrow?: string; title: string; lead?: string; id: string }) {
  return (
    <div className="section-head">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="h2" id={id}>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}

const tone = (t: LpTone) => `lp-st ${t}`;

/** Four product facts under the hero (customer logos come from proof.ts, LogoBand, once there are real ones). */
export function Facts({ ctx }: { ctx: PageCtx }) {
  const f = getLanding(ctx.locale).facts;
  return (
    <section className="lp-facts" aria-label={f.aria}>
      <div className="container">
        <ul className="lp-fact-row">
          {f.items.map((x) => <li key={x.title} className="lp-fact"><b>{x.title}</b><span>{x.body}</span></li>)}
        </ul>
      </div>
    </section>
  );
}

export function Problem({ ctx }: { ctx: PageCtx }) {
  const s = getLanding(ctx.locale).problem;
  return (
    <section className="section" aria-labelledby="lp-problem">
      <div className="container">
        <Head eyebrow={s.eyebrow} title={s.title} lead={s.lead} id="lp-problem" />
        <div className="lp-problems">
          {s.cards.map((r) => (
            <article key={r.title} className="lp-problem">
              <span className="lp-k"><Icon n={r.icon} />{r.tag}</span>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Platform({ ctx }: { ctx: PageCtx }) {
  const s = getLanding(ctx.locale).platform;
  return (
    <section className="section alt" aria-labelledby="platform-title">
      <div className="container">
        <Head eyebrow={s.eyebrow} title={s.title} lead={s.lead} id="platform-title" />
        <div className="lp-hub"><Stage name="hubsec" locale={ctx.locale} /></div>
        <div className="lp-pillars">
          {s.pillars.map((p) => (
            <article key={p.key} className="card lp-pillar">
              <span className="lp-pillar-tag"><span className="ico"><Icon n={p.icon} /></span>{p.name}</span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              <div className="lp-mini">
                {p.ways.length > 0 && <div className="lp-ways">{p.ways.map((w) => <span key={w} className="lp-st brand">{w}</span>)}</div>}
                {p.rows.map((r) => <div key={r.label} className="lp-row"><span>{r.label}</span><span className={tone(r.tone)}>{r.state}</span></div>)}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Test run, link test cases, mark status, create defects, release report; then the app screen where a release is
 * measured against its exit criteria (the `exit` render: the cursor opens the release objective and checks each one). */
export function How({ ctx }: { ctx: PageCtx }) {
  const s = getLanding(ctx.locale).how;
  const o = s.out;
  return (
    <section className="section" id="how" aria-labelledby="lp-how">
      <div className="container">
        <Head eyebrow={s.eyebrow} title={s.title} lead={s.lead} id="lp-how" />
        <ol className="lp-flow">
          {s.steps.map((x, i) => <li key={x.title} className="lp-step"><span className="lp-n">{i + 1}</span><h3>{x.title}</h3><p>{x.body}</p></li>)}
        </ol>
        <div className="lp-out">
          <div className="lp-out-copy">
            <div className="lp-out-text">
              <span className="eyebrow">{o.eyebrow}</span>
              <h3>{o.title}</h3>
              <p>{o.body}</p>
            </div>
            <div className="lp-aichip"><span className="ico"><Icon n="sparkles" /></span><div><b>{o.chip.title}</b><span>{o.chip.body}</span></div></div>
          </div>
          <Stage name="exit" locale={ctx.locale} plain />
        </div>
      </div>
    </section>
  );
}

/** AI control: what the system enforces, with the controlled-environment render below. */
export function Control({ ctx }: { ctx: PageCtx }) {
  const s = getLanding(ctx.locale).control;
  return (
    <section className="section tint" id="solutions" aria-labelledby="lp-what">
      <div className="container split split-stack">
        <div className="split-copy">
          <Head eyebrow={s.eyebrow} title={s.title} lead={s.lead} id="lp-what" />
          <div className="split-list">
            {s.items.map((r) => (
              <div key={r.title} className="split-item">
                <span className="ico"><Icon n={r.icon} /></span>
                <div><h3>{r.title}</h3><p>{r.body}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="split-media"><Stage name="env" locale={ctx.locale} /></div>
      </div>
    </section>
  );
}

export function SecuritySpear({ ctx }: { ctx: PageCtx }) {
  const s = getLanding(ctx.locale).security;
  return (
    <section className="section" id="security" aria-labelledby="lp-sec">
      <div className="container">
        <div className="lp-spear split split-stack">
          <div className="split-copy">
            <Head eyebrow={s.eyebrow} title={s.title} lead={s.lead} id="lp-sec" />
            <div className="split-list">
              {s.points.map((r) => (
                <div key={r.title} className="split-item">
                  <span className="ico"><Icon n={r.icon} /></span>
                  <div><h3>{r.title}</h3><p>{r.body}</p></div>
                </div>
              ))}
              <p className="lp-note">{s.note}</p>
            </div>
          </div>
          <div className="split-media"><Stage name="security" locale={ctx.locale} /></div>
        </div>
      </div>
    </section>
  );
}

/** SaaS, on-premise, air-gapped; the enterprise controls; the comparison table. */
export function Deploy({ ctx }: { ctx: PageCtx }) {
  const s = getLanding(ctx.locale).deploy;
  const t = s.table;
  return (
    <section className="section alt" id="deploy" aria-labelledby="deploy-title">
      <div className="container">
        <Head eyebrow={s.eyebrow} title={s.title} lead={s.lead} id="deploy-title" />
        <div className="lp-modes">
          {s.modes.map((m) => <article key={m.key} className={`lp-mode ${m.key}`}><span className="lp-mode-ic"><Icon n={m.icon} /></span><h3>{m.title}</h3><p>{m.body}</p></article>)}
        </div>
        <div className="cards c3 lp-sec-items">
          {s.items.map((r) => <article key={r.title} className="card"><span className="ico"><Icon n={r.icon} /></span><h3>{r.title}</h3><p>{r.body}</p></article>)}
        </div>
        <div className="lp-table">
          <table>
            <caption>{t.caption}</caption>
            <thead><tr>{t.head.map((h, i) => <th key={h} scope="col" className={i === 0 ? 'lp-th0' : undefined}>{h}</th>)}</tr></thead>
            <tbody>{t.rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th>{r.cells.map((c, i) => <td key={`${r.label}-${i}`}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
