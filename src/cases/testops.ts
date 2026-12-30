import { all, type Case, type Picture } from './types'

// The user guide has each screen in Vietnamese and in English. All data in them is invented.
const screen = (name: string, caption: Picture['caption'], height = 897): Picture => {
  const file = (lang: string) => `/work/cases/testops-${name}-${lang}.webp`
  return {
    src: { vi: file('vi'), en: file('en'), ko: file('en') },
    width: 1400,
    height,
    caption,
  }
}

export const testops: Case = {
  context: all(
    'TestOps là ứng dụng desktop cho người kiểm thử không viết mã. Họ thao tác một lần trên trang web hoặc điện thoại, sửa lại các bước trên một bảng vẽ, chạy lại rồi đọc báo cáo. Một kịch bản có thể đi qua cả giao diện, API lẫn cơ sở dữ liệu. Cái khó nhất: một bài kiểm thử báo “đạt” sai còn tệ hơn báo lỗi, vì không ai xem lại nó nữa.',
    'TestOps is a desktop app for testers who do not write code. They go through the actions once on a web page or a phone, edit the steps on a canvas, run them again and read a report. One flow can cross the interface, the API and the database. The hardest part: a wrong “pass” is worse than a failure, because nobody looks at it again.',
    'TestOps는 코드를 쓰지 않는 테스터를 위한 데스크톱 앱입니다. 웹 페이지나 휴대폰을 한 번 조작하고, 캔버스에서 단계를 다듬은 뒤, 다시 실행해 보고서를 확인합니다. 한 시나리오가 화면, API, 데이터베이스를 모두 거칠 수 있습니다. 가장 어려운 점은 잘못된 “통과”가 실패보다 더 나쁘다는 것입니다. 아무도 다시 보지 않기 때문입니다.',
  ),
  period: all('Từ 05/2026 đến nay', '05/2026 to now', '2026년 5월부터 현재까지'),
  mine: [
    all(
      'Trình ghi thao tác trên trình duyệt: phần lớn mã hiện tại, từ nhận cú bấm, rê chuột đến điền form, cùng quy tắc loại id và tên lớp không ổn định.',
      'Browser recorder: most of the current code, covering clicks, hover and forms, plus the rules that reject unstable ids and class names.',
      '브라우저 기록기: 클릭, 호버, 양식 입력과 불안정한 id·클래스 이름을 걸러 내는 규칙까지 현재 코드의 대부분을 작성했습니다.',
    ),
    all(
      'Mảng kiểm thử Android: xem điện thoại trực tiếp, ghi thao tác, tìm phần tử, điều khiển máy và một ứng dụng phụ viết bằng Kotlin.',
      'The Android side: the live phone view, the recorder, finding elements, controlling the device, and a helper app written in Kotlin.',
      'Android 테스트: 실시간 휴대폰 화면, 기록기, 요소 찾기, 기기 제어, 그리고 Kotlin으로 만든 보조 앱.',
    ),
    all(
      'Một phần lớn của bảng vẽ và bộ chạy: vòng lặp, chạy một kịch bản trên nhiều điện thoại, vùng chặn lỗi và danh sách bước nháp sửa được trước khi nhận.',
      'A large part of the canvas and the runner: loops, one flow on several phones, error containment, and the editable draft of recorded steps.',
      '캔버스와 실행기의 상당 부분: 반복 구간, 여러 휴대폰 동시 실행, 오류 격리, 확정 전에 수정하는 단계 초안.',
    ),
  ],
  others: all(
    'Tôi không khởi tạo sản phẩm này, và đồng nghiệp viết bản đầu tiên của trình ghi trình duyệt. Đồng nghiệp cũng làm phần iPhone, kiểm thử tải, kiểm thử bảo mật, phần lớn API, cơ sở dữ liệu, đồng bộ nhóm và quản lý ca kiểm thử. Hình trực tiếp dùng máy chủ mã nguồn mở scrcpy, tôi viết phần bên ngoài nó.',
    'I did not start this product, and a colleague wrote the first version of the browser recorder. Colleagues also built the iPhone side, load and security testing, and most of the API, database, team sync and test-case management. The live picture uses the open-source scrcpy server; I wrote what surrounds it.',
    '이 제품을 처음 시작한 사람은 제가 아니며, 브라우저 기록기의 첫 버전은 동료가 만들었습니다. iPhone, 부하·보안 테스트, 그리고 API, 데이터베이스, 팀 동기화, 테스트 케이스 관리의 대부분은 동료들이 만들었습니다. 실시간 화면은 오픈소스 scrcpy 서버를 쓰며, 저는 그 바깥 부분을 작성했습니다.',
  ),
  system: {
    text: all(
      'Ứng dụng gồm giao diện React và phần lõi Go, đóng gói bằng Wails. Lõi Go điều khiển trình duyệt thật và điện thoại thật, nên nhiều lỗi khó nằm ở ranh giới giữa ứng dụng và các thiết bị đó.',
      'The app is a React interface and a Go core, packaged with Wails. The core drives real browsers and real phones, so many of the hard faults live between the app and those devices.',
      'React 화면과 Go 코어를 Wails로 묶은 앱입니다. 코어가 실제 브라우저와 휴대폰을 조작합니다. 그래서 어려운 오류가 앱과 이런 기기 사이의 경계에서 많이 생깁니다.',
    ),
    rows: [
      {
        boxes: [
          {
            name: all('Giao diện', 'Interface', '화면'),
            text: all(
              'React và TypeScript: bảng vẽ, bảng ghi, màn hình điện thoại, báo cáo.',
              'React and TypeScript: canvas, recording panels, phone screen, reports.',
              'React와 TypeScript: 캔버스, 기록 패널, 휴대폰 화면, 보고서.',
            ),
            share: 'shared',
          },
          {
            name: all('Bộ chạy trong ứng dụng', 'In-app runner', '앱 안의 실행기'),
            text: all(
              'Đi từng bước của kịch bản, chạy trọn kịch bản trên từng điện thoại.',
              'Walks through the flow, and runs the whole flow on each of several phones.',
              '시나리오를 단계별로 실행하며, 여러 휴대폰에서 각각 전체를 실행합니다.',
            ),
            share: 'shared',
          },
        ],
        link: all(
          'Wails: giao diện gọi thẳng hàm Go, Go gửi lại khung hình và các bước vừa ghi.',
          'Wails: the interface calls Go directly, and Go sends back video frames and recorded steps.',
          'Wails: 화면이 Go 함수를 직접 부르고, Go는 영상 프레임과 기록된 단계를 돌려보냅니다.',
        ),
      },
      {
        boxes: [
          {
            name: all('Trình ghi trình duyệt', 'Browser recorder', '브라우저 기록기'),
            text: all(
              'Đặt một đoạn mã vào trang thật, lọc sự kiện và chọn đường dẫn tới phần tử.',
              'Puts a script in the real page, filters events and picks a path to each element.',
              '실제 페이지에 스크립트를 넣어 이벤트를 거르고 요소 경로를 고릅니다.',
            ),
            share: 'mine',
          },
          {
            name: all('Mảng Android', 'Android side', 'Android 부분'),
            text: all(
              'Hình trực tiếp, ghi, tìm phần tử và điều khiển điện thoại qua cáp USB.',
              'Live picture, recording, finding elements and device control over USB.',
              'USB로 실시간 화면, 기록, 요소 찾기, 기기 제어를 처리합니다.',
            ),
            share: 'mine',
          },
          {
            name: all('API và dữ liệu', 'API and data', 'API와 데이터'),
            text: all(
              'Gửi yêu cầu, truy vấn và đối chiếu kết quả.',
              'Sends requests, runs queries and compares results.',
              '요청을 보내고 쿼리를 실행해 결과를 대조합니다.',
            ),
            share: 'team',
          },
        ],
        link: all(
          'Mọi thứ được lưu trên máy của tester trước, rồi mới đồng bộ.',
          'Everything is saved on the tester’s machine first and synchronised afterwards.',
          '모든 것은 먼저 테스터의 컴퓨터에 저장된 뒤 동기화됩니다.',
        ),
      },
      {
        boxes: [
          {
            name: all(
              'Dữ liệu cục bộ và đồng bộ nhóm',
              'Local data and team sync',
              '로컬 데이터와 팀 동기화',
            ),
            text: all(
              'SQLite trên máy, một tiến trình nền gửi và nhận thay đổi. Tôi sửa một số lỗi ở đây.',
              'SQLite on the machine, with a background worker that exchanges changes. I fixed some faults here.',
              '컴퓨터의 SQLite와 변경 사항을 주고받는 백그라운드 작업. 저는 일부 오류를 고쳤습니다.',
            ),
            share: 'team',
          },
        ],
      },
    ],
    areas: {
      mine: all(
        'Ghi trên trình duyệt. Android: xem trực tiếp, ghi, tìm phần tử, điều khiển máy.',
        'Browser recording. Android: live view, recording, finding elements, device control.',
        '브라우저 기록. Android 실시간 화면, 기록, 요소 찾기, 기기 제어.',
      ),
      shared: all(
        'Bảng vẽ, chạy trên trình duyệt và Android, bảng dữ liệu kiểm thử, báo cáo từng lần chạy, trợ lý AI.',
        'The canvas, running in browsers and on Android, test data tables, run reports, the AI assistant.',
        '캔버스, 브라우저와 Android 실행, 테스트 데이터 표, 실행 보고서, AI 도우미.',
      ),
      team: all(
        'iPhone, kiểm thử tải và bảo mật, đồng bộ nhóm, quản lý ca kiểm thử và lỗi, phần lớn API, cơ sở dữ liệu và cổng web.',
        'iPhone, load and security testing, team sync, test cases and defects, most of the API, database and web portals.',
        'iPhone, 부하·보안 테스트, 팀 동기화, 테스트 케이스와 결함, API·데이터베이스·웹 포털의 대부분.',
      ),
    },
  },
  tour: [
    screen(
      'canvas',
      all(
        'Bảng vẽ sau một lần chạy: bước đạt, bước bỏ qua và bước lỗi. Các ảnh lấy từ sách hướng dẫn, dùng cửa hàng mẫu.',
        'The canvas after a run: passed, skipped and failed steps. These pictures come from the user guide and show a sample shop.',
        '실행을 마친 캔버스: 통과, 건너뜀, 실패 단계. 이 화면들은 사용 안내서에서 가져온 것으로 샘플 매장을 보여 줍니다.',
      ),
    ),
    screen(
      'phone-run',
      all(
        'Kịch bản đang chạy trên điện thoại mẫu, xem trực tiếp ở bên phải.',
        'A flow running on a demo phone, shown live on the right.',
        '데모 휴대폰에서 실행 중인 시나리오. 오른쪽이 실시간 화면입니다.',
      ),
    ),
    screen(
      'database',
      all(
        'Đặt hàng qua API, rồi kiểm tra đơn đã nằm trong cơ sở dữ liệu.',
        'An order placed through the API, then checked in the database.',
        'API로 주문한 뒤 데이터베이스에 저장됐는지 확인합니다.',
      ),
    ),
    screen(
      'report',
      all(
        'Báo cáo hoàn tất của một lần chạy, trang đầu.',
        'The finished report of one run, first page.',
        '한 번의 실행에 대한 완료 보고서 첫 페이지.',
      ),
    ),
  ],
  steps: [
    {
      name: all('Ghi', 'Record', '기록'),
      text: all(
        'Tester dùng trang web thật hoặc màn hình điện thoại trực tiếp. Trình ghi lọc sự kiện và tìm phần tử người dùng muốn chạm.',
        'The tester uses the real page or a live phone screen. The recorder filters events and works out which element was meant.',
        '테스터가 실제 페이지나 실시간 휴대폰 화면을 씁니다. 기록기가 이벤트를 걸러 의도한 요소를 찾아냅니다.',
      ),
    },
    {
      name: all('Xem lại bản nháp', 'Review the draft', '초안 검토'),
      text: all(
        'Mỗi thao tác được đưa vào một danh sách nháp để tester sửa, đổi thứ tự hoặc bỏ. Có thể chèn thêm một lần kiểm tra cơ sở dữ liệu. Chưa bấm nhận thì kịch bản chưa đổi.',
        'Each action lands in a draft list to edit, reorder or remove. A database check can be added. Nothing touches the flow until it is accepted.',
        '각 동작은 수정, 순서 변경, 삭제가 가능한 초안 목록에 쌓입니다. 데이터베이스 확인도 추가할 수 있으며, 수락하기 전에는 시나리오가 바뀌지 않습니다.',
      ),
    },
    {
      name: all('Sắp xếp', 'Arrange', '배치'),
      text: all(
        'Các bước thành nút trên bảng vẽ. Tester nối chúng, thêm điều kiện và đánh dấu vòng lặp.',
        'Steps become nodes on a canvas. The tester connects them, adds conditions and marks loops.',
        '단계가 캔버스의 노드가 됩니다. 테스터가 연결하고 조건과 반복 구간을 추가합니다.',
      ),
    },
    {
      name: all('Chạy', 'Run', '실행'),
      text: all(
        'Kịch bản chạy trên trình duyệt hoặc trên nhiều điện thoại cùng lúc, mỗi máy một báo cáo.',
        'The flow runs in a browser or on several phones at once, with one report per device.',
        '시나리오를 브라우저에서 실행하거나 여러 휴대폰에서 동시에 실행하고, 기기마다 보고서를 만듭니다.',
      ),
    },
    {
      name: all('Đối chiếu', 'Compare', '대조'),
      text: all(
        'Điểm kiểm tra lấy giá trị từ phản hồi API hoặc cơ sở dữ liệu rồi so với giá trị mong đợi.',
        'A checkpoint takes a value from an API response or the database and compares it with the expected one.',
        '체크포인트가 API 응답이나 데이터베이스에서 값을 가져와 기대값과 비교합니다.',
      ),
    },
  ],
  decisions: [
    {
      part: all(
        'Ghi đúng điều người dùng làm',
        'Record what the person really did',
        '사용자가 한 일을 그대로 기록하기',
      ),
      title: all(
        'Trình ghi không được tự bịa ra cú bấm',
        'The recorder must not invent clicks',
        '하지 않은 클릭을 기록기가 지어내서는 안 됩니다',
      ),
      hard: all(
        'Tester cuộn trang rồi thấy những bước bấm mình chưa từng làm. Có bốn luồng xử lý cùng ghi được cú bấm, nhưng chỉ một luồng kiểm tra xem phần tử đó có phải thứ để bấm hay không. Bốn lần sửa trước chỉ chữa được triệu chứng.',
        'Testers scrolled a page and found click steps they never made. Four code paths could record a click, but only one checked whether the element was worth clicking. Four earlier fixes had only treated symptoms.',
        '테스터가 페이지를 스크롤했을 뿐인데 하지도 않은 클릭 단계가 생겼습니다. 클릭을 기록하는 코드 경로가 네 개였지만 클릭할 만한 요소인지 확인하는 곳은 하나뿐이었습니다. 앞선 네 번의 수정은 증상만 다뤘습니다.',
      ),
      did: all(
        'Tôi viết bài kiểm thử tái hiện lỗi trước, rồi gom quyết định vào một hàm để cả bốn luồng cùng dùng. Câu trả lời được lấy ngay lúc nhấn xuống, vì phần tử có thể biến mất trước khi cần tới nó.',
        'I first wrote a test that reproduced the fault, then moved the decision into one function used by every path. The answer is taken at the moment of the press, because the element may be gone by the time it is needed.',
        '먼저 오류를 재현하는 테스트를 작성하고, 클릭 여부 판단을 함수 하나로 모아 모든 경로가 함께 쓰게 했습니다. 나중에는 요소가 이미 사라졌을 수 있으므로, 판단은 누르는 순간에 미리 해 둡니다.',
      ),
      cost: all(
        'Phần tử có phản ứng khi bấm nhưng không có dấu hiệu gì nhìn thấy được sẽ không được ghi tự động. Tester phải thêm bước đó bằng tay.',
        'An element that reacts to clicks but shows no visible sign of it is not recorded. The tester adds that step by hand.',
        '클릭에 반응하지만 겉으로 드러나는 표시가 없는 요소는 기록되지 않아 테스터가 직접 추가해야 합니다.',
      ),
      table: {
        head: [
          all('Người dùng làm', 'What the person does', '사용자의 동작'),
          all('Dễ bị ghi thành', 'What could be recorded', '잘못 기록될 위험'),
          all('Trình ghi hiện nay', 'What is recorded now', '현재 기록'),
        ],
        rows: [
          [
            all(
              'Cuộn trang, con trỏ đang ở trên một mục',
              'Scrolls with the pointer over an item',
              '항목 위에 커서를 둔 채 스크롤',
            ),
            all('Một cú bấm không có thật', 'A click that never happened', '없던 클릭'),
            all('Không ghi cú bấm', 'No click', '클릭 없음'),
          ],
          [
            all(
              'Chọn một mục, danh sách đóng ngay',
              'Picks an item and the list closes at once',
              '항목을 고르자 목록이 바로 닫힘',
            ),
            all(
              'Mất bước, vì mục đã biến mất',
              'Nothing, because the item is gone',
              '항목이 사라져 단계 누락',
            ),
            all('Đúng mục đã chọn', 'The item that was picked', '고른 항목 그대로'),
          ],
          [
            all(
              'Chạm nhanh hai lần trên điện thoại',
              'Taps twice quickly on a phone',
              '휴대폰에서 빠르게 두 번 터치',
            ),
            all(
              'Hai bước bị đảo thứ tự',
              'Two steps in the wrong order',
              '두 단계의 순서가 뒤바뀜',
            ),
            all('Đúng thứ tự', 'The real order', '실제 순서'),
          ],
        ],
      },
    },
    {
      title: all(
        'Tìm lại đúng phần tử sau khi tải lại trang',
        'Finding the same element after a reload',
        '새로고침 뒤에도 같은 요소 찾기',
      ),
      hard: all(
        'Bài vừa ghi có thể hỏng ngay sau khi tải lại trang dù trang trông y hệt. Nhiều framework tạo id mới sau mỗi lần tải, mà trình ghi lại ưu tiên id. Với nhóm nút chọn, nó chỉ ghi tên chung nên lúc chạy lại chọn nhầm nút đầu tiên.',
        'A recorded test could fail as soon as the page was reloaded, although it looked the same. Many frameworks create new ids on every load, and the recorder preferred ids. In a radio group it stored only the shared name, so replay picked the first option.',
        '페이지는 똑같아 보이는데 새로고침만 해도 기록한 테스트가 실패할 수 있었습니다. 많은 프레임워크가 불러올 때마다 새 id를 만드는데 기록기는 id를 우선했습니다. 라디오 그룹에서는 공통 이름만 저장해 재생할 때 첫 번째 항목을 골랐습니다.',
      ),
      did: all(
        'Id và tên lớp sinh ngẫu nhiên bị loại. Nếu đường dẫn khớp nhiều phần tử, trình ghi leo dần lên phần tử cha, tối đa mười cấp, để tìm đường dẫn chỉ khớp một. Nút chọn và ô đánh dấu có kèm giá trị.',
        'Generated ids and random class names are rejected. If a path matches several elements, the recorder climbs to parent elements, up to ten levels, looking for a path that matches only one. Radio buttons and checkboxes include their value.',
        '자동 생성된 id와 무작위 클래스 이름은 제외합니다. 경로가 여러 요소와 맞으면 하나만 맞는 경로를 찾아 부모 요소로 최대 열 단계까지 올라갑니다. 라디오와 체크박스는 값도 포함합니다.',
      ),
      cost: all(
        'Đây chỉ là nhận dạng theo mẫu, không bảo đảm đúng tuyệt đối. Quy tắc cố ý chặt nên đôi khi đường dẫn dài hơn cần thiết.',
        'This is pattern matching, not proof. The rules are strict on purpose, so a path is sometimes longer than it needs to be.',
        '이는 증명이 아니라 패턴 판별입니다. 일부러 엄격하게 정해 경로가 필요 이상으로 길어질 때가 있습니다.',
      ),
      picture: screen(
        'record',
        all(
          'Các bước vừa ghi nằm chờ duyệt ở bên phải. Mật khẩu đã gõ không được ghi lại.',
          'Recorded steps wait for review on the right. The typed password was not recorded.',
          '오른쪽에서 검토를 기다리는 단계들. 입력한 비밀번호는 기록되지 않습니다.',
        ),
        1186,
      ),
    },
    {
      part: all('Làm việc với điện thoại thật', 'Working with real phones', '실제 휴대폰 다루기'),
      title: all(
        'Chạm ứng dụng này, ghi thành ứng dụng khác',
        'Tap one app, record another',
        '이 앱을 눌렀는데 다른 앱으로 기록되는 문제',
      ),
      hard: all(
        'Hình trực tiếp rộng 640 điểm ảnh, còn giao diện thật của điện thoại rộng 1080 điểm ảnh. Vị trí chạm được dùng mà không quy đổi nên lệch khoảng 1,69 lần. Không có gì báo lỗi: bước ghi hợp lệ, chỉ là sai. Bài kiểm thử nào cũng dùng hai kích thước bằng nhau nên không bài nào phát hiện.',
        'The live picture was 640 pixels wide while the phone’s real interface was 1080. Tap positions were used without conversion, about 1.69 times off. Nothing crashed: the step was valid, just wrong. No test caught it, because every test used matching sizes.',
        '실시간 화면의 폭은 640픽셀, 휴대폰의 실제 화면은 1080픽셀이었습니다. 터치 위치를 변환하지 않고 써서 약 1.69배 어긋났습니다. 오류 메시지는 없었습니다. 단계는 형식상 유효했지만 내용이 틀렸습니다. 모든 테스트가 두 크기를 똑같이 설정해 어떤 테스트도 잡아내지 못했습니다.',
      ),
      did: all(
        'Mỗi điểm chạm giờ luôn đi kèm kích thước khung hình của nó, và TypeScript báo lỗi nếu chỉ truyền cặp x, y mà không kèm kích thước. Việc quy đổi nằm ở đúng một nơi. Khi không xác định được phần tử, trình ghi không lưu bước mà nói cho tester biết.',
        'Every point now travels with the size of the frame it came from, and TypeScript refuses a bare x, y pair. Conversion happens in exactly one place. When the element cannot be identified, the recorder saves nothing and tells the tester.',
        '이제 모든 좌표는 원래 프레임의 크기와 함께 움직이고 TypeScript가 크기 없는 x, y를 거부합니다. 변환은 한 곳에서만 합니다. 요소를 알 수 없으면 단계를 저장하지 않고 테스터에게 알립니다.',
      ),
      cost: all(
        'Một số cú chạm bị từ chối và tester phải chọn phần tử khác. Từ chối rõ ràng vẫn tốt hơn lưu một bước sai.',
        'Some taps are refused and the tester has to choose another element. A clear refusal beats a wrong step.',
        '일부 터치는 거부되어 다른 요소를 골라야 합니다. 틀린 단계를 저장하는 것보다 분명히 거절하는 편이 낫습니다.',
      ),
      picture: screen(
        'phone',
        all(
          'Điện thoại mẫu: chạm trên màn hình trực tiếp ở bên trái, từng bước hiện ra ở bên phải.',
          'A demo phone: taps on the live screen on the left become steps on the right.',
          '데모 휴대폰: 왼쪽 실시간 화면을 누르면 오른쪽에 단계가 쌓입니다.',
        ),
        1157,
      ),
    },
    {
      title: all(
        'Hỏi điện thoại vừa chạm vào đâu, đừng đoán từ ảnh cũ',
        'Ask the phone what was touched, do not guess from an old picture',
        '오래된 화면으로 짐작하지 말고 휴대폰에 묻기',
      ),
      hard: all(
        'Để gọi tên nút vừa chạm, trình ghi dựa vào bản chụp cấu trúc màn hình lấy trước đó. Cú chạm đầu tiên bị khớp với trang đang tải dở, nên nút Đăng nhập được ghi thành một khung phủ kín màn hình. Bản chụp chuẩn cũng chỉ thấy một cửa sổ, nên hộp thoại của hệ thống là vô hình.',
        'To name a tapped button, the recorder used a snapshot of the screen structure taken earlier. The first tap was matched against a page that was still loading, so a Sign in button was recorded as a container covering the whole screen. The standard snapshot also sees one window only, so system pop-ups were invisible.',
        '누른 버튼의 이름을 찾을 때 기록기는 미리 떠 둔 화면 구조를 썼습니다. 첫 터치가 아직 불러오는 중인 화면과 맞춰져 로그인 버튼이 화면 전체를 덮는 컨테이너로 기록됐습니다. 표준 방식은 창 하나만 보므로 시스템 팝업도 보이지 않았습니다.',
      ),
      did: all(
        'Tôi viết một ứng dụng Android nhỏ bằng Kotlin, dựa trên dịch vụ trợ năng. Mỗi khi có thao tác, nó gửi cấu trúc màn hình đúng lúc đó. Trình ghi thử nó trước và cho 1,5 giây để chứng tỏ là dùng được. Không được thì cách cũ vẫn chạy như trước.',
        'I wrote a small Android helper in Kotlin on top of the accessibility service. It sends the screen structure at the moment something happens. The recorder tries it first and gives it 1.5 seconds to prove it works; otherwise the old way carries on unchanged.',
        '접근성 서비스를 바탕으로 작은 Android 보조 앱을 Kotlin으로 만들었습니다. 동작이 일어나는 순간의 화면 구조를 보냅니다. 기록기는 이것을 먼저 시도하고 1.5초 안에 작동이 확인되지 않으면 기존 방식을 그대로 씁니다.',
      ),
      cost: all(
        'Phải cài thêm một ứng dụng, mà quyền trợ năng thì rất mạnh. Vì vậy có màn hình xin phép nói rõ nó đọc gì, ứng dụng không có quyền Internet và chỉ gửi độ dài mật khẩu. Hiện nó dùng khi ghi, chưa dùng khi chạy lại.',
        'One more app has to be installed, and accessibility access is powerful. So a consent screen says what is read, the helper has no internet permission, and it sends only the length of a password. It is used for recording, not yet for replay.',
        '앱을 하나 더 설치해야 하고 접근성 권한은 강력합니다. 그래서 무엇을 읽는지 동의 화면에서 설명하고, 보조 앱에는 인터넷 권한이 없으며, 비밀번호는 길이만 보냅니다. 지금은 기록할 때만 쓰고 재생에는 아직 쓰지 않습니다.',
      ),
    },
    {
      title: all(
        'Chỉ báo “đang phát” khi đã vẽ được hình',
        '“Live” only once a picture has been drawn',
        '화면이 실제로 그려진 뒤에만 “실시간”',
      ),
      hard: all(
        'Ô xem điện thoại có thể đen thui mà vẫn ghi “đang phát trực tiếp”, vì trạng thái đó chỉ có nghĩa là đã kết nối. Cảnh báo cũ đếm gói dữ liệu và chờ đủ 60 gói. Nhưng màn hình đứng yên thì gần như không gửi gì: một máy ảo chỉ gửi 12 đến 34 gói cả phiên, nên cảnh báo không bao giờ bật.',
        'The phone view could be a black box labelled “streaming live”, because the status only meant that a connection was open. The old warning counted packets and waited for 60. A still screen sends almost nothing: one emulator sent 12 to 34 packets in a whole session, so the warning could never fire.',
        '화면이 까만데도 “실시간 재생 중”이라고 나올 수 있었습니다. 연결됐다는 뜻일 뿐이었기 때문입니다. 예전 경고는 패킷 60개를 기다렸지만, 멈춰 있는 화면은 거의 아무것도 보내지 않습니다. 한 에뮬레이터는 세션 내내 12~34개만 보내 경고가 뜰 수 없었습니다.',
      ),
      did: all(
        'Ứng dụng chỉ báo “đang phát” sau khi một khung hình thật sự được vẽ. Các ngưỡng chuyển sang đo bằng thời gian: 12 giây không nhận được dữ liệu hình, 5 giây chưa có khung hình đầu tiên hoàn chỉnh, 2,5 giây bộ giải mã không trả gì. Mỗi trường hợp có một thông báo riêng.',
        'The app now says “streaming” only after a frame was really drawn. The limits measure time instead: 12 seconds without video, 5 seconds without a complete first frame, 2.5 seconds with nothing from the decoder. Each case has its own message.',
        '이제 프레임이 실제로 그려진 뒤에만 “재생 중”이라고 표시합니다. 기준은 시간으로 바꿨습니다. 영상 데이터 없음 12초, 첫 프레임 미완성 5초, 디코더 무응답 2.5초이며 각각 다른 메시지를 보여 줍니다.',
      ),
      cost: all(
        'Màn hình đứng yên là chuyện bình thường, nên im lặng chỉ được phép là cảnh báo, không được tự ngắt phiên. Đổi lại có thêm nhiều trạng thái phải xóa đúng lúc khi hình trở lại.',
        'A still screen is normal, so silence may only warn and never end the session. In exchange there are more states to clear correctly when the picture returns.',
        '멈춘 화면은 정상이므로 데이터가 오지 않아도 경고만 해야 하며 세션을 끊어서는 안 됩니다. 대신 화면이 돌아왔을 때 제대로 지워야 할 상태가 늘었습니다.',
      ),
    },
    {
      title: all(
        'Một kịch bản, nhiều điện thoại, và bằng chứng chúng chạy cùng lúc',
        'One flow, several phones, and proof that they ran together',
        '시나리오 하나, 휴대폰 여러 대, 그리고 동시에 실행됐다는 증거',
      ),
      hard: all(
        'Dùng chung biến thì dữ liệu các máy lẫn vào nhau, một máy tuột cáp có thể làm hỏng cả lượt chạy. Nhật ký gộp lại trông y hệt nhau dù các máy chạy song song hay lần lượt, và đã có người dùng hỏi đúng câu đó.',
        'Shared variables would mix the phones’ data, and one unplugged phone could spoil the whole run. The combined log looks the same whether phones run together or take turns, and a user asked exactly that.',
        '변수를 공유하면 휴대폰끼리 데이터가 섞이고, 한 대가 빠지면 전체 실행을 망칠 수 있습니다. 합친 로그는 동시에 돌든 차례로 돌든 똑같아 보이는데, 실제로 한 사용자가 바로 그 점을 물었습니다.',
      ),
      did: all(
        'Mỗi máy có bộ chạy, biến và báo cáo riêng, và phải được giữ chỗ trước khi dùng. Các máy chờ nhau trước mỗi bước, tối đa 30 giây. Cuối lượt chạy có một dòng đo được: tổng thời gian của các máy so với thời gian thật.',
        'Each phone has its own runner, variables and report, and is reserved before use. Phones wait for each other before every step, for at most 30 seconds. Each run ends with a measured line: the sum of the phones’ times against the real time.',
        '휴대폰마다 실행기, 변수, 보고서가 따로 있고 사용 전에 예약합니다. 단계마다 서로를 최대 30초까지 기다립니다. 실행이 끝나면 각 휴대폰 시간의 합과 실제 걸린 시간을 재어 보여 줍니다.',
      ),
      cost: all(
        'Chờ nhau nghĩa là cả lượt chạy chậm theo máy chậm nhất, nên có thể tắt. Mặc định chạy tối đa bốn máy cùng lúc để không làm quá tải máy tính của tester.',
        'Waiting makes the run as slow as the slowest phone, so it can be switched off. At most four phones run at once by default, to spare the tester’s computer.',
        '서로 기다리면 가장 느린 휴대폰에 맞춰지므로 끌 수 있습니다. 테스터의 컴퓨터를 위해 기본값은 최대 네 대 동시 실행입니다.',
      ),
      table: {
        head: [
          all('Chuyện xảy ra với một máy', 'What happens to one phone', '한 대에 일어난 일'),
          all('Báo cáo ghi', 'The report says', '보고서 표시'),
          all('Các máy khác', 'The other phones', '다른 휴대폰'),
        ],
        rows: [
          [
            all('Tuột cáp giữa chừng', 'Unplugged half way', '도중에 연결이 끊김'),
            all(
              'Bước bị mất kết nối báo lỗi, các bước sau không bao giờ bị tính là đạt',
              'The step that lost the phone fails; later steps are never counted as passed',
              '연결이 끊긴 단계는 실패로 표시되고, 이후 단계는 통과로 세지 않음',
            ),
            all('Chạy tiếp', 'Carry on', '계속 실행'),
          ],
          [
            all('Đang bận với lượt chạy khác', 'Busy with another run', '다른 실행에 사용 중'),
            all(
              'Máy này chưa chạy bước nào',
              'This phone did not run any step',
              '이 휴대폰은 한 단계도 실행하지 않음',
            ),
            all('Vẫn chạy bình thường', 'Run as usual', '정상 실행'),
          ],
          [
            all(
              'Chậm quá 30 giây ở một bước',
              'More than 30 seconds late at a step',
              '한 단계에서 30초 넘게 늦음',
            ),
            all(
              'Nhật ký nói rõ là hết giờ chờ',
              'The log says that the wait ran out',
              '대기 시간이 끝났다고 로그에 기록',
            ),
            all('Chạy tiếp bước đó', 'Go ahead with that step', '그 단계를 먼저 진행'),
          ],
        ],
      },
    },
    {
      part: all('Kết quả phải đáng tin', 'Results that can be trusted', '믿을 수 있는 결과'),
      title: all(
        'Bước báo xanh phải thú nhận khi chẳng có gì thay đổi',
        'A green step must admit that nothing moved',
        '초록색 단계도 변화가 없었다면 밝혀야 합니다',
      ),
      hard: all(
        'Lệnh chạm của điện thoại báo thành công ngay khi nhận được cú chạm, chứ không phải khi có chuyện gì xảy ra. Thanh trượt vẫn ở số 0, danh sách không cuộn, hộp thoại không mở, mà cả ba bước đều được báo là đạt.',
        'The phone’s tap command reports success once the touch is accepted, not once something happens. A slider stayed at 0, a list never scrolled, a dialog never opened, and all three steps were reported as passed.',
        '휴대폰의 터치 명령은 무언가 일어났을 때가 아니라 터치를 받은 순간 성공이라고 답합니다. 슬라이더는 0에 머물고 목록은 움직이지 않고 대화상자도 열리지 않았는데 세 단계 모두 통과로 보고됐습니다.',
      ),
      did: all(
        'Bộ chạy so màn hình trước và sau mỗi lần chạm, vuốt hay nhấn giữ. Có ba câu trả lời: có đổi, không đổi, không biết. “Không đổi” không làm bước bị trượt mà thành lời cảnh báo đi theo vào nhật ký và báo cáo.',
        'The runner compares the screen before and after each tap, swipe or long press. There are three answers: changed, unchanged, unknown. “Unchanged” does not fail the step; it travels as a warning into the log and the report.',
        '실행기는 터치, 스와이프, 길게 누르기 전후의 화면을 비교합니다. 답은 셋입니다: 바뀜, 그대로, 알 수 없음. “그대로”는 실패가 아니라 경고로 로그와 보고서에 남습니다.',
      ),
      cost: all(
        'Mỗi lần so phải đọc lại màn hình, đo được khoảng 2,7 giây trên một máy thật. Và con người vẫn phải đọc lời cảnh báo.',
        'Every comparison reads the screen again, which took about 2.7 seconds on one real phone. And a person still has to read the warning.',
        '비교할 때마다 화면을 다시 읽어야 하며 실제 휴대폰 한 대에서 약 2.7초가 걸렸습니다. 경고를 읽는 일은 여전히 사람의 몫입니다.',
      ),
      table: {
        head: [
          all('Sau cú chạm', 'After the tap', '터치한 뒤'),
          all('Vì sao không gộp làm một', 'Why it is kept apart', '따로 구분하는 이유'),
          all('Tester thấy', 'The tester sees', '테스터가 보는 결과'),
        ],
        rows: [
          [
            all('Màn hình có đổi', 'The screen changed', '화면이 바뀜'),
            all(
              'Có dấu hiệu cú chạm có tác dụng',
              'There is a sign that the tap did something',
              '터치가 효과를 냈다는 신호',
            ),
            all('Đạt', 'Passed', '통과'),
          ],
          [
            all('Không đổi gì', 'Nothing changed', '변화 없음'),
            all(
              'Có khi vẫn đúng: chạm vào thẻ đang mở sẵn',
              'Can be right: tapping a tab that is already open',
              '맞을 수도 있음: 이미 열린 탭을 누른 경우',
            ),
            all('Đạt, kèm cảnh báo', 'Passed, with a warning', '통과, 경고 포함'),
          ],
          [
            all('Không so được', 'Could not compare', '비교 불가'),
            all(
              '“Không kiểm tra được” khác với “đã kiểm tra”',
              '“Could not check” is not “checked”',
              '“확인하지 못함”은 “확인함”과 다름',
            ),
            all('Ghi rõ là không biết', 'Marked as unknown', '알 수 없음으로 표시'),
          ],
        ],
      },
    },
    {
      title: all(
        'Cùng một cú vuốt phải dừng ở cùng một chỗ',
        'The same swipe must end at the same place',
        '같은 스와이프는 같은 곳에서 끝나야 합니다',
      ),
      hard: all(
        'Cùng một kịch bản, thanh trượt dừng ở 51 trên máy ảo này và 50 trên máy ảo kia. Tôi nghi kích thước màn hình trước, nhưng hai máy giống hệt nhau. Lặp lại tám lần trên cùng một máy, kết quả vẫn lệch.',
        'One flow left a slider at 51 on one emulator and 50 on another. I first suspected the screen size, but both were identical. Repeated eight times on one single device, the result still wandered.',
        '같은 시나리오인데 슬라이더가 한 에뮬레이터에서는 51, 다른 에뮬레이터에서는 50에서 멈췄습니다. 화면 크기를 의심했지만 둘은 똑같았습니다. 한 기기에서 여덟 번 반복해도 결과가 흔들렸습니다.',
      ),
      did: all(
        'Lệnh vuốt chuẩn không hứa rằng ứng dụng nhận được điểm cuối. Tôi thay bằng chuỗi sự kiện rõ ràng: nhấn xuống, ba lần di chuyển, giữ 150 mili giây, một lần nữa tới đúng điểm cuối rồi nhấc lên. Bản đúng này còn nhanh hơn lệnh cũ.',
        'The standard swipe does not promise that the app receives the last point. I replaced it with explicit events: press, three moves, a 150 ms hold, one more move to the exact end, release. The correct version also turned out faster than the old command.',
        '표준 스와이프는 앱이 마지막 지점을 받는다고 보장하지 않습니다. 그래서 누르기, 세 번 이동, 150ms 유지, 정확한 끝점으로 한 번 더 이동, 떼기로 이벤트를 직접 보냅니다. 정확한 쪽이 기존 명령보다 오히려 빨랐습니다.',
      ),
      cost: all(
        'Cuộn danh sách vẫn dùng lệnh cũ vì nó cần quán tính. Android đời cũ không có lệnh mới nên cũng dùng cách cũ. Số đo là mẫu nhỏ trên máy ảo.',
        'Scrolling a list keeps the old command because it needs momentum. Older Android versions lack the new one and use the old way too. The measurements are small samples on an emulator.',
        '목록 스크롤은 관성이 필요해 기존 명령을 씁니다. 구형 Android에는 새 명령이 없어 역시 기존 방식을 씁니다. 측정값은 에뮬레이터에서 소규모로 잰 결과입니다.',
      ),
      runs: {
        caption: all(
          'Vị trí thanh trượt sau từng lần vuốt giống hệt nhau trên cùng một máy ảo. Cột vẽ từ mức 44, không phải từ 0.',
          'Where the slider stopped after each identical swipe on one emulator. The bars start at 44, not at 0.',
          '한 에뮬레이터에서 똑같이 스와이프할 때마다 슬라이더가 멈춘 위치. 막대는 0이 아니라 44에서 시작합니다.',
        ),
        scale: [44, 50],
        rows: [
          {
            name: all('Lệnh vuốt chuẩn', 'Standard swipe', '표준 스와이프'),
            values: [50, 50, 47, 45, 50, 50, 49, 50],
          },
          {
            name: all('Chuỗi sự kiện rõ ràng', 'Explicit events', '직접 보낸 이벤트'),
            values: [50, 50, 50, 50, 50],
          },
        ],
      },
    },
    {
      title: all(
        'Ảnh chụp lỗi không được khoanh nhầm chỗ',
        'A failure picture must never point at the wrong thing',
        '실패 화면이 엉뚱한 곳을 가리켜서는 안 됩니다',
      ),
      hard: all(
        'Bước lỗi trên trình duyệt đã có sẵn ảnh chụp, nhưng ảnh không cho tester biết phải nhìn vào đâu. Còn khoanh lệch sang bên cạnh thì tệ hơn là không khoanh.',
        'A failed browser step already came with a picture, but the picture did not say where to look. And a frame drawn beside the element is worse than none.',
        '실패한 브라우저 단계에는 이미 화면 캡처가 있었지만, 어디를 봐야 할지는 알려 주지 않았습니다. 그렇다고 옆자리를 잘못 표시하면 표시하지 않느니만 못합니다.',
      ),
      did: all(
        'Phần tử được đo vị trí trước và sau khi chụp. Nếu nó xê dịch quá 2 điểm ảnh, ứng dụng thử lại một lần, vẫn không được thì đưa ảnh kèm lý do thay vì khung khoanh. Khung được lưu riêng để ảnh gốc còn nguyên.',
        'The element is measured before and after the picture. If it moved more than 2 pixels, the app tries once more; if it still moves, the picture is shown with a reason instead of a frame. The frame is stored separately, so the original stays clean.',
        '화면을 찍기 전후로 요소의 위치를 잽니다. 2픽셀 넘게 움직였으면 한 번 더 시도하고, 그래도 안 되면 표시 대신 이유를 함께 보여 줍니다. 표시는 따로 저장해 원본 화면은 그대로 둡니다.',
      ),
      cost: all(
        'Chụp và đo phải gói gọn trong 3 giây, nên trang phản hồi chậm có thể chỉ có ảnh mà không có khung. Phần này mới viết xong cuối tháng 12/2026, chưa phát hành.',
        'The picture and the measuring share a 3-second limit, so a slow page may get a picture without a frame. This part was finished at the end of December 2026 and is not released yet.',
        '캡처와 측정을 합쳐 3초 안에 끝내야 하므로 느린 페이지에서는 표시 없이 화면만 남을 수 있습니다. 2026년 12월 말에 완성했으며 아직 출시 전입니다.',
      ),
    },
    {
      part: all(
        'Không để mất phần việc tester đã làm',
        'Never lose the tester’s work',
        '테스터의 작업을 잃지 않기',
      ),
      title: all(
        'Một ô nhỏ bị lỗi không được làm mất kịch bản đang viết',
        'A crash in one panel must not cost unsaved work',
        '작은 패널 하나의 오류로 작업을 잃지 않게',
      ),
      hard: all(
        'Một lỗi hiển thị trong ô điện thoại nhỏ làm cả ứng dụng trắng màn hình, trong khi tester có thể đang mở một kịch bản dài chưa lưu.',
        'A rendering error in one small phone panel turned the whole app white, while a tester could have a long unsaved flow open.',
        '작은 휴대폰 패널의 렌더링 오류 하나로 앱 전체가 하얗게 됐습니다. 테스터가 저장하지 않은 긴 시나리오를 열어 두었을 수도 있는데 말입니다.',
      ),
      did: all(
        'Tôi đặt vùng chặn lỗi ở sáu chỗ được chọn. Chỗ quan trọng nhất nằm ngay bên trong thành phần giữ dữ liệu bảng vẽ: trình sửa có hỏng thì dữ liệu vẫn còn, bấm thử lại là thấy nguyên các bước và vị trí.',
        'I placed error boundaries at six chosen points. The one that matters most sits just inside the component that owns the canvas data: if the editor crashes, the data survives, and Retry brings back the same steps and positions.',
        '선별한 여섯 곳에 오류 경계를 두었습니다. 가장 중요한 것은 캔버스 데이터를 가진 컴포넌트 바로 안쪽입니다. 편집기가 멈춰도 데이터는 남고, 다시 시도하면 단계와 위치가 그대로 돌아옵니다.',
      ),
      cost: all(
        'Cách này chỉ bảo vệ khỏi lỗi hiển thị. Các bước vừa ghi mà chưa bấm nhận nằm bên trong trình sửa nên vẫn mất nếu trình sửa hỏng.',
        'It protects against rendering errors only. Recorded steps that were not accepted yet live inside the editor, so a crash there still loses them.',
        '렌더링 오류만 막아 줍니다. 아직 수락하지 않은 기록 단계는 편집기 안에 있어 편집기가 멈추면 사라집니다.',
      ),
    },
    {
      title: all(
        'Không bỏ sót thay đổi của đồng đội khi áp dụng không thành công',
        'Never skip a teammate’s change that failed to apply',
        '적용에 실패한 동료의 변경 사항을 건너뛰지 않기',
      ),
      hard: all(
        'Mỗi máy hỏi máy chủ những thay đổi kể từ vị trí lần trước. Nếu một thay đổi không áp dụng được, ứng dụng chỉ ghi nhật ký rồi đi tiếp, nên thay đổi đó mất vĩnh viễn trên máy ấy.',
        'Each machine asks the server for changes since its last position. If one failed to apply, the app only logged it and moved on, so that change was lost on that machine for good.',
        '각 컴퓨터는 지난 위치 이후의 변경 사항을 서버에 묻습니다. 하나가 적용에 실패하면 로그만 남기고 넘어가서 그 변경 사항은 그 컴퓨터에서 영영 사라졌습니다.',
      ),
      did: all(
        'Tôi sửa để vị trí chỉ tiến tới chỗ đã thật sự áp dụng xong. Thêm một tín hiệu WebSocket chỉ nói “có thay đổi, hãy đi lấy”, nên vẫn chỉ có một đường duy nhất ghi dữ liệu. Mất kết nối thì chậm hơn chứ không sai.',
        'I changed it so that the position moves only as far as changes were really applied. I also added a WebSocket signal that says only “something changed, go and fetch”, so a single path still writes data. A lost connection costs speed, not correctness.',
        '실제로 적용된 곳까지만 위치가 나아가도록 고쳤습니다. 또 “바뀐 것이 있으니 가져가라”고만 알리는 WebSocket 신호를 더했습니다. 데이터를 쓰는 길은 여전히 하나라서 연결이 끊겨도 느려질 뿐 틀리지 않습니다.',
      ),
      cost: all(
        'Với cách của tôi, một thay đổi hỏng vĩnh viễn sẽ chặn mọi thứ phía sau. Đồng nghiệp sau đó bổ sung khu cách ly để phần còn lại vẫn chạy tiếp.',
        'In my version one permanently broken change would hold back everything behind it. Colleagues later added a quarantine, so the rest continues.',
        '제 방식에서는 영구히 깨진 변경 하나가 뒤의 모든 것을 막습니다. 이후 동료들이 격리 기능을 더해 나머지는 계속 진행됩니다.',
      ),
    },
  ],
  results: [
    all(
      'Trình ghi trên trình duyệt có 133 bài kiểm thử tự động, nhiều bài điều khiển trình duyệt thật. Mảng Android có 876 bài viết bằng Go, trong đó tôi viết 803.',
      'The browser recorder has 133 automated tests, many of which drive a real browser. The Android side has 876 Go tests, 803 of them mine.',
      '브라우저 기록기에는 자동 테스트 133개가 있고 상당수가 실제 브라우저를 조작합니다. Android 쪽 Go 테스트 876개 중 803개를 제가 작성했습니다.',
    ),
    all(
      'Lỗi kết nối chập chờn khi xem điện thoại trực tiếp được sửa tận gốc: bật, tắt rồi bật lại thật nhanh đạt 30 trên 30 lần trên hai điện thoại thật. Kết nối lại cực nhanh vẫn có thể hỏng ở phía điện thoại, nhưng giờ có báo lỗi rõ ràng.',
      'An intermittent connection fault in the live phone view was fixed at its root: a fast start, stop, start passed 30 out of 30 times on two real phones. An extremely fast reconnect can still fail on the phone’s side, but it now shows a clear error.',
      '실시간 휴대폰 화면의 간헐적 연결 오류를 근본 원인에서 고쳤습니다. 빠르게 켜고 끄고 다시 켜는 시험이 실제 휴대폰 두 대에서 30번 중 30번 성공했습니다. 아주 빠르게 다시 연결하면 휴대폰 쪽에서 실패할 수 있지만, 이제는 분명한 오류를 보여 줍니다.',
    ),
    all(
      'Tester có 38 loại thao tác trên trình duyệt và 23 loại trên điện thoại để ghép thành kịch bản, công sức chung của cả nhóm.',
      'Testers can build flows from 38 browser actions and 23 phone actions, the work of the whole team.',
      '테스터는 브라우저 동작 38가지와 휴대폰 동작 23가지로 시나리오를 만들 수 있습니다. 팀 전체가 함께 만든 결과입니다.',
    ),
    all(
      'Ghi thao tác rê chuột không cần phím tắt nữa: chỉ cần dừng con trỏ trên phần tử có dấu hiệu tương tác, như nút bấm hoặc mục đổi màu khi rê chuột.',
      'Recording a hover no longer needs a keyboard shortcut: resting the pointer on something that looks interactive, such as a button or an item with a hover style, is enough.',
      '호버를 기록할 때 단축키가 필요 없습니다. 버튼이나 호버 스타일이 있는 항목처럼 반응하는 요소 위에 커서를 잠시 두면 됩니다.',
    ),
    all(
      'Dữ liệu cục bộ bị thất lạc có thể khôi phục được, và tester xem trước dữ liệu nào sẽ chuyển về đâu rồi mới xác nhận.',
      'Stranded local records can be recovered, and testers see what will move where before they confirm.',
      '소속 워크스페이스가 없어져 보이지 않게 된 로컬 데이터를 복구할 수 있으며, 테스터는 무엇이 어디로 옮겨질지 미리 확인한 뒤 실행합니다.',
    ),
  ],
  next: all(
    'Cùng một kịch bản chạy được trên hai engine, một viết bằng TypeScript, một bằng Go, nên nhiều lỗi phải sửa hai lần. Tôi muốn thu hẹp phần trùng đó và chia nhỏ các tệp ghi thao tác đã quá dài.',
    'The same flow can run on two engines, one in TypeScript and one in Go, so many fixes have to be made twice. I would shrink that overlap and split the recorder files, which have grown too long.',
    '같은 시나리오가 TypeScript와 Go로 된 두 엔진에서 실행되어 많은 수정을 두 번 해야 합니다. 이 중복을 줄이고 너무 길어진 기록기 파일을 나누고 싶습니다.',
  ),
}
