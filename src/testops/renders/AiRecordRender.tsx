// AI record: the desktop app's "AI cursor while recording" (client core/ai/aicursor.go,
// LiveRecordingPanel; manual part 13). The recorder turns real actions into steps
// with real selectors, the user points the AI cursor at the heading and states an
// intent (a purple row), and on Stop the AI Assistant proposes an ISTQB test case
// plus a workflow whose selectors come from the recording; nothing changes until Apply.
// Written by hand in the render kit (light theme). Text: ./strings.ts; motion: ./timelines.ts.
import type { CSSProperties } from 'react';
import Avatar from './Avatar';
import { Ri } from './kit';
import type { RenderStrings } from './strings';

const RECORDED = [
  { id: 'r1', icon: 'globe', kind: 'arNavigate', sel: 'admin.demo-shop.example/login', val: '' },
  { id: 'r2', icon: 'keyboard', kind: 'arType', sel: '#email', val: 'lan@demo-shop.example' },
  { id: 'r3', icon: 'keyboard', kind: 'arType', sel: '#password', val: '••••••••' },
  { id: 'r4', icon: 'tap', kind: 'arClick', sel: 'button[type="submit"]', val: 'arSignIn' },
] as const;

const WORKFLOW = [
  { t: 'arWf1', sel: 'admin.demo-shop.example/login', v: '' },
  { t: 'arWf2', sel: '#email', v: '{{adminEmail}}' },
  { t: 'arWf3', sel: '#password', v: '{{adminPassword}}' },
  { t: 'arWf4', sel: 'button[type="submit"]', v: '' },
  { t: 'arWf5', sel: 'h1.page-title', v: '' },
] as const;

const TC = [['arTc1', 'arTc1e'], ['arTc2', 'arTc2e'], ['arTc3', 'arTc3e'], ['arTc4', 'arTc4e']] as const;

export default function AiRecordRender({ s }: { s: RenderStrings }) {
  return (
    <div className="rv" style={{ '--rw': '1200', '--rh': '740' } as CSSProperties} role="img" aria-label={s.aiRecordLabel}>
      <div className="r ar" data-render="record" aria-hidden="true">
        <div className="ar-desk">
          {/* The browser the recorder drives. */}
          <div className="ar-browser">
            <div className="ar-bbar">
              <span className="ar-dots"><i /><i /><i /></span>
              <span className="ar-url"><Ri n="lock" c="s12" /><span className="mono">{'admin.demo-shop.example'}</span><span className="mono ar-path-login">{'/login'}</span><span className="mono ar-path-products">{'/products'}</span></span>
              <span className="ar-rec-dot"><i />{s.arRecording}</span>
            </div>
            <div className="ar-page">
              <div className="ar-login">
                <div className="ar-card">
                  <img className="a-logo" src="/brand/smew-logo-64.png" alt="" aria-hidden="true" width={20} height={20} />
                  <b className="ar-h">{s.arPageTitle}</b>
                  <label>{s.arEmail}</label>
                  <div className="ar-inp" data-f="email"><span className="val">{'lan@demo-shop.example'}</span><i className="caret" /></div>
                  <label>{s.arPassword}</label>
                  <div className="ar-inp" data-f="pw"><span className="val">{'••••••••'}</span><i className="caret" /></div>
                  <span className="ar-btn" data-f="submit">{s.arSignIn}</span>
                </div>
              </div>
              <div className="ar-products">
                <div className="ar-top"><b>{s.demoShop}</b><span>{s.arProducts}</span><Avatar face="linh" size={22} className="a-av" /></div>
                <div className="ar-h1-wrap">
                  <b className="ar-h1" data-target="">{s.arProducts}</b>
                  <span className="ar-sub">{s.arProductsSub}</span>
                  <span className="ar-aim"><Ri n="target" c="s12" />{'h1.page-title'}</span>
                </div>
                <div className="ar-grid">
                  {(['arItem1', 'arItem2', 'arItem3'] as const).map((k) => (
                    <div key={k} className="ar-item"><i /><b>{s[k]}</b><span /></div>
                  ))}
                </div>
                {/* Intent popover of the AI cursor (the click does not act on the page). */}
                <div className="ar-pop">
                  <div className="ar-pop-h"><Ri n="sparkles" c="s12" /><b>{s.arPopTitle}</b></div>
                  <div className="ar-pop-in"><span className="val" data-typed="">{s.arPopTyped}</span><i className="caret" /></div>
                  <div className="ar-chips">
                    <span>{s.arChipData}</span><span>{s.arChipLoop}</span><span>{s.arChipVisible}</span>
                    <span className="ar-chip-text">{s.arChipText}</span><span>{s.arChipVar}</span>
                  </div>
                  <div className="ar-ack"><Ri n="check-circle-f" c="s12" />{s.arAck}</div>
                </div>
              </div>
            </div>
          </div>

          {/* SMEW recording panel. */}
          <aside className="ar-panel">
            <div className="ar-ph">
              <img className="a-logo" src="/brand/smew-logo-64.png" alt="" aria-hidden="true" width={20} height={20} />
              <b>{s.arRecording}</b>
              <span className="mono ar-time">{'00:24'}</span>
              <span className="s-sp" />
              <Avatar face="linh" size={20} className="a-av" />
            </div>
            <div className="ar-watch"><Ri n="eye-off" c="s12" />{s.arWatching}</div>
            <div className="ar-tools">
              <span className="ar-cursor-btn"><Ri n="pointer" c="s12" />{s.arCursorBtn}<kbd>{'Ctrl+Alt+A'}</kbd></span>
              <span className="ghost"><Ri n="file" c="s12" />{s.arNoteScreen}</span>
              <span className="ar-stop"><Ri n="stop" c="s12" />{s.arStop}</span>
            </div>
            <div className="ar-sh">{s.arSteps}</div>
            <ol className="ar-steps">
              {RECORDED.map((r, i) => (
                <li key={r.id} className="ar-st" data-rec={r.id}>
                  <span className="n">{i + 1}</span>
                  <Ri n={r.icon} c="s12" />
                  <span className="tx">
                    <b>{s[r.kind]}{r.val && <em>{r.val === 'arSignIn' ? s.arSignIn : r.val}</em>}</b>
                    <code>{r.sel}</code>
                  </span>
                </li>
              ))}
              <li className="ar-st ar-intent" data-rec="r5">
                <span className="n">{'5'}</span>
                <Ri n="sparkles" c="s12" />
                <span className="tx"><b>{s.arIntent}<em>{s.arChipText}</em></b><code>{'h1.page-title'}</code></span>
              </li>
            </ol>
            <div className="ar-synth"><span className="sp"><i /></span>{s.arSynth}</div>
          </aside>
        </div>

        {/* "AI proposal": ISTQB test case + workflow; applied only on click. */}
        <div className="ar-prop">
          <div className="ar-prop-h"><Ri n="sparkles" /><b>{s.arProposal}</b><span className="ar-unres">{s.arUnresolved}</span></div>
          <div className="ar-prop-b">
            <div className="ar-tc">
              <div className="ar-tc-h"><span className="mono">{s.arTcId}</span><b>{s.arTcName}</b></div>
              <div className="ar-meta"><span>{s.arPre}</span><b>{s.arPreText}</b><span>{s.arTech}</span><b>{s.arTechText}</b></div>
              <table>
                <thead><tr><th>{'#'}</th><th>{s.arStepCol}</th><th>{s.arExpectedCol}</th></tr></thead>
                <tbody>
                  {TC.map(([a, e], i) => <tr key={a} className="ar-row"><td>{i + 1}</td><td>{s[a]}</td><td>{s[e]}</td></tr>)}
                </tbody>
              </table>
            </div>
            <div className="ar-wf">
              <div className="ar-wf-h"><Ri n="workflow" c="s12" /><b>{s.arWorkflow}</b><span className="ar-from"><Ri n="record" c="s12" />{s.arFromRec}</span></div>
              <ol>
                {WORKFLOW.map((w, i) => (
                  <li key={w.t} className="ar-row">
                    <span className="n">{i + 1}</span>
                    <span className="tx"><b>{s[w.t]}</b><code>{w.sel}</code>{w.v && <span className="v">{w.v}</span>}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="ar-prop-f">
            <span className="ar-revise">{s.arReviseHint}</span>
            <span className="ghost">{s.arRevise}</span>
            <span className="s-sp" />
            <span className="ghost">{s.arDiscard}</span>
            <span className="ar-apply"><Ri n="check" c="s12" />{s.arApply}</span>
          </div>
        </div>

        <div className="ar-toast">
          <Ri n="check-circle-f" c="s16" />
          <div><b>{s.arToast}</b><span>{s.arToastSub}</span></div>
          <span className="ar-open">{s.arOpenTc}</span>
        </div>
        <div className="cur-ptr"><svg><use href="#i-pointer" /></svg></div>
      </div>
    </div>
  );
}
