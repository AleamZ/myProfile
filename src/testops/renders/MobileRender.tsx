// Mobile: the app sign-in flow on a device with the live screen.
// Ported from the approved landing-v3 render (light theme). Text: ./strings.ts; motion: ./timelines.ts.
import type { CSSProperties } from 'react';
import Avatar from './Avatar';
import { Ri } from './kit';
import type { RenderStrings } from './strings';

export default function MobileRender({ s }: { s: RenderStrings }) {
  return (
    <div className="rv" style={{ "--rw": "1200", "--rh": "740" } as CSSProperties} role="img" aria-label={s.mobileLabel}>
      <div className="r" data-render="mobile" aria-hidden="true">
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
              <span className="s-crumb">{s.mobileApp}</span>
              <span className="s-name">{s.appSignIn}</span>
              <span className="chip">
                <Ri n="phone" c="s12" />
                {s.mobileAndroidIos}
              </span>
              <span className="chip">{s.n7Steps}</span>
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
              <span className="ghost">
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
                {s.n2Variables}
              </span>
            </div>
            <div style={{ flex: "1", display: "flex", minHeight: "0" }}>
              <div className="cv">
                <div className="dock-l">
                  <b><Ri n="library" /></b>
                  <b><Ri n="boxes" /></b>
                  <b><Ri n="globe" /></b>
                  <b><Ri n="db" /></b>
                  <b><Ri n="branch" /></b>
                  <b><Ri n="var" /></b>
                  <b><Ri n="code" /></b>
                </div>
                <span className="pillnode" style={{ left: "62px", top: "58px", display: "none" }}>{s.start}</span>
                <div className="gn " data-group="g1" style={{ left: "290px", top: "40px" }}>
                  <div className="gh">
                    <span className="ico"><Ri n="phone" c="s12" /></span>
                    <span className="t">
                      <b>{s.signInToTheApp}</b>
                      <span>{s.mobile7Steps}</span>
                    </span>
                    <span className="cnt">
                      <Ri n="check" c="s12" />
                      <i className="c">{"7/7"}</i>
                    </span>
                    <Ri n="chev" c="s12 ter" />
                  </div>
                  <div className="gb">
                    <div className="st" data-step="m1" data-s="idle">
                      <span className="n">{"1"}</span>
                      <Ri n="phone" c="s12 ti" />
                      <span className="tx">
                        <b>{s.openTheApp}</b>
                        <em>{"com.example.demoshop"}</em>
                      </span>
                      <span className="sg">
                        <i className="p" />
                        <i className="w" />
                        <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                        <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                      </span>
                    </div>
                    <div className="st" data-step="m2" data-s="idle">
                      <span className="n">{"2"}</span>
                      <Ri n="tap" c="s12 ti" />
                      <span className="tx">
                        <b>{s.tapTheUsernameField}</b>
                        <em>{"id/username"}</em>
                      </span>
                      <span className="sg">
                        <i className="p" />
                        <i className="w" />
                        <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                        <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                      </span>
                    </div>
                    <div className="st" data-step="m3" data-s="idle">
                      <span className="n">{"3"}</span>
                      <Ri n="keyboard" c="s12 ti" />
                      <span className="tx">
                        <b>{s.enterUsername}</b>
                        <em><span className="v">{s.email}</span></em>
                      </span>
                      <span className="sg">
                        <i className="p" />
                        <i className="w" />
                        <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                        <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                      </span>
                    </div>
                    <div className="st" data-step="m4" data-s="idle">
                      <span className="n">{"4"}</span>
                      <Ri n="tap" c="s12 ti" />
                      <span className="tx">
                        <b>{s.tapThePasswordField}</b>
                        <em>{"id/password"}</em>
                      </span>
                      <span className="sg">
                        <i className="p" />
                        <i className="w" />
                        <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                        <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                      </span>
                    </div>
                    <div className="st" data-step="m5" data-s="idle">
                      <span className="n">{"5"}</span>
                      <Ri n="keyboard" c="s12 ti" />
                      <span className="tx">
                        <b>{s.enterPassword}</b>
                        <em>
                          <span className="v">{s.password}</span>
                          {s.masked}
                        </em>
                      </span>
                      <span className="sg">
                        <i className="p" />
                        <i className="w" />
                        <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                        <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                      </span>
                    </div>
                    <div className="st" data-step="m6" data-s="idle">
                      <span className="n">{"6"}</span>
                      <Ri n="tap" c="s12 ti" />
                      <span className="tx">
                        <b>{s.tapTheSignInButton}</b>
                        <em>{s.textSignIn}</em>
                      </span>
                      <span className="sg">
                        <i className="p" />
                        <i className="w" />
                        <i className="k"><svg><use href="#i-check-circle-f" /></svg></i>
                        <i className="x"><svg><use href="#i-x-circle-f" /></svg></i>
                      </span>
                    </div>
                    <div className="st" data-step="m7" data-s="idle">
                      <span className="n">{"7"}</span>
                      <Ri n="check-circle" c="s12 ti" />
                      <span className="tx">
                        <b>{s.checkTheHomeScreen}</b>
                        <em>{s.helloLanIsVisible}</em>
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
                <div className="zoom">
                  <Ri n="minus" />
                  <b>{"100%"}</b>
                  <Ri n="plus" />
                  <Ri n="maximize" />
                  <span className="ghost" style={{ padding: "0" }}>
                    <Ri n="arrow" c="s12" />
                    {s.horizontal}
                    <Ri n="chev" c="s12" />
                  </span>
                </div>
                <div className="toast" style={{ right: "14px" }}>
                  <Ri n="check-circle-f" c="s16" />
                  <div>
                    <b>{s.signInToTheAppPassed}</b>
                    <span>{s.all7StepsPassed37}</span>
                  </div>
                </div>
              </div>
              <aside className="dev">
                <div className="rp-h">
                  <Ri n="phone" />
                  <b>{s.deviceScreen}</b>
                  <span className="x"><Ri n="x" /></span>
                </div>
                <div className="dev-list">
                  <div className="dev-row">
                    <span className="cbx"><svg><use href="#i-check" /></svg></span>
                    {s.androidDemoDevice}
                    <span className="chip gr" style={{ height: "18px", fontSize: "10px", marginLeft: "auto" }}>{s.live}</span>
                  </div>
                  <div className="dev-row">
                    <span className="cbx off" />
                    {s.iosDemoDevice}
                    <span className="mut" style={{ marginLeft: "auto", fontSize: "10.5px" }}>{s.ready}</span>
                  </div>
                </div>
                <div className="dev-stage">
                  <div className="phone">
                    <div className="screen">
                      <div className="scr login">
                        <div className="sbar">
                          <span>{"9:41"}</span>
                          <span>{"●●● 100%"}</span>
                        </div>
                        <div className="appbar">{s.demoShop}</div>
                        <div className="lg">
                          <h5>{s.signIn}</h5>
                          <p>{s.welcomeBack}</p>
                          <label>{s.username}</label>
                          <div className="inpm" data-f="u">
                            <span className="ph">{s.yourEmail}</span>
                            <span className="val" data-type="lan@demo-shop.example" />
                          </div>
                          <label>{s.password2}</label>
                          <div className="inpm" data-f="p">
                            <span className="ph">{s.enterPassword}</span>
                            <span className="val" data-type="••••••••" />
                          </div>
                          <div className="btnm" data-f="b">{s.signIn}</div>
                          <p style={{ textAlign: "center", color: "#C4461A", marginTop: "2px" }}>{s.forgotPassword}</p>
                        </div>
                      </div>
                      <div className="scr home">
                        <div className="sbar">
                          <span>{"9:41"}</span>
                          <span>{"●●● 100%"}</span>
                        </div>
                        <div className="appbar">{s.home}</div>
                        <div className="hm">
                          <div className="hi">
                            <b>{s.helloLan}</b>
                            <span>{s.youHave2NewOrders}</span>
                          </div>
                          <h6>{s.bestSellers}</h6>
                          <div className="mprod">
                            <i />
                            <div>
                              <b>{s.canvasToteBag}</b>
                              <span>{s.n250000Vnd}</span>
                            </div>
                          </div>
                          <div className="mprod">
                            <i />
                            <div>
                              <b>{s.insulatedBottle500ml}</b>
                              <span>{s.n185000Vnd}</span>
                            </div>
                          </div>
                          <div className="mprod">
                            <i />
                            <div>
                              <b>{s.leatherNotebook}</b>
                              <span>{s.n120000Vnd}</span>
                            </div>
                          </div>
                        </div>
                        <div className="navm">
                          <span className="on">{s.home}</span>
                          <span>{s.orders2}</span>
                          <span>{s.account}</span>
                        </div>
                      </div>
                      <i className="tapfx" />
                    </div>
                  </div>
                </div>
                <div className="dev-cap">{s.liveDeviceScreenWhileRunning}</div>
              </aside>
            </div>
          </div>
        </div>
        <div className="cur-ptr"><svg><use href="#i-pointer" /></svg></div>
      </div>
    </div>
  );
}
