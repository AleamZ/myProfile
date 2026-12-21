// A product render in its frame, with its animation (server component; the
// animation is the RenderPlayer client island).
import type { SiteLocale } from '../routes';
import AiRecordRender from './AiRecordRender';

import ApiRender from './ApiRender';
import DbRender from './DbRender';
import ExitRender from './ExitRender';
import FlowRender from './FlowRender';
import HubRender from './HubRender';
import MobileRender from './MobileRender';
import RenderPlayer from './RenderPlayer';

import ReportRender from './ReportRender';
import { renderStrings, timelineStrings } from './strings';
import { homeStrings } from './strings-home';
import SecRender from './SecRender';
import { secStrings } from './strings-sec';
import EnvRender from './EnvRender';
import { envStrings } from './strings-env';
import { buildStrings } from './strings-build';
import type { RenderStrings } from './strings';
import type { RenderName } from './timelines';

/** Every render, by component; the home-story renders take their own strings (see the switch below). */
type Renderer = (p: { s: never }) => React.JSX.Element;
const RENDERS: Record<Extract<RenderName,'api'|'db'|'mobile'|'flow'|'build'|'hub'|'hubsec'|'env'|'security'|'exit'|'report'|'record'>,Renderer> = {
  flow: FlowRender,
  api: ApiRender,
  db: DbRender,
  mobile: MobileRender,

  report: ReportRender,
  record: AiRecordRender,
  exit: ExitRender,
  hub: HubRender,
  hubsec: HubRender,
  security: SecRender,
  env: EnvRender,
  build: FlowRender,
};

export default function Stage({ name, locale, plain }: { name: keyof typeof RENDERS; locale: SiteLocale; plain?: boolean }) {
  const R = RENDERS[name] as unknown as (p: { s: RenderStrings }) => React.JSX.Element;
  // The home hero tells the product's own story on the hub frame (strings-home.ts).
  const content = name === 'hubsec' ? <HubRender s={homeStrings(locale)} home />
    : name === 'security' ? <SecRender s={secStrings(locale)} />
    : name === 'env' ? <EnvRender s={envStrings(locale)} />
    : name === 'build' ? <FlowRender s={renderStrings(locale)} b={buildStrings(locale)} />
    : <R s={renderStrings(locale)} />;
  return (
    <RenderPlayer name={name} t={timelineStrings(locale)} plain={plain}>
      {content}
    </RenderPlayer>
  );
}
