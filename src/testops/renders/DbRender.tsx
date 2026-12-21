// Database Studio: query orders on PostgreSQL, 5 rows, assertion passes.
// Ported from the approved landing-v3 render (light theme). Text: ./strings.ts; motion: ./timelines.ts.
import type { CSSProperties } from 'react';
import Avatar from './Avatar';
import { Ri } from './kit';
import type { RenderStrings } from './strings';

export default function DbRender({ s }: { s: RenderStrings }) {
  return (
    <div className="rv" style={{ "--rw": "1200", "--rh": "740" } as CSSProperties} role="img" aria-label={s.dbLabel}>
      <div className="r" data-render="db" aria-hidden="true">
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
              <span className="on">
                <Ri n="db" c="s12" />
                {s.latestOrders}
              </span>
              <span>
                <Ri n="db" c="s12" />
                {s.findOrderById}
                <i className="dotg" />
              </span>
              <span>
                <Ri n="db" c="s12" />
                {s.cancelOrder1001}
                <i className="dotg" />
              </span>
              <span><Ri n="plus" c="s12" /></span>
            </div>
            <div className="db-tool">
              <span className="db-run">
                <Ri n="playf" c="s12" />
                {s.runAll}
              </span>
              <span className="ghost">
                <i className="cb" />
                {s.dryRunRollback}
              </span>
              <span className="ghost">
                <Ri n="plus" c="s12" />
                {s.sendToCanvas}
              </span>
              <span className="ghost">
                <Ri n="workflow" />
                {s.integration}
              </span>
              <span className="s-sp" />
              <span className="seg">
                <span className="on">{s.queryEditor}</span>
                <span>{s.visual}</span>
                <span>{s.erDiagram}</span>
              </span>
            </div>
            <div className="db-wrap">
              <aside className="schema">
                <div className="conn">
                  <Ri n="db" c="s12" />
                  {s.shopDatabase}
                  <span className="chip" style={{ height: "18px", fontSize: "10px", marginLeft: "auto" }}>{"PostgreSQL"}</span>
                </div>
                <div className="tb">
                  <Ri n="table" c="s12" />
                  {s.customers}
                  <small>{s.n3Columns}</small>
                </div>
                <div className="tb on">
                  <Ri n="table" c="s12" />
                  <b>{s.orders3}</b>
                  <small>{s.n6Columns}</small>
                </div>
                <div className="col">
                  {"id"}
                  <em>{s.bigint}</em>
                </div>
                <div className="col">
                  {"customer_email"}
                  <em>{s.text}</em>
                </div>
                <div className="col">
                  {"product_id"}
                  <em>{s.int}</em>
                </div>
                <div className="col">
                  {s.status2}
                  <em>{s.text}</em>
                </div>
                <div className="col">
                  {s.total3}
                  <em>{s.numeric}</em>
                </div>
                <div className="col">
                  {"created_at"}
                  <em>{s.timestamptz}</em>
                </div>
                <div className="tb">
                  <Ri n="table" c="s12" />
                  {"page_views"}
                  <small>{s.n5Columns}</small>
                </div>
                <div className="tb">
                  <Ri n="table" c="s12" />
                  {s.products2}
                  <small>{s.n4Columns}</small>
                </div>
                <div style={{ marginTop: "10px", fontSize: "10.5px", color: "var(--app-tertiary)", lineHeight: "1.5" }}>{s.postgresqlMysqlMariadbSqlServerSqlite}</div>
              </aside>
              <div className="db-col">
                <div className="editor">
                  <div className="code">
                    <div data-sql="">
                      <span className="ln">{"1"}</span>
                      <span className="lc">
                        <span style={{ color: "#6A9955" }}>{s.ordersFromTheLast24Hours}</span>
                      </span>
                    </div>
                    <div data-sql="">
                      <span className="ln">{"2"}</span>
                      <span className="lc">
                        <span className="tk-kw">{s.select}</span>
                        {' '}
                        <span className="tk-p">{s.idCustomerEmailProductIdStatus}</span>
                      </span>
                    </div>
                    <div data-sql="">
                      <span className="ln">{"3"}</span>
                      <span className="lc">
                        <span className="tk-kw">{s.from}</span>
                        {' '}
                        <span className="tk-p">{s.orders3}</span>
                      </span>
                    </div>
                    <div data-sql="">
                      <span className="ln">{"4"}</span>
                      <span className="lc">
                        <span className="tk-kw">{s.where}</span>
                        {' '}
                        <span className="tk-p">{s.createdAt}</span>
                        <span className="tk-f">{s.now}</span>
                        <span className="tk-p">{"() - "}</span>
                        <span className="tk-kw">{s.interval}</span>
                        {' '}
                        <span className="tk-s">{s.n1Day}</span>
                      </span>
                    </div>
                    <div data-sql="">
                      <span className="ln">{"5"}</span>
                      <span className="lc">
                        <span className="tk-kw">{s.orderBy}</span>
                        {' '}
                        <span className="tk-p">{"id "}</span>
                        <span className="tk-kw">{s.desc}</span>
                        <span className="tk-p">{";"}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid-res">
                  <div className="gr-tabs">
                    <span className="on">{s.results}</span>
                    <span>{s.outputMapping}</span>
                    <span>{s.history}</span>
                    <span>
                      {s.assertions2}
                      <i style={{ fontStyle: "normal", color: "var(--app-tertiary)" }}>{"(1)"}</i>
                    </span>
                  </div>
                  <div className="gr-meta">
                    <span data-meta="">{s.notRun}</span>
                    <span className="ok">
                      <Ri n="check-circle-f" c="s12" />
                      {s.assertionRowCount1Passed}
                    </span>
                  </div>
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>{"#"}</th>
                        <th>{"id"}</th>
                        <th>{"customer_email"}</th>
                        <th>{"product_id"}</th>
                        <th>{s.status2}</th>
                        <th>{s.total3}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="ter">{"1"}</td>
                        <td className="id">{"1046"}</td>
                        <td>{"lan@demo-shop.example"}</td>
                        <td>{"40"}</td>
                        <td><span className="stt paid">{s.paid}</span></td>
                        <td>{"150.000"}</td>
                      </tr>
                      <tr>
                        <td className="ter">{"2"}</td>
                        <td className="id">{"1045"}</td>
                        <td>{"minh@demo-shop.example"}</td>
                        <td>{"41"}</td>
                        <td><span className="stt pend">{s.pending2}</span></td>
                        <td>{"90.000"}</td>
                      </tr>
                      <tr>
                        <td className="ter">{"3"}</td>
                        <td className="id">{"1044"}</td>
                        <td>{"hoa@demo-shop.example"}</td>
                        <td>{"42"}</td>
                        <td><span className="stt ship">{s.shipped}</span></td>
                        <td>{"60.000"}</td>
                      </tr>
                      <tr>
                        <td className="ter">{"4"}</td>
                        <td className="id">{"1043"}</td>
                        <td>{"lan@demo-shop.example"}</td>
                        <td>{"42"}</td>
                        <td><span className="stt canc">{s.cancelled}</span></td>
                        <td>{"120.000"}</td>
                      </tr>
                      <tr>
                        <td className="ter">{"5"}</td>
                        <td className="id">{"1042"}</td>
                        <td>{"minh@demo-shop.example"}</td>
                        <td>{"40"}</td>
                        <td><span className="stt pend">{s.pending2}</span></td>
                        <td>{"150.000"}</td>
                      </tr>
                    </tbody>
                  </table>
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
