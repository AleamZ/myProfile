// Test completion report per ISO/IEC/IEEE 29119-3.
// Ported from the approved landing-v3 render (light theme). Text: ./strings.ts; motion: ./timelines.ts.
import type { CSSProperties } from 'react';
import Avatar from './Avatar';
import { Ri } from './kit';
import type { RenderStrings } from './strings';

export default function ReportRender({ s }: { s: RenderStrings }) {
  return (
    <div className="rv" style={{ "--rw": "1200", "--rh": "740" } as CSSProperties} role="img" aria-label={s.reportLabel}>
      <div className="r" data-render="report" aria-hidden="true">
        <div className="a-title">
          <img className="a-logo" src="/brand/smew-logo-64.png" alt="" aria-hidden="true" width={20} height={20} />
          <span className="a-word">{"SMEW"}</span>
          <span className="a-ws">
            <Ri n="building" c="s12" />
            {s.demoShop}
            <Ri n="chev" c="s12" />
          </span>
          <span className="a-right">
            <span className="sync">
              <Ri n="sync" c="s12" />
              {s.sync}
            </span>
            <span>
              <Ri n="db" c="s12" />
              {"+"}
            </span>
            <span className="env">
              <Ri n="globe" c="s12" />
              {s.staging}
              <Ri n="chev" c="s12" />
            </span>
            <span><Ri n="bell" c="s12" /></span>
            <Avatar face="linh" size={20} className="a-av" />
            <span className="a-win">
              <i><Ri n="win-min" /></i>
              <i><Ri n="win-max" /></i>
              <i><Ri n="x" /></i>
            </span>
          </span>
        </div>
        <div className="a-body">
          <nav className="a-rail">
            <b><Ri n="rocket" c="s16" /></b>
            <b><Ri n="clipboard" c="s16" /></b>
            <b className="on"><Ri n="chart" c="s16" /></b>
            <hr />
            <b><Ri n="boxes" c="s16" /></b>
            <b><Ri n="code" c="s16" /></b>
            <b><Ri n="calendar" c="s16" /></b>
            <b><Ri n="server" c="s16" /></b>
            <b><Ri n="phone" c="s16" /></b>
            <b><Ri n="bug" c="s16" /></b>
            <span style={{ flex: "1" }} />
            <b><Ri n="book" c="s16" /></b>
            <b><Ri n="settings" c="s16" /></b>
            <span style={{ height: "8px" }} />
          </nav>
          <div className="a-main">
            <div className="rep-top">
              <Ri n="check-circle" c="s16" />
              <b>{s.testReport}</b>
              <span className="mut">{s.testCase2}</span>
              <span style={{ color: "var(--app-success)", fontWeight: "600" }}>{"● 12 passed"}</span>
              <span className="mut">
                <Ri n="history" c="s12" />
                {s.n418S}
              </span>
              <span className="s-sp" />
              <span className="seg">
                <span>{s.progress}</span>
                <span className="on">{s.completed}</span>
              </span>
              <span className="ghost">
                <Ri n="download" />
                {s.export}
                <Ri n="chev" c="s12" />
              </span>
            </div>
            <div className="rep">
              <div className="doc">
                <div className="doc-h">
                  <span style={{ display: "inline-flex", gap: "8px", alignItems: "center", fontWeight: "600" }}>
                    <Ri n="shield" />
                    {"SMEW"}
                  </span>
                  <span className="mono">{s.testRecordRun202610230941}</span>
                </div>
                <div className="doc-t">
                  <div>
                    <span className="std">{s.testCompletionReportIsoIecIeee}</span>
                    <h4>{s.release14Regression}</h4>
                    <p>{s.resultsAreCompiledFromTheRunner}</p>
                  </div>
                  <div className="verdict">
                    <b>{"OK"}</b>
                    <span>{s.passedExecutionCriteriaMet}</span>
                  </div>
                </div>
                <div className="meta-g">
                  <div>
                    <span>{s.project}</span>
                    <b>{s.demoShop}</b>
                  </div>
                  <div>
                    <span>{s.date}</span>
                    <b>{"2026-10-23"}</b>
                  </div>
                  <div>
                    <span>{s.round}</span>
                    <b>{"3"}</b>
                  </div>
                  <div>
                    <span>{s.engine}</span>
                    <b>{s.smewRunner}</b>
                  </div>
                </div>
                <div className="metrics">
                  <div className="mbox">
                    <span>{s.executionRate}</span>
                    <b data-n="100" data-suffix="%">{"0%"}</b>
                    <span className="mono" style={{ fontSize: "10px" }}>{s.okNgTotal}</span>
                  </div>
                  <div>
                    <div className="mcells">
                      <div>
                        <span>{s.okPassed}</span>
                        <b className="gr" data-n="12">{"0"}</b>
                      </div>
                      <div>
                        <span>{s.ngFailed}</span>
                        <b>{"0"}</b>
                      </div>
                      <div>
                        <span>{s.blocked}</span>
                        <b>{"0"}</b>
                      </div>
                      <div>
                        <span>{s.notRun}</span>
                        <b>{"0"}</b>
                      </div>
                      <div>
                        <span>{"N/A"}</span>
                        <b>{"0"}</b>
                      </div>
                      <div>
                        <span>{s.total4}</span>
                        <b data-n="12">{"0"}</b>
                      </div>
                    </div>
                    <div className="segbar">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="legend">
                      <span>
                        <i style={{ background: "var(--app-success-solid)" }} />
                        {s.passed3}
                      </span>
                      <span>
                        <i style={{ background: "var(--app-danger-solid)" }} />
                        {s.failed2}
                      </span>
                      <span>
                        <i style={{ background: "#F79009" }} />
                        {s.blocked}
                      </span>
                      <span>
                        <i style={{ background: "#B8BFCB" }} />
                        {s.untested}
                      </span>
                      <span style={{ marginLeft: "auto" }} className="mono">
                        {s.passRateOkTotal}
                        <b data-n="100" data-suffix="%">{"0%"}</b>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="idtab">
                  <div>
                    <span>{s.documentId}</span>
                    <span className="mono">{s.smewTcrR3}</span>
                  </div>
                  <div>
                    <span>{s.reportType}</span>
                    <span>{s.testCompletionReport}</span>
                  </div>
                  <div>
                    <span>{s.standards}</span>
                    <span>{s.isoIecIeee291193Istqb}</span>
                  </div>
                  <div>
                    <span>{s.scope}</span>
                    <span>{s.sp01Sp12CategoriesDetails}</span>
                  </div>
                </div>
                <div className="items">
                  <div>
                    <span>{s.caseId}</span>
                    <span>{s.title}</span>
                    <span>{s.section}</span>
                    <span>{s.results}</span>
                  </div>
                  <div>
                    <span className="mono">{"SP-01"}</span>
                    <span>{s.viewTheProductList}</span>
                    <span>{s.categories}</span>
                    <span className="stt paid">{s.passed3}</span>
                  </div>
                  <div>
                    <span className="mono">{"SP-02"}</span>
                    <span>{s.openProductDetails}</span>
                    <span>{s.categories}</span>
                    <span className="stt paid">{s.passed3}</span>
                  </div>
                  <div>
                    <span className="mono">{"SP-07"}</span>
                    <span>{s.addAProductToTheCart}</span>
                    <span>{s.cart}</span>
                    <span className="stt paid">{s.passed3}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="cur-ptr"><svg><use href="#i-pointer" /></svg></div>
      </div>
    </div>
  );
}
