// The SMEW desktop window shared by the renders written on 2026-10-24 (mock server,
// schedules, CI/CD, test objectives): title bar (workspace, sync, environment, user,
// window buttons) and the left icon rail with the current screen highlighted, as in
// the real app (client core/desktop-shell). The page content goes in `.a-main`.
import type { ReactNode } from 'react';
import type { IconName } from './sprite.ts';
import Avatar from './Avatar';
import { Ri } from './kit';
import type { RenderStrings } from './strings';

/** Icons of the app's left rail, top to bottom (Studio, Testware, Reports, then the tools). */
const RAIL_TOP: IconName[] = ['rocket', 'clipboard', 'chart'];
const RAIL_TOOLS: IconName[] = ['boxes', 'code', 'calendar', 'server', 'phone', 'bug'];

export default function AppFrame({ s, rail, children }: { s: RenderStrings; rail: IconName; children: ReactNode }) {
  const item = (n: IconName) => <b key={n} className={n === rail ? 'on' : undefined}><Ri n={n} c="s16" /></b>;
  return (
    <>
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
          {RAIL_TOP.map(item)}
          <hr />
          {RAIL_TOOLS.map(item)}
          <span style={{ flex: "1" }} />
          <b><Ri n="book" c="s16" /></b>
          <b><Ri n="settings" c="s16" /></b>
          <span style={{ height: "8px" }} />
        </nav>
        <div className="a-main">{children}</div>
      </div>
    </>
  );
}
