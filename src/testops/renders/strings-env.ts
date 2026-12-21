// Text of the home "What SMEW is" render (EnvRender.tsx): a controlled environment with three gates:
// Scope, Permission, Evidence. Your AI sends a request through MCP; the scope gate admits the staging
// assets and blocks production; the permission gate grants read-only database access; the flow runs
// inside the isolated zone; the evidence gate seals screenshot, log and hash onto the result, which
// goes back to the AI. Demo data only; industry terms stay in English. vi/en written; others fall back.
import type { SiteLocale } from '../routes';

export interface EnvStrings {
  label: string; title: string; env: string; stop: string;
  aiT: string; via: string; ask: string;
  gates: { name: string; sub: string }[];
  assets: { name: string; sub: string }[]; blocked: string;
  perm: string;
  runT: string; rows: { name: string; detail: string }[];
  resT: string; resOk: string; caps: string[]; back: string;
}

const vi: EnvStrings = {
  label: 'Minh hoạ môi trường có kiểm soát: AI của bạn gửi yêu cầu qua MCP. Cổng Scope cho phép asset staging và chặn production. Cổng Quyền cấp database chỉ đọc. Flow chạy trong vùng cô lập. Cổng Evidence gắn ảnh chụp, log và hash vào kết quả rồi trả về AI.',
  title: 'Môi trường có kiểm soát', env: 'Staging', stop: 'Stop',
  aiT: 'AI của bạn', via: 'qua MCP',
  ask: 'Kiểm thử thanh toán với 3 role trên staging và báo lại kết quả',
  gates: [
    { name: 'Scope', sub: 'asset được cấp phép' },
    { name: 'Quyền', sub: 'theo role và môi trường' },
    { name: 'Evidence', sub: 'gắn vào mọi kết quả' },
  ],
  assets: [
    { name: 'app.staging.shop.vn', sub: 'Web · cho phép' },
    { name: 'api.staging.shop.vn', sub: 'API · cho phép' },
    { name: 'shop.vn', sub: 'Production · ngoài scope' },
  ],
  blocked: 'Chặn · ngoài scope',
  perm: 'Database: chỉ đọc · Active check: cần approval',
  runT: 'Chạy trong vùng cô lập',
  rows: [
    { name: 'Đăng nhập 3 role', detail: 'Khách · Thành viên · Admin' },
    { name: 'Thanh toán có mã giảm giá', detail: 'Web + API' },
    { name: 'Đối chiếu đơn trong database', detail: 'Đọc, không ghi' },
  ],
  resT: 'Kết quả trả về AI', resOk: 'Passed 3/3 · có evidence',
  caps: ['Ảnh chụp từng bước', 'Request & response log', 'Hash tệp evidence'],
  back: 'Đã trả về AI để tiếp tục',
};

const en: EnvStrings = {
  label: 'Illustration of a controlled environment: your AI sends a request through MCP. The scope gate admits the staging assets and blocks production. The permission gate grants read-only database access. The flow runs in the isolated zone. The evidence gate seals screenshot, log and hash onto the result, which returns to the AI.',
  title: 'Controlled environment', env: 'Staging', stop: 'Stop',
  aiT: 'Your AI', via: 'through MCP',
  ask: 'Test checkout under 3 roles on staging and report back',
  gates: [
    { name: 'Scope', sub: 'authorized assets' },
    { name: 'Permission', sub: 'by role and environment' },
    { name: 'Evidence', sub: 'attached to every result' },
  ],
  assets: [
    { name: 'app.staging.shop.vn', sub: 'Web · allowed' },
    { name: 'api.staging.shop.vn', sub: 'API · allowed' },
    { name: 'shop.vn', sub: 'Production · out of scope' },
  ],
  blocked: 'Blocked · out of scope',
  perm: 'Database: read-only · Active checks: approval required',
  runT: 'Runs in the isolated zone',
  rows: [
    { name: 'Sign in as 3 roles', detail: 'Guest · Member · Admin' },
    { name: 'Checkout with a coupon', detail: 'Web + API' },
    { name: 'Verify the order in the database', detail: 'Read, never write' },
  ],
  resT: 'Result back to the AI', resOk: 'Passed 3/3 · with evidence',
  caps: ['Screenshot of every step', 'Request & response log', 'Evidence file hash'],
  back: 'Returned to the AI to continue',
};

const ALL: Partial<Record<SiteLocale, EnvStrings>> = { vi, en };
export const envStrings = (locale: SiteLocale): EnvStrings => ALL[locale] ?? en;
