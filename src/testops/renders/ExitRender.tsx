// Test management: the desktop app's Test Objectives screen (client modules/studio/ui
// testware ObjectivesPage.tsx and ObjectiveForm.tsx; manual part 8, "Mục tiêu và exit
// criteria"). First the objectives list measured against a scope ("Measure against":
// the whole workspace or one test run) with each objective's standing, then the
// objective form: exit criteria as metric, operator and threshold, each checked against
// the most recent execution (met / not met / not measurable yet) and the summary.
// The animation (timelines.ts "exit") switches the scope to the round's test run, opens
// the release objective and evaluates its criteria one by one.
// Written by hand in the render kit (light theme). Text: ./strings.ts; motion: ./timelines.ts.
import type { CSSProperties } from 'react';
import AppFrame from './AppFrame';
import { Ri } from './kit';
import type { RenderStrings } from './strings';

const CRITERIA = [
  { m: 'exM1', op: 'exGte', v: '95', p: 'exP1', ok: true },
  { m: 'exM2', op: 'exEq', v: '0', p: 'exP2', ok: false },
  { m: 'exM3', op: 'exEq', v: '100', p: 'exP3', ok: true },
] as const;

export default function ExitRender({ s }: { s: RenderStrings }) {
  return (
    <div className="rv" style={{ "--rw": "1200", "--rh": "740" } as CSSProperties} role="img" aria-label={s.exitLabel}>
      <div className="r" data-render="exit" aria-hidden="true">
        <AppFrame s={s} rail="clipboard">
          <div className="tw-tabs">
            <span><Ri n="clipboard" c="s12" />{s.testCases}</span>
            <span><Ri n="target" c="s12" />{s.testConditions}</span>
            <span><Ri n="play" c="s12" />{s.testRuns}</span>
            <span className="on"><Ri n="flag" c="s12" />{s.testObjectives}</span>
          </div>
          <div className="ex-views">
            <div className="ex-list">
              <div className="ex-tool">
                <Ri n="flag" c="s16" />
                <b>{s.testObjectives}</b>
                <span className="ter">{s.exStd}</span>
                <span className="ex-search"><Ri n="search" c="s12" />{s.exSearch}</span>
                <span className="s-sp" />
                <span className="ghost"><Ri n="sync" /></span>
                <span className="tw-btn"><Ri n="plus" c="s12" />{s.exNew}</span>
              </div>
              <div className="ex-scope">
                <span className="mut">{s.exScopeLabel}</span>
                <span className="ex-sel" data-scope=""><span className="off">{s.exScopeWs}</span><span className="on">{s.exScopeRun}</span><Ri n="chev" c="s12" /></span>
              </div>
              <div className="tw-tbl ex-tbl">
                <table>
                  <thead>
                    <tr><th>{s.exColName}</th><th>{s.exColGoal}</th><th>{s.exColCriteria}</th><th>{s.exColStanding}</th></tr>
                  </thead>
                  <tbody>
                    <tr data-row="release">
                      <td><b>{s.exO1}</b></td>
                      <td className="mut">{s.exO1g}</td>
                      <td>{s.exCount3}</td>
                      <td><span className="ex-stand rd"><span className="off">{s.exStand13}</span><span className="on">{s.exStand23}</span></span></td>
                    </tr>
                    <tr>
                      <td><b>{s.exO2}</b></td>
                      <td className="mut">{s.exO2g}</td>
                      <td>{s.exCount2}</td>
                      <td><span className="ex-stand gr">{s.exStand22}</span></td>
                    </tr>
                    <tr>
                      <td><b>{s.exO3}</b></td>
                      <td className="mut">{s.exO3g}</td>
                      <td><em className="ter">{s.exNoCrit}</em></td>
                      <td />
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="ex-foot ter">{s.exShown}</div>
            </div>
            <div className="ex-form">
              <div className="ex-fh"><b>{s.exEditTitle}</b><span className="s-sp" /><span className="ex-del"><Ri n="trash" c="s12" />{s.exDelete}</span></div>
              <div className="ex-fields">
                <label className="mk-f"><span>{s.exName}</span><i>{s.exO1}</i></label>
                <label className="mk-f"><span>{s.exGoal}</span><i>{s.exO1g}</i></label>
                <label className="mk-f"><span>{s.exScope}</span><i>{s.exScopeV}</i></label>
              </div>
              <div className="ex-ch"><b>{s.exCriteria}</b><span className="s-sp" /><span className="ghost"><Ri n="plus" c="s12" />{s.exAdd}</span></div>
              <div className="ex-crit">
                {CRITERIA.map((c, i) => (
                  <div key={c.m} className="ex-cr" data-cr={i}>
                    <div className="ex-crow">
                      <span className="ex-in grow">{s[c.m]}<Ri n="chev" c="s12" /></span>
                      <span className="ex-in">{s[c.op]}<Ri n="chev" c="s12" /></span>
                      <span className="ex-in num mono">{c.v}</span>
                      <Ri n="trash" c="s12" />
                    </div>
                    <div className={c.ok ? 'ex-pv gr' : 'ex-pv rd'}><span className="off ter">{s.exPending}</span><span className="on">{s[c.p]}</span></div>
                  </div>
                ))}
              </div>
              <div className="ex-sumbox">
                <span className="mut">{s.exPreviewTitle}</span>
                <b className="ex-sum"><span className="off">{s.exSum03}</span><span className="on">{s.exStand23}</span></b>
              </div>
              <div className="mk-foot">
                <span className="mk-btn2">{s.exCancel}</span>
                <span className="tw-btn">{s.exSave}</span>
              </div>
            </div>
          </div>
        </AppFrame>
        <div className="cur-ptr"><svg><use href="#i-pointer" /></svg></div>
      </div>
    </div>
  );
}
