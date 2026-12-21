// API Studio: send a POST, get 201 Created, assertions pass.
// Ported from the approved landing-v3 render (light theme). Text: ./strings.ts; motion: ./timelines.ts.
import type { CSSProperties } from 'react';
import Avatar from './Avatar';
import { Ri } from './kit';
import type { RenderStrings } from './strings';

export default function ApiRender({ s }: { s: RenderStrings }) {
  return (
    <div className="rv" style={{ "--rw": "1200", "--rh": "740" } as CSSProperties} role="img" aria-label={s.apiLabel}>
      <div className="r" data-render="api" aria-hidden="true">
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
            <b className="on"><Ri n="rocket" c="s16" /></b>
            <b><Ri n="clipboard" c="s16" /></b>
            <b><Ri n="chart" c="s16" /></b>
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
            <div className="api-tabs">
              <span>
                <b className="mth get">{"GET"}</b>
                {s.listProducts}
                <i className="dotg" />
              </span>
              <span className="on">
                <b className="mth post">{"POST"}</b>
                {s.placeOrder}
                <i className="dotg" />
              </span>
              <span><Ri n="plus" c="s12" /></span>
            </div>
            <div className="api-wrap">
              <div className="api-col">
                <div className="s-head">
                  <span className="s-crumb">{s.ordersCheckoutFlow}</span>
                  <span className="s-name">{s.placeOrder}</span>
                  <span className="s-sp" />
                  <span className="ghost"><Ri n="history" /></span>
                  <span className="ghost">
                    <Ri n="file" />
                    {s.importScript}
                  </span>
                  <span className="ghost">
                    <Ri n="workflow" />
                    {s.integration}
                  </span>
                  <span className="ghost">
                    <Ri n="copy" />
                    {s.share}
                  </span>
                  <span className="ghost">
                    <Ri n="code" />
                    {s.code}
                  </span>
                </div>
                <div className="urlbar">
                  <div className="box">
                    <span className="m">
                      {"POST "}
                      <Ri n="chev" c="s12" />
                    </span>
                    <span className="u">
                      <span className="v">{s.baseurl}</span>
                      {"/orders"}
                    </span>
                    <span className="ty">
                      <Ri n="flag" c="s12" />
                      {s.functional}
                      <Ri n="chev" c="s12" />
                    </span>
                  </div>
                  <span className="sendbtn">
                    {s.send}
                    <span className="sp"><i /></span>
                  </span>
                </div>
                <div className="subtabs">
                  <span>{s.docs}</span>
                  <span>{s.params}</span>
                  <span>{s.auth}</span>
                  <span>
                    {s.headers}
                    <i className="cnt">{"(2)"}</i>
                  </span>
                  <span className="on">{s.body}</span>
                  <span>{s.script}</span>
                  <span>
                    {s.assertions2}
                    <i className="cnt">{"(2)"}</i>
                  </span>
                  <span>{s.dbVerify}</span>
                </div>
                <div style={{ display: "flex", gap: "14px", padding: "8px 12px 0", fontSize: "11px", color: "var(--app-muted)" }}>
                  <span>{s.none}</span>
                  <span style={{ color: "var(--app-ink)" }}>{s.raw}</span>
                  <span>{s.formData}</span>
                  <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    {"JSON "}
                    <Ri n="chev" c="s12" />
                  </span>
                </div>
                <div className="code" style={{ flex: "1" }}>
                  <div>
                    <span className="ln">{"1"}</span>
                    <span className="lc"><span className="tk-p">{"{"}</span></span>
                  </div>
                  <div>
                    <span className="ln">{"2"}</span>
                    <span className="lc">
                      {' '}
                      <span className="tk-k">{s.productid}</span>
                      <span className="tk-p">{": "}</span>
                      <span className="tk-n">{"42"}</span>
                      <span className="tk-p">{","}</span>
                    </span>
                  </div>
                  <div>
                    <span className="ln">{"3"}</span>
                    <span className="lc">
                      {' '}
                      <span className="tk-k">{s.quantity}</span>
                      <span className="tk-p">{": "}</span>
                      <span className="tk-n">{"1"}</span>
                      <span className="tk-p">{","}</span>
                    </span>
                  </div>
                  <div>
                    <span className="ln">{"4"}</span>
                    <span className="lc">
                      {' '}
                      <span className="tk-k">{s.note}</span>
                      <span className="tk-p">{": "}</span>
                      <span className="tk-s">{s.deliverDuringOfficeHours}</span>
                    </span>
                  </div>
                  <div>
                    <span className="ln">{"5"}</span>
                    <span className="lc"><span className="tk-p">{"}"}</span></span>
                  </div>
                </div>
                <div className="resp">
                  <div className="resp-h">
                    <span className="t on" data-rt="body">{s.body}</span>
                    <span className="t">
                      {s.headers}
                      <i className="cnt" style={{ fontStyle: "normal", color: "var(--app-tertiary)" }}>{"(6)"}</i>
                    </span>
                    <span className="t" data-rt="tests">
                      {s.testResults}
                      <i style={{ fontStyle: "normal", color: "var(--app-tertiary)" }}>{"(2)"}</i>
                    </span>
                    <span className="t">{s.analysis}</span>
                    <span className="meta">
                      <span className="badge-st">{s.n201Created}</span>
                      <span><b style={{ color: "var(--app-ink)" }}>{"142 ms"}</b></span>
                      <span>{"214 B"}</span>
                    </span>
                  </div>
                  <div className="resp-empty">{s.sendTheRequestToSeeThe}</div>
                  <div className="resp-body">
                    <div className="code">
                      <div data-line="">
                        <span className="ln">{"1"}</span>
                        <span className="lc"><span className="tk-p">{"{"}</span></span>
                      </div>
                      <div data-line="">
                        <span className="ln">{"2"}</span>
                        <span className="lc">
                          {' '}
                          <span className="tk-k">{s.data}</span>
                          <span className="tk-p">{": {"}</span>
                        </span>
                      </div>
                      <div data-line="">
                        <span className="ln">{"3"}</span>
                        <span className="lc">
                          {' '}
                          <span className="tk-k">{"\"id\""}</span>
                          <span className="tk-p">{": "}</span>
                          <span className="tk-n">{"1042"}</span>
                          <span className="tk-p">{","}</span>
                        </span>
                      </div>
                      <div data-line="">
                        <span className="ln">{"4"}</span>
                        <span className="lc">
                          {' '}
                          <span className="tk-k">{s.productid}</span>
                          <span className="tk-p">{": "}</span>
                          <span className="tk-n">{"42"}</span>
                          <span className="tk-p">{","}</span>
                        </span>
                      </div>
                      <div data-line="">
                        <span className="ln">{"5"}</span>
                        <span className="lc">
                          {' '}
                          <span className="tk-k">{s.status}</span>
                          <span className="tk-p">{": "}</span>
                          <span className="tk-s">{s.pending}</span>
                          <span className="tk-p">{","}</span>
                        </span>
                      </div>
                      <div data-line="">
                        <span className="ln">{"6"}</span>
                        <span className="lc">
                          {' '}
                          <span className="tk-k">{s.total}</span>
                          <span className="tk-p">{": "}</span>
                          <span className="tk-n">{"150000"}</span>
                        </span>
                      </div>
                      <div data-line="">
                        <span className="ln">{"7"}</span>
                        <span className="lc">
                          {' '}
                          <span className="tk-p">{"}"}</span>
                        </span>
                      </div>
                      <div data-line="">
                        <span className="ln">{"8"}</span>
                        <span className="lc"><span className="tk-p">{"}"}</span></span>
                      </div>
                    </div>
                  </div>
                  <div className="resp-tests">
                    <div className="tsum">
                      {s.total2}
                      <b>{"2"}</b>
                      {s.passed}
                      <b>{"2"}</b>
                      {s.failed0}
                    </div>
                    <div className="tres">
                      <span className="pass">{s.pass}</span>
                      {s.statusCodeEquals201}
                    </div>
                    <div className="tres">
                      <span className="pass">{s.pass}</span>
                      {s.body2}
                      <span className="mono">{"data.status"}</span>
                      {s.equalsPending}
                    </div>
                    <div className="tres">
                      <span className="pass">{s.env}</span>
                      {s.extracted}
                      <span className="mono" style={{ color: "var(--app-info)" }}>{s.orderid1042}</span>
                      {s.intoTheStagingEnvironment}
                    </div>
                  </div>
                </div>
              </div>
              <aside className="tree">
                <div className="srch">
                  <Ri n="search" c="s12" />
                  {s.search}
                </div>
                <div>
                  <Ri n="chev" c="s12 ter" />
                  <Ri n="library" c="s12 fold" />
                  <b>{s.products}</b>
                </div>
                <div className="l1">
                  <b className="mth get">{"GET"}</b>
                  {s.listProducts}
                </div>
                <div className="l1">
                  <b className="mth get">{"GET"}</b>
                  {s.productDetails}
                </div>
                <div>
                  <Ri n="chev" c="s12 ter" />
                  <Ri n="library" c="s12 fold" />
                  <b>{s.orders2}</b>
                </div>
                <div className="l1">
                  <Ri n="folder" c="s12 fold" />
                  {s.checkoutFlow}
                </div>
                <div className="l2">
                  <b className="mth post">{"POST"}</b>
                  {s.signIn}
                </div>
                <div className="l2 on">
                  <b className="mth post">{"POST"}</b>
                  {s.placeOrder}
                </div>
                <div className="l2">
                  <b className="mth get">{"GET"}</b>
                  {s.viewOrder}
                </div>
                <div className="l1">
                  <Ri n="folder" c="s12 fold" />
                  {s.cancelOrder}
                </div>
                <div style={{ marginTop: "8px", color: "var(--app-tertiary)", fontSize: "10.5px", whiteSpace: "normal", height: "auto", lineHeight: "1.5" }}>{s.protocolsRestWebsocketSocketIoGrpc}</div>
              </aside>
            </div>
          </div>
        </div>
        <div className="cur-ptr"><svg><use href="#i-pointer" /></svg></div>
      </div>
    </div>
  );
}
