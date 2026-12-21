// Home-page story for the hub render ("hubsec"): the same proven frame and animation as the
// automation hub, told as the product's main picture: your AI (through MCP), a person in the
// app, or a CI/CD pipeline sends a request IN; SMEW looks up the Testware it already has, reuses
// the flow, adds a security check; run 1 fails on the security step and files a finding WITH
// evidence; run 2 passes; results go OUT to the test log, CI/CD, Email / Slack and the dashboard.
// Only the labels differ from the hub; the markup and timeline are shared. vi and en are written;
// ja / ko / zh fall back to en for these labels until they get a native pass.
import type { SiteLocale } from '../routes';
import { renderStrings } from './strings';
import type { RenderStrings } from './strings';

type HomeKeys = Partial<RenderStrings>;

const vi: HomeKeys = {
  hubLabel: 'AI của bạn, người dùng hoặc pipeline CI/CD gửi yêu cầu vào SMEW; SMEW tìm trong Testware, dùng lại flow, thêm bước security testing; lượt 1 fail ở bước security và tạo finding kèm evidence; lượt 2 pass; kết quả đi ra test log, CI/CD, Email / Slack và dashboard.',
  hbHub: 'SMEW', hbHubSub: 'Nền tảng kiểm thử và bảo mật', hbStudio: 'Môi trường có kiểm soát',
  hbIn: 'Đi vào', hbOut: 'Đi ra',
  hbE1: 'AI của bạn', hbE1s: 'Qua MCP',
  hbE2: 'Người dùng', hbE2s: 'Thao tác trong app',
  hbE3: 'Pipeline CI/CD', hbE3s: 'Trigger sau mỗi build',
  hbUses: 'Testware đã có',
  hbR1: 'Test case & test condition', hbR2: 'Data source & environment', hbR3: 'API & database', hbR4: 'Web, mobile & API cần test',
  hbB1: 'Nhận yêu cầu', hbB2: 'Tìm trong Testware', hbB3: 'Dùng lại', hbB4: 'Chạy & assess',
  hbFrom: 'Yêu cầu từ', hbSrc1: 'AI của bạn', hbSrc2: 'Người dùng', hbSrc3: 'Pipeline CI/CD',
  hbAsk: 'Kiểm thử thanh toán và security testing trên staging',
  hbLook: 'AI tìm trong Testware', hbFound: 'Đã có',
  hbK1: 'Studio', hbF1: 'Thanh toán', hbK2: 'Sub-flow', hbF2: 'Đăng nhập', hbK3: 'Test case', hbF3: 'TC-08 Áp mã giảm giá', hbK4: 'Data', hbF4: 'Thẻ test, Staging',
  hbWf: 'Thanh toán end-to-end', hbWfSub: 'Flow có sẵn, được dùng lại', hbNoDup: 'Không tạo trùng',
  hbRun1: 'Lượt 1: failed', hbRun2: 'Lượt 2: passed',
  hbS1: 'Testware', hbS1e: 'Lấy test case TC-08 và data',
  hbS2: 'Automation: web', hbS2e: 'Đăng nhập, thêm sản phẩm, thanh toán',
  hbS3: 'Automation: API & database', hbS3e: 'Đơn lưu đúng số tiền',
  hbS4: 'Security testing', hbS4e: 'Thử xem đơn của tài khoản khác',
  hbS5: 'Reporting', hbS5e: 'Tổng hợp kết quả và evidence',
  hbNew: 'Mới thêm', hbEdited: 'Đã sửa',
  hbO1: 'Lượt chạy & report', hbO1a: 'Lượt 1: failed, có finding', hbO1b: 'Lượt 2: passed',
  hbO2: 'Finding kèm evidence', hbO2s: 'Vượt quyền xem đơn của tài khoản khác', hbShot: 'Ảnh chụp', hbLog: 'Request log',
  hbO3: 'Pipeline CI/CD', hbCi: 'passed',
  hbO4: 'Thông báo Email / Slack', hbO4s: 'Sau mỗi lượt chạy',
  hbO5: 'Dashboard: QA · Security · Management',
};

const en: HomeKeys = {
  hubLabel: 'Your AI, a person, or a CI/CD pipeline sends a request into SMEW; SMEW looks up its Testware, reuses the flow, adds a security check; run 1 fails on the security step and files a finding with evidence; run 2 passes; results go out to the test log, CI/CD, Email / Slack and the dashboard.',
  hbHub: 'SMEW', hbHubSub: 'Testing & Security Assessment platform', hbStudio: 'Controlled environment',
  hbIn: 'In', hbOut: 'Out',
  hbE1: 'Your AI', hbE1s: 'Through MCP',
  hbE2: 'A person', hbE2s: 'Working in the app',
  hbE3: 'CI/CD pipeline', hbE3s: 'Triggered after each build',
  hbUses: 'Testware already here',
  hbR1: 'Test cases & test conditions', hbR2: 'Data sources & environments', hbR3: 'API & database', hbR4: 'Web, mobile & API under test',
  hbB1: 'Receive request', hbB2: 'Look up Testware', hbB3: 'Reuse', hbB4: 'Run & assess',
  hbFrom: 'Request from', hbSrc1: 'Your AI', hbSrc2: 'A person', hbSrc3: 'CI/CD pipeline',
  hbAsk: 'Test checkout and run security testing on staging',
  hbLook: 'AI looks up the Testware', hbFound: 'Found',
  hbK1: 'Studio', hbF1: 'Checkout', hbK2: 'Sub-flow', hbF2: 'Sign in', hbK3: 'Test case', hbF3: 'TC-08 Apply coupon', hbK4: 'Data', hbF4: 'Test cards, Staging',
  hbWf: 'Checkout end-to-end', hbWfSub: 'Existing flow, reused', hbNoDup: 'No duplicate',
  hbRun1: 'Run 1: failed', hbRun2: 'Run 2: passed',
  hbS1: 'Testware', hbS1e: 'Load test case TC-08 and data',
  hbS2: 'Automation: web', hbS2e: 'Sign in, add to cart, pay',
  hbS3: 'Automation: API & database', hbS3e: 'Order saved with the right amount',
  hbS4: 'Security testing', hbS4e: 'Try to read another account’s order',
  hbS5: 'Reporting', hbS5e: 'Collect results and evidence',
  hbNew: 'Added', hbEdited: 'Edited',
  hbO1: 'Runs & reports', hbO1a: 'Run 1: failed, finding filed', hbO1b: 'Run 2: passed',
  hbO2: 'Finding with evidence', hbO2s: 'Another account’s order was readable', hbShot: 'Screenshot', hbLog: 'Request log',
  hbO3: 'CI/CD pipeline', hbCi: 'passed',
  hbO4: 'Email / Slack notification', hbO4s: 'After every run',
  hbO5: 'Dashboard: QA · Security · Management',
};

const HOME: Partial<Record<SiteLocale, HomeKeys>> = { vi, en };

/** Render strings for the home hero: the hub's strings with the home story on top. */
export const homeStrings = (locale: SiteLocale): RenderStrings => ({ ...renderStrings(locale), ...(HOME[locale] ?? en) });
