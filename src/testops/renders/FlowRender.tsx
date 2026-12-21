// Integration Studio running the end-to-end checkout flow (hero).
// Ported from the approved landing-v3 render (light theme). Text: ./strings.ts; motion: ./timelines.ts.
import type { CSSProperties } from 'react';
import Avatar from './Avatar';
import { Ri } from './kit';
import type { RenderStrings } from './strings';
import type { BuildStrings } from './strings-build';

/** The end-to-end Checkout flow: API and database steps, then two web groups (home hero) or two mobile groups
 * (/features/mobile, `flowmobile`). An Integration is Web or Mobile, never both (manual int-web-or-mobile). */
export default function FlowRender({ s, mobile = false, b }: { s: RenderStrings; mobile?: boolean; b?: BuildStrings }) {
  const ui = mobile ? 'phone' : 'monitor';
  return (
    <div className="rv" style={{ "--rw": "1200", "--rh": "740" } as CSSProperties} role="img" aria-label={b ? b.label : mobile ? s.flowMobileLabel : s.flowLabel}>
      <div className={b ? "r bld" : "r"} data-render="flow" aria-hidden="true">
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
            <div className="s-head">
              <span className="s-crumb">{s.orders}</span>
              <span className="s-name">{s.endToEndCheckout}</span>
              <span className="chip">
                <Ri n="layers" c="s12" />
                {mobile ? s.apiDbMobile : s.apiDbWeb}
              </span>
              <span className="chip">{s.n8Steps}</span>
              <span className="seg" style={{ marginLeft: "6px" }}>
                <span className="on">
                  <Ri n="workflow" c="s12" />
                  {s.canvas}
                </span>
                <span>
                  <Ri n="layers" c="s12" />
                  {s.diagram}
                </span>
              </span>
              <span className="s-sp" />
              <span className="ghost">
                <Ri n="history" />
                {s.history}
              </span>
              <span className="ghost">
                <Ri n="file" />
                {s.report}
              </span>
              <span className="ghost">
                <Ri n="bug" />
                {s.debug}
              </span>
              <span className="runbtn">
                <span className="lbl">
                  <Ri n="playf" c="s12" />
                  <i className="rl" style={{ fontStyle: "normal" }}>{s.runAll}</i>
                </span>
                <span className="lbl stop">
                  <Ri n="stop" c="s12" />
                  {s.stop}
                </span>
                <span className="dd"><Ri n="chev" c="s12" /></span>
              </span>
            </div>
            <div className="s-rib">
              <span className="seg">
                <span className="on">{s.run}</span>
                <span>{s.tools}</span>
                <span>{s.file}</span>
              </span>
              <span className="ghost">
                <Ri n="rows" />
                <b>{s.quickLocalRun}</b>
                {s.headlessBrowserStopOnFailure}
                <Ri n="chev" c="s12" />
              </span>
              <span className="ghost">
                <Ri n="record" />
                {s.record}
              </span>
              <span className="ghost" data-b="ai">
                <Ri n="sparkles" />
                {s.aiAssistant}
              </span>
              <span className="ghost">
                <Ri n="settings" />
                {s.flowSettings}
              </span>
              <span className="s-sp" />
              <span className="ghost">
                <Ri n="var" />
                {s.n4Variables}
              </span>
            </div>
            <div className="cv">
              <div className="progress" />
              <div className="dock-l">
                <b><Ri n="library" /></b>
                <b data-b="grp"><Ri n="boxes" /></b>
                <b><Ri n="globe" /></b>
                <b><Ri n="db" /></b>
                <b><Ri n="branch" /></b>
                <b><Ri n="var" /></b>
                <b><Ri n="code" /></b>
              </div>
              <svg className="edges">
                <path d="M312 122 H320.0 Q328.0 122 328.0 130 V172 Q328.0 180 336.0 180 H338" />
                <path d="M337 176 L343 180 L337 184" />
                <path className="ok" data-edge="e1" d="M312 122 H320.0 Q328.0 122 328.0 130 V172 Q328.0 180 336.0 180 H338" />
                <path className="ok" data-edge="e1" d="M337 176 L343 180 L337 184" />
                <text x="334.0" y="154.0">{s.onSuccess}</text>
                <path data-base="e2" data-line="" d="M580 180 H588.0 Q596.0 180 596.0 172 V130 Q596.0 122 604.0 122 H606" />
                <path data-base="e2" d="M605 118 L611 122 L605 126" />
                <path className="ok" data-edge="e2" d="M580 180 H588.0 Q596.0 180 596.0 172 V130 Q596.0 122 604.0 122 H606" />
                <path className="ok" data-edge="e2" d="M605 118 L611 122 L605 126" />
                <text data-base="e2" x="602.0" y="154.0">{s.onSuccess}</text>
                <path data-base="e3" data-line="" d="M848 122 H856.0 Q864.0 122 864.0 130 V172 Q864.0 180 872.0 180 H874" />
                <path data-base="e3" d="M873 176 L879 180 L873 184" />
                <path className="ok" data-edge="e3" d="M848 122 H856.0 Q864.0 122 864.0 130 V172 Q864.0 180 872.0 180 H874" />
                <path className="ok" data-edge="e3" d="M873 176 L879 180 L873 184" />
                <text data-base="e3" x="870.0" y="154.0">{s.onSuccess}</text>
              </svg>
              <div className="gn " data-group="g1" style={{ left: "76px", top: "100px" }}>
                <div className="gh">
                  <span className="ico"><Ri n="globe" c="s12" /></span>
                  <span className="t">
                    <b>{s.createOrderViaApi}</b>
                    <span>{s.api2Steps}</span>
                  </span>
                  <span className="cnt">
                    <Ri n="check" c="s12" />
                    <i className="c">{"2/2"}</i>
                  </span>
                  <Ri n="chev" c="s12 ter" />
                </div>
                <div className="gb">
                  <div className="st" data-step="s1" data-s="idle">
                    <span className="n">{"1"}</span>
                    <Ri n="globe" c="s12 ti" />
                    <span className="tx">
                      <b>{s.signIn}</b>
                      <em>
                        {s.postAuthLogin}
                        <span className="v">{s.token}</span>
                      </em>
                    </span>
                    <span className="sg">
                      <i className="p" />
                      <i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                  <div className="st" data-step="s2" data-s="idle">
                    <span className="n">{"2"}</span>
                    <Ri n="globe" c="s12 ti" />
                    <span className="tx">
                      <b>{s.placeOrder}</b>
                      <em>
                        {s.postOrders}
                        <span className="v">{s.orderid}</span>
                      </em>
                    </span>
                    <span className="sg">
                      <i className="p" />
                      <i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                  <div className="add">
                    <Ri n="plus" c="s12" />
                    {s.addStep}
                  </div>
                </div>
              </div>
              <div className="gn " data-group="g2" style={{ left: "344px", top: "158px" }}>
                <div className="gh">
                  <span className="ico"><Ri n="db" c="s12" /></span>
                  <span className="t">
                    <b>{s.checkInTheDb}</b>
                    <span>{s.database2Steps}</span>
                  </span>
                  <span className="cnt">
                    <Ri n="check" c="s12" />
                    <i className="c">{"2/2"}</i>
                  </span>
                  <Ri n="chev" c="s12 ter" />
                </div>
                <div className="gb">
                  <div className="st" data-step="s3" data-s="idle">
                    <span className="n">{"1"}</span>
                    <Ri n="db" c="s12 ti" />
                    <span className="tx">
                      <b>{s.readTheOrder}</b>
                      <em>
                        {s.selectStatus}
                        <span className="v">{s.dbstatus}</span>
                      </em>
                    </span>
                    <span className="sg">
                      <i className="p" />
                      <i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                  <div className="st" data-step="s4" data-s="idle">
                    <span className="n">{"2"}</span>
                    <Ri n="list-check" c="s12 ti" />
                    <span className="tx">
                      <b>{s.compareValues}</b>
                      <em>
                        <span className="v">{s.dbstatus}</span>
                        {s.equalsPending}
                      </em>
                    </span>
                    <span className="sg">
                      <i className="p" />
                      <i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                  <div className="add">
                    <Ri n="plus" c="s12" />
                    {s.addStep}
                  </div>
                </div>
              </div>
              <div className="gn " data-group="g3" style={{ left: "612px", top: "100px" }}>
                <div className="gh">
                  <span className="ico"><Ri n={ui} c="s12" /></span>
                  <span className="t">
                    <b>{mobile ? s.confirmOnTheApp : s.confirmOnTheWeb}</b>
                    <span>{mobile ? s.mobile2Steps : s.web2Steps}</span>
                  </span>
                  <span className="cnt">
                    <Ri n="check" c="s12" />
                    <i className="c">{"2/2"}</i>
                  </span>
                  <Ri n="chev" c="s12 ter" />
                </div>
                <div className="gb">
                  <div className="st" data-step="s5" data-s="idle">
                    <span className="n">{"1"}</span>
                    <Ri n={ui} c="s12 ti" />
                    <span className="tx">
                      <b>{mobile ? s.openTheOrderScreen : s.openTheOrderPage}</b>
                      <em>
                        {mobile ? "#" : "/orders/"}
                        <span className="v">{s.orderid}</span>
                      </em>
                    </span>
                    <span className="sg">
                      <i className="p" />
                      <i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                  <div className="st" data-step="s6" data-s="idle">
                    <span className="n">{"2"}</span>
                    <Ri n="check-circle" c="s12 ti" />
                    <span className="tx">
                      <b>{s.checkTheStatus}</b>
                      <em>{s.awaitingPaymentIsVisible}</em>
                    </span>
                    <span className="sg">
                      <i className="p" />
                      <i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                  <div className="add">
                    <Ri n="plus" c="s12" />
                    {s.addStep}
                  </div>
                </div>
              </div>
              <div className="gn " data-group="g4" style={{ left: "880px", top: "158px" }}>
                <div className="gh">
                  <span className="ico"><Ri n={ui} c="s12" /></span>
                  <span className="t">
                    <b>{mobile ? s.notificationInTheApp : s.checkTheAdminPage}</b>
                    <span>{mobile ? s.mobile2Steps : s.web2Steps}</span>
                  </span>
                  <span className="cnt">
                    <Ri n="check" c="s12" />
                    <i className="c">{"2/2"}</i>
                  </span>
                  <Ri n="chev" c="s12 ter" />
                </div>
                <div className="gb">
                  <div className="st" data-step="s7" data-s="idle">
                    <span className="n">{"1"}</span>
                    <Ri n={ui} c="s12 ti" />
                    <span className="tx">
                      <b>{mobile ? s.openTheNotifications : s.openTheAdminPage}</b>
                      <em>{mobile ? "com.example.demoshop" : "/admin/orders"}</em>
                    </span>
                    <span className="sg">
                      <i className="p" />
                      <i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                  <div className="st" data-step="s8" data-s="idle">
                    <span className="n">{"2"}</span>
                    <Ri n="check-circle" c="s12 ti" />
                    <span className="tx">
                      <b>{mobile ? s.checkTheNotification : s.checkTheOrderList}</b>
                      <em>
                        {s.order}
                        <span className="v">{s.orderid}</span>
                        {mobile ? s.created : s.listed}
                      </em>
                    </span>
                    <span className="sg">
                      <i className="p" />
                      <i className="w" />
                      <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                      <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                    </span>
                  </div>
                  <div className="add">
                    <Ri n="plus" c="s12" />
                    {s.addStep}
                  </div>
                </div>
              </div>
              {b && (
                <>
                  <i className="bh" data-h="e2a" />
                  <i className="bh" data-h="e2b" />
                  <i className="bh" data-h="e3a" />
                  <i className="bh" data-h="e3b" />
                  <div className="pal">
                    <b className="pal-t">{b.palTitle}</b>
                    <span className="pal-s">
                      <Ri n="search" c="s12" />
                      {b.palSearch}
                    </span>
                    <span className="pal-c">
                      <i className="on">{b.chipAll}</i>
                      <i>{b.chipBrowser}</i>
                      <i>{b.chipCheck}</i>
                      <i>{b.chipData}</i>
                    </span>
                    <span className="pal-i" data-act="open">
                      <span className="ico"><Ri n="globe" c="s12" /></span>
                      <span className="tx">
                        <b>{b.actOpen}</b>
                        <em>{b.actOpenSub}</em>
                      </span>
                    </span>
                    <span className="pal-i" data-act="click">
                      <span className="ico"><Ri n="pointer" c="s12" /></span>
                      <span className="tx">
                        <b>{b.actClick}</b>
                        <em>{b.actClickSub}</em>
                      </span>
                    </span>
                    <span className="pal-i" data-act="type">
                      <span className="ico"><Ri n="keyboard" c="s12" /></span>
                      <span className="tx">
                        <b>{b.actType}</b>
                        <em>{b.actTypeSub}</em>
                      </span>
                    </span>
                    <span className="pal-i" data-act="assert">
                      <span className="ico"><Ri n="list-check" c="s12" /></span>
                      <span className="tx">
                        <b>{b.actAssert}</b>
                        <em>{b.actAssertSub}</em>
                      </span>
                    </span>
                  </div>
                  <div className="aip">
                    <span className="aip-h">
                      <Ri n="sparkles" c="s12" />
                      {s.aiAssistant}
                    </span>
                    <span className="aip-q">
                      <i data-ai-q={b.aiAsk} />
                      <u />
                    </span>
                    <span className="aip-d">
                      <Ri n="check-circle-f" c="s12" />
                      {b.aiDone}
                    </span>
                  </div>
                </>
              )}
              <div className="zoom">
                <Ri n="minus" />
                <b>{"92%"}</b>
                <Ri n="plus" />
                <Ri n="maximize" />
                <span className="ghost" style={{ padding: "0" }}>
                  <Ri n="arrow" c="s12" />
                  {s.horizontal}
                  <Ri n="chev" c="s12" />
                </span>
              </div>
              <div className="toast">
                <Ri n="check-circle-f" c="s16" />
                <div>
                  <b>{s.endToEndCheckoutPassed}</b>
                  <span>{s.all8StepsPassed32}</span>
                </div>
              </div>
            </div>
            <div className="bd">
              <div className="bd-tabs">
                <span className="on">{s.results}</span>
                <span>{s.log}</span>
                <span>{s.variables}</span>
                <span>{s.more}</span>
                <span className="sum" data-sum="">{s.neverRun}</span>
              </div>
              <div className="bd-body">
                <div className="bd-res">
                  <span data-when="">{s.readyToRunOnThisMachine}</span>
                  <span className="big">
                    <b className="gr" data-pass="">{"0 passed"}</b>
                    {" · 0 failed · 0 blocked"}
                  </span>
                  <a>{s.openTheFullReport}</a>
                </div>
                <div className="bd-log">
                  <div data-log="s1">
                    <span className="tm">{"09:41:00"}</span>
                    <span className="ok">{"✓"}</span>
                    <span>{s.postAuthLogin20096Ms}</span>
                  </div>
                  <div data-log="s2">
                    <span className="tm">{"09:41:01"}</span>
                    <span className="ok">{"✓"}</span>
                    <span>{s.postOrders201142MsOrderid}</span>
                  </div>
                  <div data-log="s3">
                    <span className="tm">{"09:41:02"}</span>
                    <span className="ok">{"✓"}</span>
                    <span>{s.dbSelectStatusFromOrders1}</span>
                  </div>
                  <div data-log="s4">
                    <span className="tm">{"09:41:03"}</span>
                    <span className="ok">{"✓"}</span>
                    <span>{s.compareDbstatusPending}</span>
                  </div>
                  <div data-log="s5">
                    <span className="tm">{"09:41:04"}</span>
                    <span className="ok">{"✓"}</span>
                    <span>{mobile ? s.mobileOpenComExampleDemoshop : s.webOpenOrders1042Chromium}</span>
                  </div>
                  <div data-log="s6">
                    <span className="tm">{"09:41:05"}</span>
                    <span className="ok">{"✓"}</span>
                    <span>{mobile ? s.mobileAwaitingPaymentSeen : s.webAwaitingPaymentSeen}</span>
                  </div>
                  <div data-log="s7">
                    <span className="tm">{"09:41:06"}</span>
                    <span className="ok">{"✓"}</span>
                    <span>{mobile ? s.mobileOpenNotifications : s.webOpenAdminOrders}</span>
                  </div>
                  <div data-log="s8">
                    <span className="tm">{"09:41:07"}</span>
                    <span className="ok">{"✓"}</span>
                    <span>{mobile ? s.mobileOrder1042NotificationSeen : s.webOrder1042Listed}</span>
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
