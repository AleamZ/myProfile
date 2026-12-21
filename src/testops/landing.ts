import type { IconName } from './renders/sprite.ts';
import type { LinkTo, SiteLocale } from './routes.ts';

export interface LpCard { icon: IconName; title: string; body: string }
export interface LpText { title: string; body: string }
/** Colour of a status chip in the small product snippets. */
export type LpTone = 'ok' | 'warn' | 'brand' | 'plain';
export interface LpCopy {
  hero: { eyebrow: string; title: string; lead: string; ctaHow: string; assure: string[]; os: string };
  facts: { aria: string; items: LpText[] };
  problem: { eyebrow: string; title: string; lead: string; cards: (LpCard & { tag: string })[] };
  platform: {
    eyebrow: string; title: string; lead: string;
    arch: { aria: string; sources: LpText[]; coreTag: string; mods: { name: string; tag: string }[]; guard: string; scope: string; targets: string[]; blocked: LpText };
    pillars: { key: 'studio' | 'testware' | 'reports'; icon: IconName; name: string; title: string; body: string; ways: string[]; rows: { label: string; state: string; tone: LpTone }[] }[];
  };
  how: {
    eyebrow: string; title: string; lead: string; steps: LpText[];
    out: {
      eyebrow: string; title: string; body: string; chip: LpText;
      report: { aria: string; title: string; env: string; verdict: string; verdictBody: string; pass: string; fail: string;
        gates: { name: string; sub: string; num: string; ok: boolean }[]; defect: string; evidence: string };
    };
  };
  control: { eyebrow: string; title: string; lead: string; items: LpCard[] };
  security: { eyebrow: string; title: string; lead: string; points: LpCard[]; note: string };
  deploy: {
    eyebrow: string; title: string; lead: string;
    modes: (LpCard & { key: 'saas' | 'onprem' | 'airgap' })[];
    items: LpCard[];
    table: { caption: string; head: string[]; rows: { label: string; cells: string[] }[] };
  };
  roles: { eyebrow: string; title: string; aria: string; more: string; items: { key: string; role: string; title: string; body: string; points: LpText[]; to: LinkTo }[] };
  industries: { eyebrow: string; title: string; items: LpCard[] };
  integrations: { eyebrow: string; title: string; body: string; chips: string[]; chat: { aria: string; lines: { who: string; text: string }[] } };
  final: { title: string; body: string; ctaPrimary: string };
}

const OS = 'Windows · macOS · Linux · iOS';

const vi: LpCopy = {
  hero: {
    eyebrow: 'Kiểm thử và bảo mật phần mềm cho doanh nghiệp',
    title: 'Kiểm thử Web, Mobile App, Database, API, Pentest ngay trong một phần mềm',
    lead: 'AI có thể tự tạo kịch bản kiểm thử. SMEW chạy kiểm thử trên hệ thống thật, lưu bằng chứng từng bước và cho bạn một báo cáo rõ ràng trước mỗi lần phát hành.',
    ctaHow: 'Xem cách hoạt động',
    assure: ['Cloud, on-premise hoặc mạng tách biệt', 'SSO và LDAP/AD', 'Nhật ký kiểm toán cho mọi lượt chạy'],
    os: OS,
  },
  facts: {
    aria: 'SMEW trong bốn ý',
    items: [
      { title: 'Web, mobile, API, database', body: 'Một workflow chạy qua nhiều tầng' },
      { title: '3 cách tạo workflow', body: 'AI tự tạo, Manual Record, tạo thủ công' },
      { title: 'On-premise và air-gapped', body: 'Dữ liệu không rời hạ tầng của bạn' },
      { title: 'Kết nối AI qua MCP', body: 'Dùng AI của chính tổ chức bạn' },
    ],
  },
  problem: {
    eyebrow: 'Vấn đề',
    title: 'AI viết code nhanh hơn tốc độ kiểm thử của đội bạn',
    lead: 'Mỗi bản phát hành mang theo nhiều thay đổi hơn, trong khi đội QA và đội bảo mật vẫn kiểm bằng quy trình cũ.',
    cards: [
      { icon: 'bug', tag: 'Độ phủ', title: 'Bộ test không theo kịp thay đổi', body: 'Code đổi mỗi ngày. Kiểm thử thủ công và bộ test cũ không phủ hết các luồng mới.' },
      { icon: 'shield', tag: 'Rủi ro', title: 'Lỗi phân quyền và nghiệp vụ lọt qua review', body: 'Đây là nhóm lỗi khó thấy nhất khi chỉ đọc code hoặc quét từng endpoint riêng lẻ.' },
      { icon: 'clipboard', tag: 'Trách nhiệm', title: 'Thiếu bằng chứng khi quyết định phát hành', body: 'Kết quả nằm rải rác ở nhiều nơi, nên quyết định phát hành dựa vào cảm giác của từng người.' },
    ],
  },
  platform: {
    eyebrow: 'Nền tảng',
    title: 'Ba phân hệ, một nguồn sự thật cho chất lượng phát hành',
    lead: 'Workflow, test case và báo cáo nằm chung một chỗ, nên mỗi kết quả đều truy được về test case và bằng chứng của nó.',
    arch: {
      aria: 'Sơ đồ: AI của bạn, đội QA và pipeline CI/CD gửi yêu cầu vào SMEW. SMEW chỉ chạy trên web, mobile, API và database trong phạm vi được phê duyệt. Production bị chặn.',
      sources: [
        { title: 'AI của bạn', body: 'gọi qua MCP' },
        { title: 'Đội QA', body: 'thao tác trong app' },
        { title: 'Pipeline CI/CD', body: 'sau mỗi build' },
      ],
      coreTag: 'Môi trường có kiểm soát',
      mods: [{ name: 'Studio', tag: 'workflow' }, { name: 'Testware', tag: 'test case' }, { name: 'Reports', tag: 'báo cáo' }],
      guard: 'phạm vi · phê duyệt · stop · audit log',
      scope: 'Phạm vi được phê duyệt',
      targets: ['Web', 'Mobile', 'API', 'Database'],
      blocked: { title: 'Production', body: 'ngoài phạm vi, bị chặn' },
    },
    pillars: [
      { key: 'studio', icon: 'workflow', name: 'Studio', title: 'Tạo và chạy workflow kiểm thử',
        body: 'Giao cho AI tự tạo workflow, ghi lại thao tác bằng Manual Record, hoặc tạo thủ công trên canvas. Một workflow chạy được cho web, mobile, API và database.',
        ways: ['AI tự tạo', 'Manual Record', 'Thủ công'],
        rows: [{ label: 'Đăng nhập (sub-flow)', state: 'Đạt', tone: 'ok' }, { label: 'Áp mã giảm giá', state: 'Đạt', tone: 'ok' }, { label: 'Đối chiếu đơn trong database', state: 'Đạt', tone: 'ok' }] },
      { key: 'testware', icon: 'library', name: 'Testware', title: 'Kho test case, dữ liệu và môi trường',
        body: 'Chuyển test case có sẵn thành workflow. Test case, test condition, data source và môi trường nằm chung một chỗ để cả đội dùng lại.',
        ways: [],
        rows: [{ label: 'TC-08 Áp mã giảm giá', state: 'Đã có workflow', tone: 'ok' }, { label: 'TC-12 Hoàn tiền một phần', state: 'Chưa tự động', tone: 'warn' }, { label: 'Data: thẻ test, staging', state: 'Dùng chung', tone: 'plain' }] },
      { key: 'reports', icon: 'chart', name: 'Reports', title: 'Báo cáo cho người ra quyết định',
        body: 'Kết quả tự vào test log, defect được điền sẵn từ case thất bại, báo cáo theo mẫu ISTQB và tuỳ chỉnh cho từng người đọc.',
        ways: [],
        rows: [{ label: 'Báo cáo tổng kết kiểm thử (ISTQB)', state: 'Mẫu', tone: 'brand' }, { label: 'Báo cáo phát hành cho ban lãnh đạo', state: 'Tuỳ chỉnh', tone: 'plain' }, { label: 'Defect từ case thất bại', state: 'Điền sẵn', tone: 'ok' }] },
    ],
  },
  how: {
    eyebrow: 'Cách hoạt động',
    title: 'Từ test run đến báo cáo phát hành',
    lead: 'Năm bước, mỗi bước để lại dấu vết để người duyệt kiểm lại.',
    steps: [
      { title: 'Chạy test run', body: 'Chạy theo lịch, sau mỗi build trong CI/CD, hoặc khi AI của bạn gọi qua MCP.' },
      { title: 'Gắn test case', body: 'Mỗi bước workflow gắn với test case trong Testware.' },
      { title: 'Đánh dấu trạng thái', body: 'Kết quả đạt, chưa đạt tự cập nhật vào test log, kèm ảnh chụp và log.' },
      { title: 'Tạo defect', body: 'Defect điền sẵn bước lỗi, bằng chứng và cách tái hiện từ case thất bại.' },
      { title: 'Báo cáo phát hành', body: 'Báo cáo tuỳ chỉnh để QA lead và ban lãnh đạo ra quyết định.' },
    ],
    out: {
      eyebrow: 'Kết quả của bước 5',
      title: 'Một báo cáo đủ để quyết định phát hành',
      body: 'Điều kiện nào đạt, điều kiện nào chưa, finding nào chặn phát hành và bằng chứng nằm ở đâu. QA lead, đội bảo mật và ban lãnh đạo cùng nhìn một bản.',
      chip: { title: 'AI đã tạo workflow từ TC-08', body: '9 bước · đang chờ QA lead review' },
      report: {
        aria: 'Ví dụ báo cáo phát hành: chưa đủ điều kiện phát hành vì một finding nghiêm trọng',
        title: 'Báo cáo phát hành · Cổng thanh toán 3.1.0',
        env: 'Staging',
        verdict: 'Chưa đủ điều kiện phát hành',
        verdictBody: '4/5 điều kiện đạt. Còn 1 finding nghiêm trọng ở bước bảo mật.',
        pass: 'Đạt', fail: 'Chưa đạt',
        gates: [
          { name: 'Functional web', sub: 'Đăng nhập, giỏ hàng, thanh toán', num: '128/128', ok: true },
          { name: 'API và database', sub: 'Đơn lưu đúng số tiền', num: '46/46', ok: true },
          { name: 'Mobile', sub: 'Android, iOS', num: '32/32', ok: true },
          { name: 'Hiệu năng', sub: 'p95 dưới ngưỡng 800 ms', num: '412 ms', ok: true },
          { name: 'Security assessment', sub: 'Vượt quyền xem đơn (IDOR)', num: '1 critical', ok: false },
        ],
        defect: 'Defect DEF-118 tạo từ TC-08',
        evidence: 'Xem bằng chứng',
      },
    },
  },
  control: {
    eyebrow: 'Kiểm soát AI',
    title: 'AI làm việc trong giới hạn do hệ thống thực thi',
    lead: 'Phạm vi, quyền và điểm dừng được kiểm lại ngay lúc từng hành động chạy, không phụ thuộc việc AI tự tuân thủ.',
    items: [
      { icon: 'check-circle', title: 'Phạm vi được phê duyệt', body: 'Chỉ asset đã khai báo mới được kiểm thử. Asset ngoài phạm vi, kể cả production, bị chặn và ghi log.' },
      { icon: 'user-check', title: 'Phê duyệt cho kiểm tra chủ động', body: 'Kiểm tra thụ động chạy tự động. Kiểm tra chủ động cần người có quyền phê duyệt.' },
      { icon: 'stop', title: 'Nút Stop dừng ngay', body: 'Mọi lượt chạy dừng được tức thì, kể cả khi AI đang thực thi.' },
      { icon: 'scroll', title: 'Nhật ký kiểm toán', body: 'Mọi hành động đi qua cổng kiểm soát và được ghi log.' },
      { icon: 'plug', title: 'Dùng AI của tổ chức', body: 'Kết nối AI của bạn qua MCP hoặc API key. SMEW không bán AI và không khoá bạn vào một nhà cung cấp.' },
    ],
  },
  security: {
    eyebrow: 'Security assessment',
    title: 'Đánh giá bảo mật trong phạm vi được phê duyệt',
    lead: 'SMEW đánh giá web, API, database, network và hạ tầng mà tổ chức được phép kiểm thử. Asset phải được khai báo trước, công cụ chạy trong môi trường cô lập, và SMEW không thay đổi cấu hình hạ tầng.',
    points: [
      { icon: 'shield', title: 'Scope được phê duyệt', body: 'Asset ngoài scope, kể cả production, bị chặn và ghi log. Check chủ động cần phê duyệt, nút Stop dừng ngay.' },
      { icon: 'clipboard', title: 'Finding kèm cách tái hiện', body: 'Request log, ảnh chụp, các bước tái hiện và hướng khắc phục để đội tự kiểm lại và retest.' },
      { icon: 'lock', title: 'Dữ liệu và bằng chứng', body: 'Bằng chứng được mã hoá và phân quyền. Triển khai on-premise, kể cả air-gapped, khi dữ liệu không được ra ngoài.' },
    ],
    note: 'SMEW không thay thế một đợt pentest độc lập hay chứng nhận bảo mật.',
  },
  deploy: {
    eyebrow: 'Bảo mật và triển khai',
    title: 'Triển khai đúng chính sách hạ tầng của tổ chức bạn',
    lead: 'Chọn SaaS để bắt đầu nhanh, hoặc cài trong hạ tầng của bạn khi dữ liệu không được ra ngoài.',
    modes: [
      { key: 'saas', icon: 'cloud', title: 'SaaS', body: 'Bắt đầu nhanh, SMEW vận hành hạ tầng và cập nhật.' },
      { key: 'onprem', icon: 'server', title: 'On-premise', body: 'Cài trong hạ tầng của tổ chức, dữ liệu và bằng chứng không rời hạ tầng.' },
      { key: 'airgap', icon: 'lock', title: 'Air-gapped', body: 'Chạy trong mạng tách biệt không cần Internet, với license riêng và gói cập nhật offline có chữ ký số.' },
    ],
    items: [
      { icon: 'key', title: 'SSO và LDAP/AD', body: 'SSO qua OIDC ở gói Org Business và bản on-premise; LDAP / Active Directory khi cài on-premise.' },
      { icon: 'users', title: 'Phân quyền RBAC', body: 'Phân quyền theo vai trò (RBAC) cho từng thành viên.' },
      { icon: 'scroll', title: 'Audit log', body: 'Audit log cho tổ chức, có ở gói Org Business và bản on-premise.' },
      { icon: 'lock', title: 'Bằng chứng được mã hoá', body: 'Bằng chứng được mã hoá, phân quyền và có mã băm để kiểm lại tính toàn vẹn.' },
      { icon: 'download', title: 'Gói cập nhật offline', body: 'Cập nhật bản cài trong mạng tách biệt bằng gói offline có chữ ký số.' },
      { icon: 'shield', title: 'Dữ liệu không rời hạ tầng', body: 'Khi cài on-premise, dữ liệu, bằng chứng và kết quả nằm trong hạ tầng của bạn.' },
    ],
    table: {
      caption: 'So sánh ba kiểu triển khai',
      head: ['Tiêu chí', 'SaaS', 'On-premise', 'Air-gapped'],
      rows: [
        { label: 'Nơi lưu dữ liệu', cells: ['Hạ tầng đám mây của SMEW', 'Hạ tầng của tổ chức', 'Hạ tầng của tổ chức, không kết nối Internet'] },
        { label: 'Đăng nhập', cells: ['Tài khoản SMEW, SSO qua OIDC ở gói Org Business', 'SSO qua OIDC, LDAP / Active Directory', 'LDAP / Active Directory'] },
        { label: 'License', cells: ['Theo gói trên trang Bảng giá', 'License riêng', 'License riêng'] },
        { label: 'Cập nhật', cells: ['SMEW cập nhật', 'Đội IT của bạn cài bản mới', 'Gói cập nhật offline có chữ ký số'] },
        { label: 'Phù hợp cho', cells: ['Đội sản phẩm muốn bắt đầu nhanh', 'Doanh nghiệp có chính sách dữ liệu riêng', 'Ngân hàng, khu vực công, hệ thống trọng yếu'] },
      ],
    },
  },
  roles: {
    eyebrow: 'Theo vai trò',
    title: 'Mỗi người trong quy trình phát hành nhận đúng thứ họ cần',
    aria: 'Vai trò',
    more: 'Xem chi tiết',
    items: [
      { key: 'lead', role: 'Ban lãnh đạo', title: 'Biết bản phát hành đã sẵn sàng chưa, dựa trên bằng chứng', body: 'Một báo cáo đủ để quyết định, không cần đọc từng test case.', to: 'page:enterprise',
        points: [{ title: 'Báo cáo phát hành một trang', body: 'Điều kiện nào đạt, điều kiện nào chưa, ai đã duyệt.' }, { title: 'Rủi ro bảo mật theo mức độ', body: 'Finding nghiêm trọng hiện trước, có bằng chứng kèm theo.' }, { title: 'Triển khai theo chính sách', body: 'SaaS, on-premise hoặc air-gapped theo yêu cầu dữ liệu.' }] },
      { key: 'qa', role: 'QA lead', title: 'Biết đã kiểm thử gì và còn thiếu gì', body: 'Độ phủ theo test case, kết quả tự cập nhật sau mỗi lượt chạy.', to: 'page:testMgmt',
        points: [{ title: 'Độ phủ theo test case', body: 'Thấy ngay case nào đã tự động, case nào chưa.' }, { title: 'Defect điền sẵn', body: 'Bước lỗi, ảnh chụp, log đi kèm từ case thất bại.' }, { title: 'Mẫu báo cáo ISTQB', body: 'Báo cáo tổng kết theo chuẩn, tuỳ chỉnh được.' }] },
      { key: 'dev', role: 'Development', title: 'Viết code và có workflow kiểm thử trong cùng phiên', body: 'AI lập trình gọi SMEW qua MCP để tạo và chạy workflow ngay khi code xong.', to: 'page:cicd',
        points: [{ title: 'Gọi qua MCP', body: 'Tạo workflow từ chính phiên làm việc với AI.' }, { title: 'Chạy trong CI/CD', body: 'Kiểm thử tự chạy sau mỗi build.' }, { title: 'Lỗi có bằng chứng', body: 'Bước lỗi và request log để sửa nhanh.' }] },
      { key: 'sec', role: 'Bảo mật ứng dụng', title: 'Đánh giá bảo mật trong phạm vi được phê duyệt', body: 'Cùng một luồng nghiệp vụ, chạy với nhiều vai trò để bắt lỗi phân quyền.', to: 'page:securityTesting',
        points: [{ title: 'Kiểm tra theo nhiều vai trò', body: 'Bắt lỗi vượt quyền mà quét từng endpoint dễ bỏ sót.' }, { title: 'Finding có bước tái hiện', body: 'Request log, ảnh chụp và hướng khắc phục.' }, { title: 'Retest sau khi sửa', body: 'Chạy lại đúng phạm vi cũ để xác nhận đã đóng.' }] },
      { key: 'ops', role: 'IT vận hành', title: 'Triển khai đúng chính sách hạ tầng của tổ chức', body: 'Cài trong hạ tầng của bạn, kể cả mạng tách biệt, với đăng nhập tập trung.', to: 'page:enterprise',
        points: [{ title: 'On-premise và air-gapped', body: 'License riêng, gói cập nhật offline có chữ ký số.' }, { title: 'SSO và LDAP/AD', body: 'Dùng hệ thống định danh sẵn có.' }, { title: 'Audit log', body: 'Theo dõi các lượt chạy trong tổ chức.' }] },
    ],
  },
  industries: {
    eyebrow: 'Theo ngành',
    title: 'Đáp ứng yêu cầu riêng của từng ngành',
    items: [
      { icon: 'building', title: 'Ngân hàng và tài chính', body: 'Dữ liệu không rời hạ tầng nội bộ, bằng chứng sẵn cho kiểm toán.' },
      { icon: 'shield', title: 'Bảo hiểm', body: 'Kiểm thử luồng nghiệp vụ dài với nhiều vai trò duyệt.' },
      { icon: 'network', title: 'Viễn thông', body: 'Hồi quy nhanh trên web, app và API sau mỗi bản cập nhật.' },
      { icon: 'lock', title: 'Khu vực công', body: 'Mạng tách biệt, license riêng, đăng nhập bằng LDAP/AD.' },
      { icon: 'globe', title: 'Thương mại điện tử', body: 'Thanh toán, khuyến mãi và tải cao điểm trước mỗi đợt sale.' },
    ],
  },
  integrations: {
    eyebrow: 'Tích hợp',
    title: 'Làm việc cùng công cụ đội bạn đang dùng',
    body: 'AI lập trình gọi SMEW qua MCP để tạo workflow ngay lúc viết code. Kết quả đi về pipeline và kênh thông báo của đội.',
    chips: ['Công cụ AI có MCP', 'API key của tổ chức', 'Pipeline CI/CD', 'Email', 'Slack'],
    chat: {
      aria: 'Ví dụ hội thoại qua MCP',
      lines: [
        { who: 'Bạn', text: 'Tạo workflow kiểm thử thanh toán có mã giảm giá' },
        { who: 'SMEW', text: 'Dùng lại sub-flow Đăng nhập và data Thẻ test' },
        { who: 'SMEW', text: 'Đã chạy trên staging: đạt 9/9, có bằng chứng' },
      ],
    },
  },
  final: {
    title: 'Bắt đầu với một đợt đánh giá trên staging',
    body: 'Chọn một ứng dụng, thống nhất phạm vi và tiêu chí, rồi nhận báo cáo thật trước khi mở rộng cho cả tổ chức.',
    ctaPrimary: 'Tải ứng dụng desktop',
  },
};

const en: LpCopy = {
  hero: {
    eyebrow: 'Software testing and security for enterprises',
    title: 'Test web, mobile apps, databases and APIs, and run pentests, all in one application',
    lead: 'AI can build the test scenarios for you. SMEW runs them on your real systems, keeps evidence for every step and gives you a clear report before each release.',
    ctaHow: 'See how it works',
    assure: ['Cloud, on-premise or air-gapped', 'SSO and LDAP/AD', 'Audit log for every run'],
    os: OS,
  },
  facts: {
    aria: 'SMEW in four points',
    items: [
      { title: 'Web, mobile, API, database', body: 'One workflow across every layer' },
      { title: '3 ways to build a workflow', body: 'AI builds it, Manual Record, or by hand' },
      { title: 'On-premise and air-gapped', body: 'Data stays in your infrastructure' },
      { title: 'Connect AI through MCP', body: 'Use the AI your organization already has' },
    ],
  },
  problem: {
    eyebrow: 'The problem',
    title: 'AI writes code faster than your team can test it',
    lead: 'Every release carries more change, while QA and security teams still check it the old way.',
    cards: [
      { icon: 'bug', tag: 'Coverage', title: 'Tests fall behind the changes', body: 'Code changes every day. Manual testing and old test suites miss the new flows.' },
      { icon: 'shield', tag: 'Risk', title: 'Authorization and business-logic bugs slip through review', body: 'They are the hardest bugs to see when you only read code or scan endpoints one at a time.' },
      { icon: 'clipboard', tag: 'Accountability', title: 'No evidence when you decide to release', body: 'Results sit in many places, so the release decision rests on individual judgment.' },
    ],
  },
  platform: {
    eyebrow: 'Platform',
    title: 'Three modules, one source of truth for release quality',
    lead: 'Workflows, test cases and reports live in one place, so every result traces back to its test case and its evidence.',
    arch: {
      aria: 'Diagram: your AI, your QA team and your CI/CD pipeline send requests to SMEW. SMEW runs only on the web, mobile, API and database systems in the approved scope. Production is blocked.',
      sources: [
        { title: 'Your AI', body: 'calls through MCP' },
        { title: 'QA team', body: 'works in the app' },
        { title: 'CI/CD pipeline', body: 'after every build' },
      ],
      coreTag: 'Controlled environment',
      mods: [{ name: 'Studio', tag: 'workflows' }, { name: 'Testware', tag: 'test cases' }, { name: 'Reports', tag: 'reports' }],
      guard: 'scope · approval · stop · audit log',
      scope: 'Approved scope',
      targets: ['Web', 'Mobile', 'API', 'Database'],
      blocked: { title: 'Production', body: 'out of scope, blocked' },
    },
    pillars: [
      { key: 'studio', icon: 'workflow', name: 'Studio', title: 'Build and run test workflows',
        body: 'Let AI build the workflow, record your actions with Manual Record, or build it by hand on the canvas. One workflow runs across web, mobile, API and database.',
        ways: ['AI builds it', 'Manual Record', 'By hand'],
        rows: [{ label: 'Sign in (sub-flow)', state: 'Passed', tone: 'ok' }, { label: 'Apply a discount code', state: 'Passed', tone: 'ok' }, { label: 'Check the order in the database', state: 'Passed', tone: 'ok' }] },
      { key: 'testware', icon: 'library', name: 'Testware', title: 'A library of test cases, data and environments',
        body: 'Turn the test cases you already have into workflows. Test cases, test conditions, data sources and environments live in one place for the whole team to reuse.',
        ways: [],
        rows: [{ label: 'TC-08 Apply a discount code', state: 'Has a workflow', tone: 'ok' }, { label: 'TC-12 Partial refund', state: 'Not automated yet', tone: 'warn' }, { label: 'Data: test cards, staging', state: 'Shared', tone: 'plain' }] },
      { key: 'reports', icon: 'chart', name: 'Reports', title: 'Reports for the people who decide',
        body: 'Results land in the test log on their own, defects are prefilled from failed cases, and reports follow ISTQB templates you can tailor to each reader.',
        ways: [],
        rows: [{ label: 'Test summary report (ISTQB)', state: 'Template', tone: 'brand' }, { label: 'Release report for leadership', state: 'Custom', tone: 'plain' }, { label: 'Defects from failed cases', state: 'Prefilled', tone: 'ok' }] },
    ],
  },
  how: {
    eyebrow: 'How it works',
    title: 'From test run to release report',
    lead: 'Five steps, each leaving a record the reviewer can check.',
    steps: [
      { title: 'Run the tests', body: 'On a schedule, after every CI/CD build, or when your AI calls SMEW through MCP.' },
      { title: 'Link test cases', body: 'Every workflow step links to a test case in Testware.' },
      { title: 'Mark the status', body: 'Passed and failed results go into the test log on their own, with screenshots and logs.' },
      { title: 'Create defects', body: 'Defects come prefilled with the failed step, the evidence and how to reproduce it.' },
      { title: 'Release report', body: 'A tailored report so the QA lead and leadership can decide.' },
    ],
    out: {
      eyebrow: 'The result of step 5',
      title: 'One report is enough to make the release call',
      body: 'Which conditions pass, which do not, which finding blocks the release and where the evidence is. The QA lead, the security team and leadership all look at the same report.',
      chip: { title: 'AI built a workflow from TC-08', body: '9 steps · waiting for QA lead review' },
      report: {
        aria: 'Example release report: not ready to release because of one critical finding',
        title: 'Release report · Payment gateway 3.1.0',
        env: 'Staging',
        verdict: 'Not ready to release',
        verdictBody: '4 of 5 conditions pass. One critical finding remains in the security step.',
        pass: 'Passed', fail: 'Failed',
        gates: [
          { name: 'Web functional', sub: 'Sign in, cart, checkout', num: '128/128', ok: true },
          { name: 'API and database', sub: 'Orders saved with the right amount', num: '46/46', ok: true },
          { name: 'Mobile', sub: 'Android, iOS', num: '32/32', ok: true },
          { name: 'Performance', sub: 'p95 under the 800 ms threshold', num: '412 ms', ok: true },
          { name: 'Security assessment', sub: 'Access to orders of other users (IDOR)', num: '1 critical', ok: false },
        ],
        defect: 'Defect DEF-118 created from TC-08',
        evidence: 'View evidence',
      },
    },
  },
  control: {
    eyebrow: 'AI control',
    title: 'AI works within limits the system enforces',
    lead: 'Scope, permissions and stop points are checked again as each action runs, not left to the AI to follow on its own.',
    items: [
      { icon: 'check-circle', title: 'Approved scope', body: 'Only declared assets are tested. Assets outside the scope, production included, are blocked and logged.' },
      { icon: 'user-check', title: 'Approval for active checks', body: 'Passive checks run on their own. Active checks need approval from someone with the right permission.' },
      { icon: 'stop', title: 'Stop takes effect at once', body: 'Any run can be stopped immediately, even while the AI is executing.' },
      { icon: 'scroll', title: 'Audit log', body: 'Every action goes through the control gate and is logged.' },
      { icon: 'plug', title: 'Use the AI your organization has', body: 'Connect your AI through MCP or an API key. SMEW does not sell AI and does not lock you into one AI provider.' },
    ],
  },
  security: {
    eyebrow: 'Security assessment',
    title: 'Security assessment within the approved scope',
    lead: 'SMEW assesses the web, API, database, network and infrastructure your organization is allowed to test. Assets must be declared first, tools run in an isolated environment, and SMEW never changes your infrastructure configuration.',
    points: [
      { icon: 'shield', title: 'Approved scope', body: 'Assets outside the scope, production included, are blocked and logged. Active checks need approval, and Stop takes effect at once.' },
      { icon: 'clipboard', title: 'Findings with reproduction steps', body: 'Request logs, screenshots, steps to reproduce and a fix direction, so your team can verify and retest.' },
      { icon: 'lock', title: 'Data and evidence', body: 'Evidence is encrypted and access-controlled. Deploy on-premise, air-gapped included, when data must not leave.' },
    ],
    note: 'SMEW does not replace an independent penetration test or a security certification.',
  },
  deploy: {
    eyebrow: 'Security and deployment',
    title: 'Deploy to fit the infrastructure policy of your organization',
    lead: 'Choose SaaS to start fast, or install in your own infrastructure when data must not leave.',
    modes: [
      { key: 'saas', icon: 'cloud', title: 'SaaS', body: 'Start fast. SMEW runs the infrastructure and the updates.' },
      { key: 'onprem', icon: 'server', title: 'On-premise', body: 'Installed in your infrastructure. Data and evidence stay inside it.' },
      { key: 'airgap', icon: 'lock', title: 'Air-gapped', body: 'Runs in an isolated network with no Internet, with its own license and digitally signed offline update packages.' },
    ],
    items: [
      { icon: 'key', title: 'SSO and LDAP/AD', body: 'SSO through OIDC on the Org Business plan and the on-premise edition; LDAP / Active Directory when installed on-premise.' },
      { icon: 'users', title: 'RBAC permissions', body: 'Role-based access (RBAC) for every member.' },
      { icon: 'scroll', title: 'Audit log', body: 'An audit log for the organization, on the Org Business plan and the on-premise edition.' },
      { icon: 'lock', title: 'Encrypted evidence', body: 'Evidence is encrypted, access-controlled and hashed so you can check its integrity.' },
      { icon: 'download', title: 'Offline update packages', body: 'Update installs in an isolated network with digitally signed offline packages.' },
      { icon: 'shield', title: 'Data stays in your infrastructure', body: 'On-premise, data, evidence and results stay in your infrastructure.' },
    ],
    table: {
      caption: 'Three ways to deploy, compared',
      head: ['Criteria', 'SaaS', 'On-premise', 'Air-gapped'],
      rows: [
        { label: 'Where data lives', cells: ['SMEW cloud infrastructure', 'Infrastructure of your organization', 'Infrastructure of your organization, no Internet connection'] },
        { label: 'Sign-in', cells: ['SMEW account; OIDC SSO on the Org Business plan', 'OIDC SSO, LDAP / Active Directory', 'LDAP / Active Directory'] },
        { label: 'License', cells: ['Per the plans on the Pricing page', 'Dedicated license', 'Dedicated license'] },
        { label: 'Updates', cells: ['SMEW updates it', 'Your IT team installs new versions', 'Digitally signed offline update packages'] },
        { label: 'Best for', cells: ['Product teams that want to start fast', 'Companies with their own data policy', 'Banks, the public sector, critical systems'] },
      ],
    },
  },
  roles: {
    eyebrow: 'By role',
    title: 'Everyone in the release process gets what they need',
    aria: 'Roles',
    more: 'Learn more',
    items: [
      { key: 'lead', role: 'Leadership', title: 'Know whether a release is ready, based on evidence', body: 'One report is enough to decide, without reading every test case.', to: 'page:enterprise',
        points: [{ title: 'One-page release report', body: 'Which conditions pass, which do not, who approved.' }, { title: 'Security risk by severity', body: 'Critical findings first, with evidence attached.' }, { title: 'Deployment that fits your policy', body: 'SaaS, on-premise or air-gapped, depending on your data requirements.' }] },
      { key: 'qa', role: 'QA lead', title: 'Know what was tested and what is missing', body: 'Coverage by test case, updated after every run.', to: 'page:testMgmt',
        points: [{ title: 'Coverage by test case', body: 'See at once which cases are automated and which are not.' }, { title: 'Prefilled defects', body: 'The failed step, screenshots and logs come with each failed case.' }, { title: 'ISTQB report templates', body: 'A standard test summary report you can tailor.' }] },
      { key: 'dev', role: 'Development', title: 'Write code and get its test workflow in the same session', body: 'Your coding AI calls SMEW through MCP to build and run a workflow as soon as the code is done.', to: 'page:cicd',
        points: [{ title: 'Call through MCP', body: 'Build workflows from the same session you work in with your AI.' }, { title: 'Run in CI/CD', body: 'Tests run on their own after every build.' }, { title: 'Errors with evidence', body: 'The failed step and the request log, for a fast fix.' }] },
      { key: 'sec', role: 'Application security', title: 'Security assessment within the approved scope', body: 'Run the same business flow with several roles to catch authorization bugs.', to: 'page:securityTesting',
        points: [{ title: 'Checks across roles', body: 'Catch privilege escalation that endpoint-by-endpoint scans miss.' }, { title: 'Findings with reproduction steps', body: 'Request logs, screenshots and a fix direction.' }, { title: 'Retest after the fix', body: 'Run the same scope again to confirm it is closed.' }] },
      { key: 'ops', role: 'IT operations', title: 'Deploy to fit your infrastructure policy', body: 'Install in your infrastructure, isolated networks included, with central sign-in.', to: 'page:enterprise',
        points: [{ title: 'On-premise and air-gapped', body: 'Dedicated license, digitally signed offline update packages.' }, { title: 'SSO and LDAP/AD', body: 'Use the identity system you already have.' }, { title: 'Audit log', body: 'Track the runs across your organization.' }] },
    ],
  },
  industries: {
    eyebrow: 'By industry',
    title: 'Built for the demands of each industry',
    items: [
      { icon: 'building', title: 'Banking and finance', body: 'Data stays in your internal infrastructure, with evidence ready for audits.' },
      { icon: 'shield', title: 'Insurance', body: 'Test long business flows with several approval roles.' },
      { icon: 'network', title: 'Telecommunications', body: 'Fast regression testing of web, apps and API after every update.' },
      { icon: 'lock', title: 'Public sector', body: 'Isolated networks, a dedicated license, sign-in with LDAP/AD.' },
      { icon: 'globe', title: 'E-commerce', body: 'Test payments, promotions and peak load before every sale.' },
    ],
  },
  integrations: {
    eyebrow: 'Integrations',
    title: 'Works with the tools your team already uses',
    body: 'Your coding AI calls SMEW through MCP to build workflows while it writes code. Results go back to your pipeline and to the notification channels of your team.',
    chips: ['AI tools with MCP', 'API key of your organization', 'CI/CD pipeline', 'Email', 'Slack'],
    chat: {
      aria: 'Example conversation through MCP',
      lines: [
        { who: 'You', text: 'Build a test workflow for checkout with a discount code' },
        { who: 'SMEW', text: 'Reusing the Sign in sub-flow and the test card data' },
        { who: 'SMEW', text: 'Ran on staging: 9/9 passed, with evidence' },
      ],
    },
  },
  final: {
    title: 'Start with one assessment on staging',
    body: 'Pick one application, agree on scope and criteria, and get a real report before you roll out to the whole organization.',
    ctaPrimary: 'Download the desktop app',
  },
};

const zh: LpCopy = {
  hero: {
    eyebrow: '面向企业的软件测试与安全',
    title: '在一个软件中完成 Web、移动应用、数据库、API 测试和渗透测试',
    lead: 'AI 可以自动生成测试场景。SMEW 在真实系统上运行测试，逐步保存证据，并在每次发布前给您一份清晰的报告。',
    ctaHow: '了解工作方式',
    assure: ['云端、本地部署或气隙环境', 'SSO 与 LDAP/AD', '每次运行均有审计日志'],
    os: OS,
  },
  facts: {
    aria: '四点了解 SMEW',
    items: [
      { title: 'Web、移动端、API、数据库', body: '一个工作流贯穿多个层级' },
      { title: '3 种创建工作流的方式', body: 'AI 自动生成、Manual Record、手动创建' },
      { title: '本地部署与气隙环境', body: '数据不离开您的基础设施' },
      { title: '通过 MCP 连接 AI', body: '使用贵组织自己的 AI' },
    ],
  },
  problem: {
    eyebrow: '问题',
    title: 'AI 写代码的速度，已超过团队测试的速度',
    lead: '每个版本带来的变更越来越多，而 QA 和安全团队仍沿用旧的流程。',
    cards: [
      { icon: 'bug', tag: '覆盖', title: '测试跟不上变更', body: '代码每天都在变。手动测试和旧的测试集无法覆盖所有新流程。' },
      { icon: 'shield', tag: '风险', title: '权限与业务逻辑缺陷漏过评审', body: '只读代码或逐个扫描接口时，这类缺陷最难发现。' },
      { icon: 'clipboard', tag: '责任', title: '决定发布时缺少证据', body: '结果分散在各处，发布决定只能凭个人感觉。' },
    ],
  },
  platform: {
    eyebrow: '平台',
    title: '三大模块，发布质量的唯一事实来源',
    lead: '工作流、测试用例和报告集中在一处，每个结果都能追溯到对应的测试用例及其证据。',
    arch: {
      aria: '示意图：您的 AI、QA 团队和 CI/CD 流水线向 SMEW 发出请求。SMEW 只在已批准范围内的 Web、移动端、API 和数据库上运行。生产环境被阻止。',
      sources: [
        { title: '您的 AI', body: '通过 MCP 调用' },
        { title: 'QA 团队', body: '在应用中操作' },
        { title: 'CI/CD 流水线', body: '每次构建后' },
      ],
      coreTag: '受控环境',
      mods: [{ name: 'Studio', tag: '工作流' }, { name: 'Testware', tag: '测试用例' }, { name: 'Reports', tag: '报告' }],
      guard: '范围 · 审批 · 停止 · 审计日志',
      scope: '已批准范围',
      targets: ['Web', '移动端', 'API', '数据库'],
      blocked: { title: '生产环境', body: '超出范围，已阻止' },
    },
    pillars: [
      { key: 'studio', icon: 'workflow', name: 'Studio', title: '创建并运行测试工作流',
        body: '交给 AI 自动生成工作流，用 Manual Record 录制操作，或在画布上手动创建。一个工作流即可覆盖 Web、移动端、API 和数据库。',
        ways: ['AI 自动生成', 'Manual Record', '手动'],
        rows: [{ label: '登录（子流程）', state: '通过', tone: 'ok' }, { label: '应用优惠码', state: '通过', tone: 'ok' }, { label: '在数据库中核对订单', state: '通过', tone: 'ok' }] },
      { key: 'testware', icon: 'library', name: 'Testware', title: '测试用例、数据与环境库',
        body: '把现有测试用例转换为工作流。测试用例、测试条件、数据源和环境集中管理，供全团队复用。',
        ways: [],
        rows: [{ label: 'TC-08 应用优惠码', state: '已有工作流', tone: 'ok' }, { label: 'TC-12 部分退款', state: '尚未自动化', tone: 'warn' }, { label: '数据：测试卡、staging', state: '共享', tone: 'plain' }] },
      { key: 'reports', icon: 'chart', name: 'Reports', title: '为决策者准备的报告',
        body: '结果自动写入测试日志，失败用例自动预填缺陷，报告采用 ISTQB 模板，并可按读者定制。',
        ways: [],
        rows: [{ label: '测试总结报告（ISTQB）', state: '模板', tone: 'brand' }, { label: '面向管理层的发布报告', state: '可定制', tone: 'plain' }, { label: '由失败用例生成的缺陷', state: '已预填', tone: 'ok' }] },
    ],
  },
  how: {
    eyebrow: '工作方式',
    title: '从测试运行到发布报告',
    lead: '五个步骤，每一步都留下可供审核的记录。',
    steps: [
      { title: '运行测试', body: '按计划、在 CI/CD 每次构建后，或在您的 AI 通过 MCP 调用时运行。' },
      { title: '关联测试用例', body: '工作流的每一步都关联到 Testware 中的测试用例。' },
      { title: '标记状态', body: '通过与失败结果自动写入测试日志，并附截图和日志。' },
      { title: '创建缺陷', body: '缺陷自动预填失败步骤、证据和复现方法。' },
      { title: '发布报告', body: '可定制的报告，帮助 QA lead 和管理层做出决定。' },
    ],
    out: {
      eyebrow: '第 5 步的结果',
      title: '一份足以决定是否发布的报告',
      body: '哪些条件已满足、哪些尚未满足、哪个问题阻止发布、证据在哪里。QA lead、安全团队和管理层看的是同一份报告。',
      chip: { title: 'AI 已根据 TC-08 生成工作流', body: '9 个步骤 · 等待 QA lead 审核' },
      report: {
        aria: '发布报告示例：因一个严重问题，尚不满足发布条件',
        title: '发布报告 · 支付网关 3.1.0',
        env: 'Staging',
        verdict: '尚不满足发布条件',
        verdictBody: '5 项条件中 4 项已满足。安全步骤仍有 1 个严重问题。',
        pass: '通过', fail: '未通过',
        gates: [
          { name: 'Web 功能', sub: '登录、购物车、结账', num: '128/128', ok: true },
          { name: 'API 与数据库', sub: '订单金额保存正确', num: '46/46', ok: true },
          { name: '移动端', sub: 'Android、iOS', num: '32/32', ok: true },
          { name: '性能', sub: 'p95 低于 800 ms 阈值', num: '412 ms', ok: true },
          { name: '安全评估', sub: '越权查看他人订单（IDOR）', num: '1 个严重', ok: false },
        ],
        defect: '缺陷 DEF-118 由 TC-08 生成',
        evidence: '查看证据',
      },
    },
  },
  control: {
    eyebrow: 'AI 管控',
    title: 'AI 在系统强制执行的边界内工作',
    lead: '范围、权限和停止点在每个操作执行时都会重新检查，不依赖 AI 自觉遵守。',
    items: [
      { icon: 'check-circle', title: '已批准范围', body: '只有已声明的资产才会被测试。范围外的资产（包括生产环境）会被阻止并记录。' },
      { icon: 'user-check', title: '主动检查需审批', body: '被动检查自动运行。主动检查需要有权限的人批准。' },
      { icon: 'stop', title: '停止按钮立即生效', body: '任何运行都可以立即停止，即使 AI 正在执行。' },
      { icon: 'scroll', title: '审计日志', body: '每个操作都经过管控关口并被记录。' },
      { icon: 'plug', title: '使用贵组织的 AI', body: '通过 MCP 或 API key 连接您的 AI。SMEW 不销售 AI，也不会把您锁定在某一家 AI 供应商。' },
    ],
  },
  security: {
    eyebrow: '安全评估',
    title: '在已批准范围内进行安全评估',
    lead: 'SMEW 评估贵组织被授权测试的 Web、API、数据库、网络和基础设施。资产必须事先声明，工具在隔离环境中运行，SMEW 不会更改基础设施配置。',
    points: [
      { icon: 'shield', title: '已批准范围', body: '范围外的资产（包括生产环境）会被阻止并记录。主动检查需要审批，停止按钮立即生效。' },
      { icon: 'clipboard', title: '问题附复现方法', body: '请求日志、截图、复现步骤和修复方向，便于团队自行验证并复测。' },
      { icon: 'lock', title: '数据与证据', body: '证据经过加密并按权限访问。数据不能外流时，可本地部署，包括气隙环境。' },
    ],
    note: 'SMEW 不能替代独立的渗透测试或安全认证。',
  },
  deploy: {
    eyebrow: '安全与部署',
    title: '按贵组织的基础设施政策部署',
    lead: '选择 SaaS 快速开始，或在数据不能外流时部署在您自己的基础设施中。',
    modes: [
      { key: 'saas', icon: 'cloud', title: 'SaaS', body: '快速开始，由 SMEW 负责运维和更新。' },
      { key: 'onprem', icon: 'server', title: '本地部署', body: '安装在贵组织的基础设施中，数据和证据不离开基础设施。' },
      { key: 'airgap', icon: 'lock', title: '气隙环境', body: '在无需互联网的隔离网络中运行，使用专属许可证和带数字签名的离线更新包。' },
    ],
    items: [
      { icon: 'key', title: 'SSO 与 LDAP/AD', body: 'Org Business 套餐和本地部署版本支持通过 OIDC 的 SSO；本地部署时支持 LDAP / Active Directory。' },
      { icon: 'users', title: 'RBAC 权限', body: '按角色（RBAC）为每位成员分配权限。' },
      { icon: 'scroll', title: '审计日志', body: '面向组织的审计日志，Org Business 套餐和本地部署版本提供。' },
      { icon: 'lock', title: '证据加密', body: '证据经过加密、按权限访问，并带有哈希值以校验完整性。' },
      { icon: 'download', title: '离线更新包', body: '在隔离网络中通过带数字签名的离线包更新。' },
      { icon: 'shield', title: '数据不离开基础设施', body: '本地部署时，数据、证据和结果都保存在您的基础设施中。' },
    ],
    table: {
      caption: '三种部署方式对比',
      head: ['对比项', 'SaaS', '本地部署', '气隙环境'],
      rows: [
        { label: '数据存放位置', cells: ['SMEW 的云基础设施', '贵组织的基础设施', '贵组织的基础设施，不连接互联网'] },
        { label: '登录', cells: ['SMEW 账户，Org Business 套餐支持 OIDC SSO', 'OIDC SSO、LDAP / Active Directory', 'LDAP / Active Directory'] },
        { label: '许可证', cells: ['按价格页上的套餐', '专属许可证', '专属许可证'] },
        { label: '更新', cells: ['由 SMEW 更新', '由您的 IT 团队安装新版本', '带数字签名的离线更新包'] },
        { label: '适合', cells: ['希望快速开始的产品团队', '有自身数据政策的企业', '银行、公共部门、关键系统'] },
      ],
    },
  },
  roles: {
    eyebrow: '按角色',
    title: '发布流程中的每个人，都能得到所需的信息',
    aria: '角色',
    more: '查看详情',
    items: [
      { key: 'lead', role: '管理层', title: '基于证据，判断版本是否可以发布', body: '一份报告即可做出决定，无需逐条阅读测试用例。', to: 'page:enterprise',
        points: [{ title: '一页式发布报告', body: '哪些条件已满足、哪些尚未满足、谁已审批。' }, { title: '按严重程度呈现安全风险', body: '严重问题优先显示，并附证据。' }, { title: '按政策部署', body: '根据数据要求选择 SaaS、本地部署或气隙环境。' }] },
      { key: 'qa', role: 'QA lead', title: '清楚已测了什么、还缺什么', body: '按测试用例统计覆盖情况，每次运行后结果自动更新。', to: 'page:testMgmt',
        points: [{ title: '按测试用例的覆盖', body: '一眼看出哪些用例已自动化、哪些还没有。' }, { title: '预填的缺陷', body: '失败用例的失败步骤、截图和日志一并附上。' }, { title: 'ISTQB 报告模板', body: '按标准生成测试总结报告，可定制。' }] },
      { key: 'dev', role: '开发', title: '写代码的同时，就有了测试工作流', body: '编程 AI 通过 MCP 调用 SMEW，代码写完即可创建并运行工作流。', to: 'page:cicd',
        points: [{ title: '通过 MCP 调用', body: '在与 AI 协作的同一会话中创建工作流。' }, { title: '在 CI/CD 中运行', body: '每次构建后自动运行测试。' }, { title: '错误附证据', body: '失败步骤和请求日志，便于快速修复。' }] },
      { key: 'sec', role: '应用安全', title: '在已批准范围内进行安全评估', body: '同一条业务流程，用多个角色运行，以发现权限缺陷。', to: 'page:securityTesting',
        points: [{ title: '多角色检查', body: '发现逐个扫描接口容易漏掉的越权问题。' }, { title: '问题附复现步骤', body: '请求日志、截图和修复方向。' }, { title: '修复后复测', body: '按原有范围重新运行，确认问题已关闭。' }] },
      { key: 'ops', role: 'IT 运维', title: '按组织的基础设施政策部署', body: '部署在您的基础设施中，包括隔离网络，并统一登录。', to: 'page:enterprise',
        points: [{ title: '本地部署与气隙环境', body: '专属许可证，带数字签名的离线更新包。' }, { title: 'SSO 与 LDAP/AD', body: '使用现有的身份系统。' }, { title: '审计日志', body: '跟踪组织内的各次运行。' }] },
    ],
  },
  industries: {
    eyebrow: '按行业',
    title: '满足各行业的特定要求',
    items: [
      { icon: 'building', title: '银行与金融', body: '数据不离开内部基础设施，证据随时可供审计。' },
      { icon: 'shield', title: '保险', body: '测试有多个审批角色的长业务流程。' },
      { icon: 'network', title: '电信', body: '每次更新后，快速对 Web、应用和 API 进行回归测试。' },
      { icon: 'lock', title: '公共部门', body: '隔离网络、专属许可证、通过 LDAP/AD 登录。' },
      { icon: 'globe', title: '电子商务', body: '每次大促前测试支付、促销和高峰负载。' },
    ],
  },
  integrations: {
    eyebrow: '集成',
    title: '与团队现有的工具协同工作',
    body: '编程 AI 通过 MCP 调用 SMEW，在写代码的同时创建工作流。结果回到团队的流水线和通知渠道。',
    chips: ['支持 MCP 的 AI 工具', '组织的 API key', 'CI/CD 流水线', 'Email', 'Slack'],
    chat: {
      aria: '通过 MCP 的对话示例',
      lines: [
        { who: '您', text: '为带优惠码的支付创建测试工作流' },
        { who: 'SMEW', text: '复用登录子流程和测试卡数据' },
        { who: 'SMEW', text: '已在 staging 上运行：9/9 通过，附证据' },
      ],
    },
  },
  final: {
    title: '从一次 staging 评估开始',
    body: '选择一个应用，商定范围和标准，在推广到整个组织之前先拿到真实报告。',
    ctaPrimary: '下载桌面应用',
  },
};

const ja: LpCopy = {
  hero: {
    eyebrow: '企業向けソフトウェアテスト・セキュリティ',
    title: 'Web、モバイルアプリ、データベース、API のテストとペネトレーションテストを、ひとつのソフトウェアで',
    lead: 'AI がテストシナリオを自動で作成できます。SMEW は実システムでテストを実行し、各ステップの証跡を保存して、リリースのたびに分かりやすいレポートを届けます。',
    ctaHow: '仕組みを見る',
    assure: ['クラウド、オンプレミス、エアギャップ', 'SSO と LDAP/AD', 'すべての実行に監査ログ'],
    os: OS,
  },
  facts: {
    aria: '4 つのポイントで見る SMEW',
    items: [
      { title: 'Web、モバイル、API、データベース', body: '1 つのワークフローで複数の層を検証' },
      { title: 'ワークフローの作成方法は 3 つ', body: 'AI による自動作成、Manual Record、手動作成' },
      { title: 'オンプレミスとエアギャップ', body: 'データはお客様のインフラから出ません' },
      { title: 'MCP で AI を接続', body: '組織の AI をそのまま利用' },
    ],
  },
  problem: {
    eyebrow: '課題',
    title: 'AI がコードを書く速さに、テストが追いついていない',
    lead: 'リリースごとの変更は増える一方なのに、QA とセキュリティのチームは従来のプロセスのままです。',
    cards: [
      { icon: 'bug', tag: 'カバレッジ', title: 'テストが変更に追いつかない', body: 'コードは毎日変わります。手動テストや既存のテストでは新しいフローを網羅できません。' },
      { icon: 'shield', tag: 'リスク', title: '権限や業務ロジックの不具合がレビューをすり抜ける', body: 'コードを読むだけ、またはエンドポイントを個別にスキャンするだけでは、最も見つけにくい不具合です。' },
      { icon: 'clipboard', tag: '責任', title: 'リリース判断に証跡がない', body: '結果があちこちに散らばり、リリースの判断が個人の感覚に頼ることになります。' },
    ],
  },
  platform: {
    eyebrow: 'プラットフォーム',
    title: '3 つのモジュールで、リリース品質の情報を一元化',
    lead: 'ワークフロー、テストケース、レポートが一か所にまとまり、すべての結果をテストケースとその証跡までたどれます。',
    arch: {
      aria: '図：お客様の AI、QA チーム、CI/CD パイプラインが SMEW にリクエストを送ります。SMEW は承認された範囲内の Web、モバイル、API、データベースだけで実行します。本番環境はブロックされます。',
      sources: [
        { title: 'お客様の AI', body: 'MCP 経由で呼び出し' },
        { title: 'QA チーム', body: 'アプリで操作' },
        { title: 'CI/CD パイプライン', body: 'ビルドごとに' },
      ],
      coreTag: '管理された環境',
      mods: [{ name: 'Studio', tag: 'ワークフロー' }, { name: 'Testware', tag: 'テストケース' }, { name: 'Reports', tag: 'レポート' }],
      guard: '範囲 · 承認 · 停止 · 監査ログ',
      scope: '承認された範囲',
      targets: ['Web', 'モバイル', 'API', 'データベース'],
      blocked: { title: '本番環境', body: '範囲外のためブロック' },
    },
    pillars: [
      { key: 'studio', icon: 'workflow', name: 'Studio', title: 'テストワークフローの作成と実行',
        body: 'AI にワークフローを自動作成させる、Manual Record で操作を記録する、またはキャンバス上で手動作成する。1 つのワークフローで Web、モバイル、API、データベースを実行できます。',
        ways: ['AI 自動作成', 'Manual Record', '手動'],
        rows: [{ label: 'ログイン（サブフロー）', state: '合格', tone: 'ok' }, { label: 'クーポンの適用', state: '合格', tone: 'ok' }, { label: 'データベースで注文を照合', state: '合格', tone: 'ok' }] },
      { key: 'testware', icon: 'library', name: 'Testware', title: 'テストケース、データ、環境のライブラリ',
        body: '既存のテストケースをワークフローに変換。テストケース、テスト条件、データソース、環境を一か所で管理し、チーム全体で再利用できます。',
        ways: [],
        rows: [{ label: 'TC-08 クーポンの適用', state: 'ワークフローあり', tone: 'ok' }, { label: 'TC-12 一部返金', state: '未自動化', tone: 'warn' }, { label: 'データ：テストカード、staging', state: '共有', tone: 'plain' }] },
      { key: 'reports', icon: 'chart', name: 'Reports', title: '意思決定者のためのレポート',
        body: '結果はテストログに自動で記録され、失敗したケースから不具合が自動入力されます。レポートは ISTQB テンプレートに沿い、読み手に合わせてカスタマイズできます。',
        ways: [],
        rows: [{ label: 'テストサマリーレポート（ISTQB）', state: 'テンプレート', tone: 'brand' }, { label: '経営層向けリリースレポート', state: 'カスタマイズ', tone: 'plain' }, { label: '失敗ケースからの不具合', state: '自動入力', tone: 'ok' }] },
    ],
  },
  how: {
    eyebrow: '仕組み',
    title: 'テスト実行からリリースレポートまで',
    lead: '5 つのステップ。どのステップにも、レビュー担当者が確認できる記録が残ります。',
    steps: [
      { title: 'テストを実行', body: 'スケジュール、CI/CD のビルドごと、またはお客様の AI が MCP で呼び出したときに実行します。' },
      { title: 'テストケースに紐付け', body: 'ワークフローの各ステップを Testware のテストケースに紐付けます。' },
      { title: 'ステータスを記録', body: '合格・不合格の結果が、スクリーンショットとログ付きでテストログに自動記録されます。' },
      { title: '不具合を作成', body: '失敗したケースから、失敗ステップ、証跡、再現手順が入力済みの不具合を作成します。' },
      { title: 'リリースレポート', body: 'QA lead と経営層が判断できる、カスタマイズ可能なレポートです。' },
    ],
    out: {
      eyebrow: 'ステップ 5 の結果',
      title: 'リリース判断に十分なレポート',
      body: 'どの条件を満たし、どの条件が未達か、どの指摘がリリースを止めているか、証跡はどこにあるか。QA lead、セキュリティチーム、経営層が同じレポートを見ます。',
      chip: { title: 'AI が TC-08 からワークフローを作成', body: '9 ステップ · QA lead のレビュー待ち' },
      report: {
        aria: 'リリースレポートの例：重大な指摘が 1 件あるためリリース条件を満たしていません',
        title: 'リリースレポート · 決済ゲートウェイ 3.1.0',
        env: 'Staging',
        verdict: 'リリース条件を満たしていません',
        verdictBody: '5 条件中 4 条件を達成。セキュリティのステップに重大な指摘が 1 件あります。',
        pass: '合格', fail: '不合格',
        gates: [
          { name: 'Web 機能', sub: 'ログイン、カート、決済', num: '128/128', ok: true },
          { name: 'API とデータベース', sub: '注文金額が正しく保存', num: '46/46', ok: true },
          { name: 'モバイル', sub: 'Android、iOS', num: '32/32', ok: true },
          { name: 'パフォーマンス', sub: 'p95 が 800 ms の閾値以下', num: '412 ms', ok: true },
          { name: 'セキュリティ評価', sub: '他人の注文の閲覧（IDOR）', num: '重大 1 件', ok: false },
        ],
        defect: '不具合 DEF-118 を TC-08 から作成',
        evidence: '証跡を見る',
      },
    },
  },
  control: {
    eyebrow: 'AI の管理',
    title: 'AI はシステムが強制する範囲内で動作',
    lead: '範囲、権限、停止ポイントは各操作の実行時に再確認され、AI の自主的な遵守には依存しません。',
    items: [
      { icon: 'check-circle', title: '承認された範囲', body: '宣言済みの資産だけがテストされます。範囲外の資産は本番環境も含めてブロックされ、記録されます。' },
      { icon: 'user-check', title: '能動的なチェックには承認', body: '受動的なチェックは自動で実行されます。能動的なチェックには権限を持つ人の承認が必要です。' },
      { icon: 'stop', title: '停止ボタンで即座に停止', body: 'AI が実行中でも、どの実行もすぐに停止できます。' },
      { icon: 'scroll', title: '監査ログ', body: 'すべての操作は管理ゲートを通り、記録されます。' },
      { icon: 'plug', title: '組織の AI を利用', body: 'MCP または API key でお客様の AI を接続。SMEW は AI を販売せず、特定の AI ベンダーに縛りません。' },
    ],
  },
  security: {
    eyebrow: 'セキュリティ評価',
    title: '承認された範囲内でのセキュリティ評価',
    lead: 'SMEW は、組織がテストを許可された Web、API、データベース、ネットワーク、インフラを評価します。資産は事前に宣言が必要で、ツールは隔離環境で実行され、SMEW がインフラの設定を変更することはありません。',
    points: [
      { icon: 'shield', title: '承認された範囲', body: '範囲外の資産は本番環境も含めてブロックされ、記録されます。能動的なチェックには承認が必要で、停止ボタンですぐに止められます。' },
      { icon: 'clipboard', title: '再現手順付きの指摘', body: 'リクエストログ、スクリーンショット、再現手順、修正の方向性。チームが自ら確認し、再テストできます。' },
      { icon: 'lock', title: 'データと証跡', body: '証跡は暗号化され、権限に応じてアクセスできます。データを外に出せない場合は、エアギャップを含むオンプレミスで導入できます。' },
    ],
    note: 'SMEW は独立したペネトレーションテストやセキュリティ認証の代わりにはなりません。',
  },
  deploy: {
    eyebrow: 'セキュリティと導入',
    title: '組織のインフラポリシーに沿って導入',
    lead: 'SaaS ですぐに始めるか、データを外に出せない場合はお客様のインフラに導入できます。',
    modes: [
      { key: 'saas', icon: 'cloud', title: 'SaaS', body: 'すぐに開始でき、インフラの運用と更新は SMEW が担当します。' },
      { key: 'onprem', icon: 'server', title: 'オンプレミス', body: '組織のインフラに導入。データと証跡はインフラの外に出ません。' },
      { key: 'airgap', icon: 'lock', title: 'エアギャップ', body: 'インターネット不要の隔離ネットワークで動作。専用ライセンスと、デジタル署名付きのオフライン更新パッケージを使用します。' },
    ],
    items: [
      { icon: 'key', title: 'SSO と LDAP/AD', body: 'Org Business プランとオンプレミス版で OIDC による SSO。オンプレミス導入時は LDAP / Active Directory に対応します。' },
      { icon: 'users', title: 'RBAC による権限管理', body: 'メンバーごとにロール（RBAC）で権限を設定します。' },
      { icon: 'scroll', title: '監査ログ', body: '組織向けの監査ログ。Org Business プランとオンプレミス版で利用できます。' },
      { icon: 'lock', title: '暗号化された証跡', body: '証跡は暗号化され、権限に応じてアクセスでき、完全性を確認するハッシュ付きです。' },
      { icon: 'download', title: 'オフライン更新パッケージ', body: '隔離ネットワークでも、デジタル署名付きのオフラインパッケージで更新できます。' },
      { icon: 'shield', title: 'データはインフラの外に出ない', body: 'オンプレミス導入時、データ、証跡、結果はお客様のインフラに保存されます。' },
    ],
    table: {
      caption: '3 つの導入方法の比較',
      head: ['項目', 'SaaS', 'オンプレミス', 'エアギャップ'],
      rows: [
        { label: 'データの保存場所', cells: ['SMEW のクラウドインフラ', '組織のインフラ', '組織のインフラ（インターネット接続なし）'] },
        { label: 'ログイン', cells: ['SMEW アカウント、Org Business プランは OIDC による SSO', 'OIDC による SSO、LDAP / Active Directory', 'LDAP / Active Directory'] },
        { label: 'ライセンス', cells: ['料金ページのプランに準拠', '専用ライセンス', '専用ライセンス'] },
        { label: '更新', cells: ['SMEW が更新', 'お客様の IT チームが新バージョンをインストール', 'デジタル署名付きのオフライン更新パッケージ'] },
        { label: '向いている組織', cells: ['すぐに始めたいプロダクトチーム', '独自のデータポリシーを持つ企業', '銀行、公共機関、基幹システム'] },
      ],
    },
  },
  roles: {
    eyebrow: '役割別',
    title: 'リリースに関わる一人ひとりに、必要な情報を',
    aria: '役割',
    more: '詳しく見る',
    items: [
      { key: 'lead', role: '経営層', title: '証跡に基づいて、リリースの準備ができているかを判断', body: '1 つのレポートで判断でき、テストケースを一つずつ読む必要はありません。', to: 'page:enterprise',
        points: [{ title: '1 ページのリリースレポート', body: '満たした条件、未達の条件、承認者。' }, { title: '重大度別のセキュリティリスク', body: '重大な指摘を先頭に、証跡付きで表示します。' }, { title: 'ポリシーに沿った導入', body: 'データ要件に応じて SaaS、オンプレミス、エアギャップを選択します。' }] },
      { key: 'qa', role: 'QA lead', title: '何をテストし、何が足りないかが分かる', body: 'テストケースごとのカバレッジ。結果は実行のたびに自動更新されます。', to: 'page:testMgmt',
        points: [{ title: 'テストケース別カバレッジ', body: '自動化済みのケースと未対応のケースがすぐに分かります。' }, { title: '自動入力された不具合', body: '失敗ケースの失敗ステップ、スクリーンショット、ログが付きます。' }, { title: 'ISTQB レポートテンプレート', body: '標準に沿ったテストサマリーレポートをカスタマイズできます。' }] },
      { key: 'dev', role: '開発', title: 'コードを書くのと同じセッションでテストワークフローも', body: 'コーディング AI が MCP で SMEW を呼び出し、コードができたらすぐにワークフローを作成・実行します。', to: 'page:cicd',
        points: [{ title: 'MCP で呼び出し', body: 'AI との作業セッションからワークフローを作成します。' }, { title: 'CI/CD で実行', body: 'ビルドごとにテストが自動で実行されます。' }, { title: '証跡付きのエラー', body: '失敗ステップとリクエストログで素早く修正できます。' }] },
      { key: 'sec', role: 'アプリケーションセキュリティ', title: '承認された範囲内でのセキュリティ評価', body: '同じ業務フローを複数のロールで実行し、権限の不具合を見つけます。', to: 'page:securityTesting',
        points: [{ title: '複数ロールでの確認', body: 'エンドポイントの個別スキャンでは見落としやすい権限昇格を検出します。' }, { title: '再現手順付きの指摘', body: 'リクエストログ、スクリーンショット、修正の方向性。' }, { title: '修正後の再テスト', body: '同じ範囲で再実行し、問題が解消したことを確認します。' }] },
      { key: 'ops', role: 'IT 運用', title: '組織のインフラポリシーに沿って導入', body: '隔離ネットワークを含め、お客様のインフラに導入し、ログインを一元化します。', to: 'page:enterprise',
        points: [{ title: 'オンプレミスとエアギャップ', body: '専用ライセンス、デジタル署名付きのオフライン更新パッケージ。' }, { title: 'SSO と LDAP/AD', body: '既存の ID 基盤をそのまま利用します。' }, { title: '監査ログ', body: '組織内の実行を追跡します。' }] },
    ],
  },
  industries: {
    eyebrow: '業界別',
    title: '業界ごとの要件に対応',
    items: [
      { icon: 'building', title: '銀行・金融', body: 'データは社内インフラから出ず、監査用の証跡をいつでも用意できます。' },
      { icon: 'shield', title: '保険', body: '複数の承認ロールがある長い業務フローをテストします。' },
      { icon: 'network', title: '通信', body: '更新のたびに Web、アプリ、API を素早く回帰テストします。' },
      { icon: 'lock', title: '公共機関', body: '隔離ネットワーク、専用ライセンス、LDAP/AD によるログイン。' },
      { icon: 'globe', title: 'EC', body: 'セールの前に、決済、キャンペーン、ピーク時の負荷をテストします。' },
    ],
  },
  integrations: {
    eyebrow: '連携',
    title: 'チームが使っているツールと連携',
    body: 'コーディング AI が MCP で SMEW を呼び出し、コードを書きながらワークフローを作成します。結果はチームのパイプラインと通知チャネルに戻ります。',
    chips: ['MCP 対応の AI ツール', '組織の API key', 'CI/CD パイプライン', 'Email', 'Slack'],
    chat: {
      aria: 'MCP 経由の会話の例',
      lines: [
        { who: 'あなた', text: 'クーポン付き決済のテストワークフローを作成して' },
        { who: 'SMEW', text: 'ログインのサブフローとテストカードのデータを再利用します' },
        { who: 'SMEW', text: 'staging で実行しました：9/9 合格、証跡付き' },
      ],
    },
  },
  final: {
    title: 'staging での評価から始めましょう',
    body: 'アプリを 1 つ選び、範囲と基準をすり合わせ、組織全体に広げる前に実際のレポートを確認できます。',
    ctaPrimary: 'デスクトップアプリをダウンロード',
  },
};

const ko: LpCopy = {
  hero: {
    eyebrow: '기업을 위한 소프트웨어 테스트와 보안',
    title: '웹, 모바일 앱, 데이터베이스, API 테스트와 침투 테스트를 하나의 소프트웨어에서',
    lead: 'AI가 테스트 시나리오를 자동으로 만들 수 있습니다. SMEW는 실제 시스템에서 테스트를 실행하고, 단계마다 증거를 저장하며, 릴리스 전에 명확한 보고서를 드립니다.',
    ctaHow: '작동 방식 보기',
    assure: ['클라우드, 온프레미스, 에어갭', 'SSO와 LDAP/AD', '모든 실행에 감사 로그'],
    os: OS,
  },
  facts: {
    aria: '네 가지로 보는 SMEW',
    items: [
      { title: '웹, 모바일, API, 데이터베이스', body: '하나의 워크플로로 여러 계층을 검증' },
      { title: '워크플로를 만드는 3가지 방법', body: 'AI 자동 생성, Manual Record, 수동 생성' },
      { title: '온프레미스와 에어갭', body: '데이터가 고객의 인프라를 벗어나지 않음' },
      { title: 'MCP로 AI 연결', body: '조직의 AI를 그대로 사용' },
    ],
  },
  problem: {
    eyebrow: '문제',
    title: 'AI가 코드를 쓰는 속도를 테스트가 따라가지 못합니다',
    lead: '릴리스마다 변경은 늘어나는데, QA 팀과 보안 팀은 여전히 예전 방식으로 검사합니다.',
    cards: [
      { icon: 'bug', tag: '커버리지', title: '테스트가 변경을 따라가지 못함', body: '코드는 매일 바뀝니다. 수동 테스트와 기존 테스트로는 새 흐름을 모두 다루지 못합니다.' },
      { icon: 'shield', tag: '위험', title: '권한과 업무 로직 결함이 리뷰를 통과', body: '코드만 읽거나 엔드포인트를 하나씩 스캔해서는 가장 찾기 어려운 결함입니다.' },
      { icon: 'clipboard', tag: '책임', title: '릴리스 결정에 증거가 없음', body: '결과가 여러 곳에 흩어져 있어 릴리스 결정이 개인의 감에 의존합니다.' },
    ],
  },
  platform: {
    eyebrow: '플랫폼',
    title: '세 가지 모듈, 릴리스 품질의 단일 정보원',
    lead: '워크플로, 테스트 케이스, 보고서가 한곳에 모여 있어 모든 결과를 테스트 케이스와 증거까지 추적할 수 있습니다.',
    arch: {
      aria: '다이어그램: 고객의 AI, QA 팀, CI/CD 파이프라인이 SMEW에 요청을 보냅니다. SMEW는 승인된 범위의 웹, 모바일, API, 데이터베이스에서만 실행합니다. 운영 환경은 차단됩니다.',
      sources: [
        { title: '고객의 AI', body: 'MCP로 호출' },
        { title: 'QA 팀', body: '앱에서 작업' },
        { title: 'CI/CD 파이프라인', body: '빌드할 때마다' },
      ],
      coreTag: '통제된 환경',
      mods: [{ name: 'Studio', tag: '워크플로' }, { name: 'Testware', tag: '테스트 케이스' }, { name: 'Reports', tag: '보고서' }],
      guard: '범위 · 승인 · 중지 · 감사 로그',
      scope: '승인된 범위',
      targets: ['웹', '모바일', 'API', '데이터베이스'],
      blocked: { title: '운영 환경', body: '범위 밖, 차단됨' },
    },
    pillars: [
      { key: 'studio', icon: 'workflow', name: 'Studio', title: '테스트 워크플로 생성과 실행',
        body: 'AI에게 워크플로 자동 생성을 맡기거나, Manual Record로 작업을 기록하거나, 캔버스에서 수동으로 만듭니다. 하나의 워크플로로 웹, 모바일, API, 데이터베이스를 실행합니다.',
        ways: ['AI 자동 생성', 'Manual Record', '수동'],
        rows: [{ label: '로그인 (하위 흐름)', state: '통과', tone: 'ok' }, { label: '할인 코드 적용', state: '통과', tone: 'ok' }, { label: '데이터베이스에서 주문 대조', state: '통과', tone: 'ok' }] },
      { key: 'testware', icon: 'library', name: 'Testware', title: '테스트 케이스, 데이터, 환경 저장소',
        body: '기존 테스트 케이스를 워크플로로 전환합니다. 테스트 케이스, 테스트 조건, 데이터 소스, 환경을 한곳에서 관리해 팀 전체가 재사용합니다.',
        ways: [],
        rows: [{ label: 'TC-08 할인 코드 적용', state: '워크플로 있음', tone: 'ok' }, { label: 'TC-12 부분 환불', state: '미자동화', tone: 'warn' }, { label: '데이터: 테스트 카드, staging', state: '공유', tone: 'plain' }] },
      { key: 'reports', icon: 'chart', name: 'Reports', title: '의사 결정자를 위한 보고서',
        body: '결과는 테스트 로그에 자동으로 기록되고, 실패한 케이스에서 결함이 미리 채워지며, 보고서는 ISTQB 템플릿을 따르고 읽는 사람에 맞게 조정됩니다.',
        ways: [],
        rows: [{ label: '테스트 요약 보고서 (ISTQB)', state: '템플릿', tone: 'brand' }, { label: '경영진용 릴리스 보고서', state: '맞춤 설정', tone: 'plain' }, { label: '실패 케이스의 결함', state: '자동 입력', tone: 'ok' }] },
    ],
  },
  how: {
    eyebrow: '작동 방식',
    title: '테스트 실행부터 릴리스 보고서까지',
    lead: '다섯 단계, 단계마다 검토자가 확인할 수 있는 기록이 남습니다.',
    steps: [
      { title: '테스트 실행', body: '일정에 따라, CI/CD 빌드마다, 또는 고객의 AI가 MCP로 호출할 때 실행합니다.' },
      { title: '테스트 케이스 연결', body: '워크플로의 각 단계를 Testware의 테스트 케이스에 연결합니다.' },
      { title: '상태 표시', body: '통과와 실패 결과가 스크린샷과 로그와 함께 테스트 로그에 자동 기록됩니다.' },
      { title: '결함 생성', body: '실패한 케이스에서 실패 단계, 증거, 재현 방법이 채워진 결함을 만듭니다.' },
      { title: '릴리스 보고서', body: 'QA lead와 경영진이 결정할 수 있도록 맞춤 보고서를 제공합니다.' },
    ],
    out: {
      eyebrow: '5단계의 결과',
      title: '릴리스를 결정하기에 충분한 보고서',
      body: '어떤 조건을 충족했고 무엇이 남았는지, 어떤 발견 사항이 릴리스를 막고 있는지, 증거는 어디에 있는지. QA lead, 보안 팀, 경영진이 같은 보고서를 봅니다.',
      chip: { title: 'AI가 TC-08로 워크플로를 만들었습니다', body: '9단계 · QA lead 검토 대기' },
      report: {
        aria: '릴리스 보고서 예시: 심각한 발견 사항 1건으로 릴리스 조건 미충족',
        title: '릴리스 보고서 · 결제 게이트웨이 3.1.0',
        env: 'Staging',
        verdict: '릴리스 조건 미충족',
        verdictBody: '5개 조건 중 4개 충족. 보안 단계에 심각한 발견 사항이 1건 남아 있습니다.',
        pass: '통과', fail: '미통과',
        gates: [
          { name: '웹 기능', sub: '로그인, 장바구니, 결제', num: '128/128', ok: true },
          { name: 'API와 데이터베이스', sub: '주문 금액이 정확히 저장됨', num: '46/46', ok: true },
          { name: '모바일', sub: 'Android, iOS', num: '32/32', ok: true },
          { name: '성능', sub: 'p95가 800 ms 기준 이하', num: '412 ms', ok: true },
          { name: '보안 평가', sub: '다른 사용자의 주문 열람 (IDOR)', num: '심각 1건', ok: false },
        ],
        defect: 'TC-08에서 결함 DEF-118 생성',
        evidence: '증거 보기',
      },
    },
  },
  control: {
    eyebrow: 'AI 통제',
    title: 'AI는 시스템이 강제하는 범위 안에서 일합니다',
    lead: '범위, 권한, 중지 지점은 각 작업이 실행되는 순간마다 다시 확인되며, AI가 스스로 지키는 것에 의존하지 않습니다.',
    items: [
      { icon: 'check-circle', title: '승인된 범위', body: '선언된 자산만 테스트합니다. 운영 환경을 포함해 범위 밖의 자산은 차단되고 기록됩니다.' },
      { icon: 'user-check', title: '액티브 점검은 승인 필요', body: '패시브 점검은 자동으로 실행됩니다. 액티브 점검은 권한이 있는 사람의 승인이 필요합니다.' },
      { icon: 'stop', title: '중지 버튼으로 즉시 중단', body: 'AI가 실행 중이어도 모든 실행을 바로 멈출 수 있습니다.' },
      { icon: 'scroll', title: '감사 로그', body: '모든 작업은 통제 게이트를 거치고 기록됩니다.' },
      { icon: 'plug', title: '조직의 AI 사용', body: 'MCP 또는 API key로 고객의 AI를 연결합니다. SMEW는 AI를 판매하지 않으며 특정 AI 공급자에 묶어 두지 않습니다.' },
    ],
  },
  security: {
    eyebrow: '보안 평가',
    title: '승인된 범위 안에서의 보안 평가',
    lead: 'SMEW는 조직이 테스트 권한을 가진 웹, API, 데이터베이스, 네트워크, 인프라를 평가합니다. 자산은 사전에 선언해야 하고, 도구는 격리된 환경에서 실행되며, SMEW는 인프라 설정을 변경하지 않습니다.',
    points: [
      { icon: 'shield', title: '승인된 범위', body: '운영 환경을 포함해 범위 밖의 자산은 차단되고 기록됩니다. 액티브 점검은 승인이 필요하며, 중지 버튼으로 바로 멈춥니다.' },
      { icon: 'clipboard', title: '재현 방법이 포함된 발견 사항', body: '요청 로그, 스크린샷, 재현 단계, 수정 방향을 제공해 팀이 직접 확인하고 재테스트합니다.' },
      { icon: 'lock', title: '데이터와 증거', body: '증거는 암호화되고 권한에 따라 접근합니다. 데이터를 외부로 보낼 수 없다면 에어갭을 포함한 온프레미스로 배포합니다.' },
    ],
    note: 'SMEW는 독립적인 침투 테스트나 보안 인증을 대체하지 않습니다.',
  },
  deploy: {
    eyebrow: '보안과 배포',
    title: '조직의 인프라 정책에 맞게 배포합니다',
    lead: 'SaaS로 빠르게 시작하거나, 데이터를 외부로 보낼 수 없다면 고객의 인프라에 설치합니다.',
    modes: [
      { key: 'saas', icon: 'cloud', title: 'SaaS', body: '빠르게 시작하고, 인프라 운영과 업데이트는 SMEW가 맡습니다.' },
      { key: 'onprem', icon: 'server', title: '온프레미스', body: '조직의 인프라에 설치하며, 데이터와 증거가 인프라를 벗어나지 않습니다.' },
      { key: 'airgap', icon: 'lock', title: '에어갭', body: '인터넷 없이 격리된 네트워크에서 실행하며, 전용 라이선스와 디지털 서명된 오프라인 업데이트 패키지를 사용합니다.' },
    ],
    items: [
      { icon: 'key', title: 'SSO와 LDAP/AD', body: 'Org Business 요금제와 온프레미스 버전에서 OIDC 기반 SSO를, 온프레미스 설치 시 LDAP / Active Directory를 지원합니다.' },
      { icon: 'users', title: 'RBAC 권한 관리', body: '구성원마다 역할(RBAC)에 따라 권한을 부여합니다.' },
      { icon: 'scroll', title: '감사 로그', body: '조직용 감사 로그로, Org Business 요금제와 온프레미스 버전에서 제공합니다.' },
      { icon: 'lock', title: '암호화된 증거', body: '증거는 암호화되고 권한에 따라 접근하며, 무결성을 확인하는 해시가 있습니다.' },
      { icon: 'download', title: '오프라인 업데이트 패키지', body: '격리된 네트워크에서도 디지털 서명된 오프라인 패키지로 업데이트합니다.' },
      { icon: 'shield', title: '인프라를 벗어나지 않는 데이터', body: '온프레미스 설치 시 데이터, 증거, 결과가 고객의 인프라에 보관됩니다.' },
    ],
    table: {
      caption: '세 가지 배포 방식 비교',
      head: ['항목', 'SaaS', '온프레미스', '에어갭'],
      rows: [
        { label: '데이터 저장 위치', cells: ['SMEW 클라우드 인프라', '조직의 인프라', '조직의 인프라, 인터넷 연결 없음'] },
        { label: '로그인', cells: ['SMEW 계정, Org Business 요금제는 OIDC SSO', 'OIDC SSO, LDAP / Active Directory', 'LDAP / Active Directory'] },
        { label: '라이선스', cells: ['요금 페이지의 요금제 기준', '전용 라이선스', '전용 라이선스'] },
        { label: '업데이트', cells: ['SMEW가 업데이트', '고객 IT 팀이 새 버전 설치', '디지털 서명된 오프라인 업데이트 패키지'] },
        { label: '적합한 대상', cells: ['빠르게 시작하려는 제품 팀', '자체 데이터 정책이 있는 기업', '은행, 공공 부문, 핵심 시스템'] },
      ],
    },
  },
  roles: {
    eyebrow: '역할별',
    title: '릴리스 과정의 모든 사람이 필요한 정보를 얻습니다',
    aria: '역할',
    more: '자세히 보기',
    items: [
      { key: 'lead', role: '경영진', title: '증거를 바탕으로 릴리스 준비 여부를 판단', body: '테스트 케이스를 하나씩 읽지 않아도 보고서 하나로 결정할 수 있습니다.', to: 'page:enterprise',
        points: [{ title: '한 페이지 릴리스 보고서', body: '충족한 조건, 남은 조건, 승인자.' }, { title: '심각도별 보안 위험', body: '심각한 발견 사항을 먼저, 증거와 함께 보여 줍니다.' }, { title: '정책에 맞는 배포', body: '데이터 요구 사항에 따라 SaaS, 온프레미스, 에어갭을 선택합니다.' }] },
      { key: 'qa', role: 'QA lead', title: '무엇을 테스트했고 무엇이 남았는지 압니다', body: '테스트 케이스별 커버리지, 실행할 때마다 결과가 자동으로 갱신됩니다.', to: 'page:testMgmt',
        points: [{ title: '테스트 케이스별 커버리지', body: '자동화된 케이스와 아닌 케이스를 바로 확인합니다.' }, { title: '자동 입력된 결함', body: '실패 케이스의 실패 단계, 스크린샷, 로그가 함께 붙습니다.' }, { title: 'ISTQB 보고서 템플릿', body: '표준에 따른 테스트 요약 보고서를 맞춤 설정할 수 있습니다.' }] },
      { key: 'dev', role: '개발', title: '코드를 쓰는 같은 세션에서 테스트 워크플로까지', body: '코딩 AI가 MCP로 SMEW를 호출해 코드가 완성되자마자 워크플로를 만들고 실행합니다.', to: 'page:cicd',
        points: [{ title: 'MCP로 호출', body: 'AI와 작업하는 세션에서 바로 워크플로를 만듭니다.' }, { title: 'CI/CD에서 실행', body: '빌드할 때마다 테스트가 자동으로 실행됩니다.' }, { title: '증거가 있는 오류', body: '실패 단계와 요청 로그로 빠르게 수정합니다.' }] },
      { key: 'sec', role: '애플리케이션 보안', title: '승인된 범위 안에서의 보안 평가', body: '같은 업무 흐름을 여러 역할로 실행해 권한 결함을 찾습니다.', to: 'page:securityTesting',
        points: [{ title: '여러 역할로 점검', body: '엔드포인트를 하나씩 스캔할 때 놓치기 쉬운 권한 상승을 찾습니다.' }, { title: '재현 단계가 있는 발견 사항', body: '요청 로그, 스크린샷, 수정 방향.' }, { title: '수정 후 재테스트', body: '같은 범위로 다시 실행해 문제가 해결됐는지 확인합니다.' }] },
      { key: 'ops', role: 'IT 운영', title: '조직의 인프라 정책에 맞게 배포', body: '격리된 네트워크를 포함해 고객의 인프라에 설치하고 로그인을 통합합니다.', to: 'page:enterprise',
        points: [{ title: '온프레미스와 에어갭', body: '전용 라이선스, 디지털 서명된 오프라인 업데이트 패키지.' }, { title: 'SSO와 LDAP/AD', body: '기존 ID 시스템을 그대로 사용합니다.' }, { title: '감사 로그', body: '조직 안의 실행을 추적합니다.' }] },
    ],
  },
  industries: {
    eyebrow: '산업별',
    title: '산업별 요구 사항에 맞춥니다',
    items: [
      { icon: 'building', title: '은행과 금융', body: '데이터가 내부 인프라를 벗어나지 않고, 감사용 증거가 늘 준비되어 있습니다.' },
      { icon: 'shield', title: '보험', body: '여러 승인 역할이 있는 긴 업무 흐름을 테스트합니다.' },
      { icon: 'network', title: '통신', body: '업데이트마다 웹, 앱, API를 빠르게 회귀 테스트합니다.' },
      { icon: 'lock', title: '공공 부문', body: '격리된 네트워크, 전용 라이선스, LDAP/AD 로그인.' },
      { icon: 'globe', title: '전자상거래', body: '세일 전에 결제, 프로모션, 최대 부하를 테스트합니다.' },
    ],
  },
  integrations: {
    eyebrow: '연동',
    title: '팀이 쓰는 도구와 함께 작동합니다',
    body: '코딩 AI가 MCP로 SMEW를 호출해 코드를 쓰는 동안 워크플로를 만듭니다. 결과는 팀의 파이프라인과 알림 채널로 돌아갑니다.',
    chips: ['MCP를 지원하는 AI 도구', '조직의 API key', 'CI/CD 파이프라인', 'Email', 'Slack'],
    chat: {
      aria: 'MCP를 통한 대화 예시',
      lines: [
        { who: '나', text: '할인 코드 결제 테스트 워크플로를 만들어 줘' },
        { who: 'SMEW', text: '로그인 하위 흐름과 테스트 카드 데이터를 재사용합니다' },
        { who: 'SMEW', text: 'staging에서 실행했습니다: 9/9 통과, 증거 포함' },
      ],
    },
  },
  final: {
    title: 'staging 평가로 시작하세요',
    body: '애플리케이션 하나를 고르고 범위와 기준을 정한 뒤, 조직 전체로 넓히기 전에 실제 보고서를 받아 보세요.',
    ctaPrimary: '데스크톱 앱 다운로드',
  },
};

const COPY: Record<SiteLocale, LpCopy> = { vi, en, zh, ja, ko };
export const getLanding = (locale: SiteLocale): LpCopy => COPY[locale];
