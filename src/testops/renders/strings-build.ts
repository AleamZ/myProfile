// Extra labels of the home hero render ("build"): the same Integration Studio frame as the flow render, but the
// cursor builds the workflow first (adds a step group, drags it into place, connects it, picks actions from the
// "what do you want to do?" palette, asks the in-app AI for the last group) and only then runs it. The labels
// follow the app's own wording (client: integration canvas action palette, AI panel).
import type { SiteLocale } from '../routes';

export interface BuildStrings {
  label: string;
  palTitle: string; palSearch: string;
  chipAll: string; chipBrowser: string; chipCheck: string; chipData: string;
  actOpen: string; actOpenSub: string; actClick: string; actClickSub: string;
  actType: string; actTypeSub: string; actAssert: string; actAssertSub: string;
  aiAsk: string; aiDone: string;
  /** What the cursor does, in order; the home hero shows these under the render and lights the current one. */
  steps: string[];
}

const vi: BuildStrings = {
  steps: ['Thêm nhóm bước', 'Kéo vào vị trí', 'Nối hai nhóm', 'Chọn thao tác', 'AI tạo nhóm cuối', 'Chạy tất cả'],
  label: 'Integration Studio: thêm một nhóm bước vào canvas, kéo vào vị trí, nối với nhóm trước, chọn thao tác, giao AI tạo nhóm cuối, rồi chạy cả workflow và mọi bước đều passed',
  palTitle: 'Bạn muốn làm gì?', palSearch: 'Tìm thao tác',
  chipAll: 'Tất cả', chipBrowser: 'Trình duyệt', chipCheck: 'Kiểm tra', chipData: 'API, DB',
  actOpen: 'Mở trang', actOpenSub: 'Mở một URL', actClick: 'Bấm', actClickSub: 'Nhấp vào một phần tử',
  actType: 'Nhập chữ', actTypeSub: 'Gõ vào một ô nhập', actAssert: 'Kiểm tra chữ hiển thị', actAssertSub: 'So với giá trị mong đợi',
  aiAsk: 'Thêm bước kiểm tra đơn trong trang quản trị', aiDone: 'Đã thêm 2 bước vào canvas',
};

const en: BuildStrings = {
  steps: ['Add a step group', 'Drag it into place', 'Connect the groups', 'Pick actions', 'AI creates the last group', 'Run all'],
  label: 'Integration Studio: add a step group to the canvas, drag it into place, connect it to the previous group, pick actions, let AI create the last group, then run the whole workflow and every step passes',
  palTitle: 'What do you want to do?', palSearch: 'Search actions',
  chipAll: 'All', chipBrowser: 'Browser', chipCheck: 'Check', chipData: 'API, DB',
  actOpen: 'Open page', actOpenSub: 'Open a URL', actClick: 'Click', actClickSub: 'Click an element',
  actType: 'Type text', actTypeSub: 'Type into a field', actAssert: 'Check visible text', actAssertSub: 'Compare with the expected value',
  aiAsk: 'Add a check for the order in the admin page', aiDone: '2 steps added to the canvas',
};

const ja: BuildStrings = {
  steps: ['ステップグループを追加', '位置にドラッグ', 'グループを接続', 'アクションを選択', 'AI が最後のグループを作成', 'すべて実行'],
  label: 'Integration Studio: キャンバスにステップグループを追加し、位置に移動して前のグループと接続し、アクションを選び、最後のグループは AI が作成し、ワークフロー全体を実行してすべてのステップが passed になります',
  palTitle: '何をしますか？', palSearch: 'アクションを検索',
  chipAll: 'すべて', chipBrowser: 'ブラウザ', chipCheck: '検証', chipData: 'API, DB',
  actOpen: 'ページを開く', actOpenSub: 'URL を開く', actClick: 'クリック', actClickSub: '要素をクリック',
  actType: 'テキストを入力', actTypeSub: '入力欄に入力', actAssert: '表示テキストを検証', actAssertSub: '期待値と比較',
  aiAsk: '管理画面で注文を確認するステップを追加', aiDone: 'キャンバスに 2 ステップを追加しました',
};

const ko: BuildStrings = {
  steps: ['단계 그룹 추가', '위치로 끌기', '그룹 연결', '작업 선택', 'AI가 마지막 그룹 생성', '모두 실행'],
  label: 'Integration Studio: 캔버스에 단계 그룹을 추가하고, 위치로 끌어 이전 그룹과 연결하고, 작업을 고르고, 마지막 그룹은 AI가 만들고, 워크플로 전체를 실행하면 모든 단계가 passed가 됩니다',
  palTitle: '무엇을 하시겠어요?', palSearch: '작업 검색',
  chipAll: '전체', chipBrowser: '브라우저', chipCheck: '검증', chipData: 'API, DB',
  actOpen: '페이지 열기', actOpenSub: 'URL 열기', actClick: '클릭', actClickSub: '요소 클릭',
  actType: '텍스트 입력', actTypeSub: '입력란에 입력', actAssert: '표시 텍스트 검증', actAssertSub: '기대값과 비교',
  aiAsk: '관리자 페이지에서 주문을 확인하는 단계 추가', aiDone: '캔버스에 2단계를 추가했습니다',
};

const zh: BuildStrings = {
  steps: ['添加步骤组', '拖到位置', '连接两个组', '选择操作', 'AI 创建最后一个组', '全部运行'],
  label: 'Integration Studio：向画布添加一个步骤组，拖到位置，与上一个组连接，选择操作，最后一个组由 AI 创建，然后运行整个工作流，所有步骤均 passed',
  palTitle: '你想做什么？', palSearch: '搜索操作',
  chipAll: '全部', chipBrowser: '浏览器', chipCheck: '检查', chipData: 'API, DB',
  actOpen: '打开页面', actOpenSub: '打开一个 URL', actClick: '点击', actClickSub: '点击一个元素',
  actType: '输入文本', actTypeSub: '在输入框中输入', actAssert: '检查显示的文本', actAssertSub: '与预期值比较',
  aiAsk: '添加在管理后台检查订单的步骤', aiDone: '已向画布添加 2 个步骤',
};

const BUILD: Record<SiteLocale, BuildStrings> = { vi, en, ja, ko, zh };
export const buildStrings = (locale: SiteLocale): BuildStrings => BUILD[locale];
