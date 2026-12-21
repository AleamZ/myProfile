// Text of the home Security Assessment render (SecRender.tsx). Demo data only. Industry terms stay
// in English inside the Vietnamese copy (scope, finding, evidence, retest, rate limit, injection…);
// no ISTQB / 29119 wording. vi and en are written; ja / ko / zh fall back to en until a native pass.
import type { SiteLocale } from '../routes';

export interface SecStrings {
  label: string;
  title: string; env: string; stop: string;
  scopeT: string; roe: string;
  assets: { name: string; sub: string }[];
  round1: string; round2: string; sumFail: string; sumOk: string; note: string;
  checks: { name: string; detail: string }[];
  findT: string; sev: string; findTitle: string; evidence: string[]; fix: string; done: string;
}

const vi: SecStrings = {
  label: 'Minh hoạ một lượt security assessment: scope được cấp phép trên staging, năm hạng mục kiểm tra, hạng mục authorization fail và tạo finding kèm evidence. Retest sau khi sửa thì pass.',
  title: 'Security Assessment', env: 'Staging', stop: 'Stop',
  scopeT: 'Scope được cấp phép',
  roe: 'Passive và low-impact chạy tự động. Active cần approval. Production nằm ngoài scope.',
  assets: [
    { name: 'app.staging.shop.vn', sub: 'Web · được cấp phép' },
    { name: 'api.staging.shop.vn', sub: 'API · 12 endpoint' },
    { name: 'db-staging', sub: 'PostgreSQL · chỉ đọc' },
    { name: 'shop.vn', sub: 'Production · ngoài scope' },
  ],
  round1: 'Lượt 1 · Web + API', round2: 'Retest · sau khi sửa',
  sumFail: '1 finding · Critical', sumOk: '0 finding mở',
  note: 'Mọi hành động đi qua cổng kiểm soát và được ghi log. Nút Stop dừng ngay lập tức.',
  checks: [
    { name: 'Authorization', detail: 'Đọc đơn hàng của tài khoản khác (IDOR)' },
    { name: 'Rate limit', detail: 'Thử đăng nhập lặp 50 lần / phút' },
    { name: 'Security header', detail: 'CSP, HSTS, X-Frame-Options' },
    { name: 'Injection', detail: 'Ô tìm kiếm và tham số truy vấn' },
    { name: 'TLS', detail: 'Phiên bản và cipher suite' },
  ],
  findT: 'Finding',
  sev: 'Critical', findTitle: 'Vượt quyền xem đơn của tài khoản khác',
  evidence: ['GET /orders/1042 trả 200 · session của user B', 'Ảnh chụp trang đơn hàng #1042', 'Reproduce: 3 bước, có request log'],
  fix: 'Remediation: kiểm tra ownership trước khi trả đơn hàng.',
  done: 'Retest passed · đã khắc phục',
};

const en: SecStrings = {
  label: 'Illustration of one security assessment run: an authorized scope on staging, five checks, the authorization check fails and files a finding with evidence. The retest after the fix passes.',
  title: 'Security Assessment', env: 'Staging', stop: 'Stop',
  scopeT: 'Authorized scope',
  roe: 'Passive and low-impact checks run on their own. Active ones need approval. Production is out of scope.',
  assets: [
    { name: 'app.staging.shop.vn', sub: 'Web · authorized' },
    { name: 'api.staging.shop.vn', sub: 'API · 12 endpoints' },
    { name: 'db-staging', sub: 'PostgreSQL · read-only' },
    { name: 'shop.vn', sub: 'Production · out of scope' },
  ],
  round1: 'Run 1 · Web + API', round2: 'Retest · after the fix',
  sumFail: '1 finding · Critical', sumOk: '0 open findings',
  note: 'Every action goes through the control gate and is logged. Stop halts it immediately.',
  checks: [
    { name: 'Authorization', detail: 'Read another account’s order (IDOR)' },
    { name: 'Rate limit', detail: '50 sign-in attempts a minute' },
    { name: 'Security headers', detail: 'CSP, HSTS, X-Frame-Options' },
    { name: 'Injection', detail: 'Search box and query parameters' },
    { name: 'TLS', detail: 'Protocol version and cipher suites' },
  ],
  findT: 'Finding',
  sev: 'Critical', findTitle: 'Another account’s order was readable',
  evidence: ['GET /orders/1042 returned 200 · user B’s session', 'Screenshot of order #1042', 'Reproduce: 3 steps, request log attached'],
  fix: 'Remediation: check ownership before returning an order.',
  done: 'Retest passed · remediated',
};

const ALL: Partial<Record<SiteLocale, SecStrings>> = { vi, en };
export const secStrings = (locale: SiteLocale): SecStrings => ALL[locale] ?? en;
