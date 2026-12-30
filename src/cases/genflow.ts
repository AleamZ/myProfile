import { all, type Case } from './types'

export const genflow: Case = {
  context: all(
    'Mở một dự án JavaScript hay TypeScript lạ, câu hỏi đầu tiên thường là: file nào được cả dự án dùng, chỗ nào import vòng tròn, file nào không được dùng ở đâu cả. GenFlow đọc mã rồi vẽ ra câu trả lời. Có hai thứ khó: một dòng import chưa cho biết nó trỏ tới file nào, và một bản đồ luôn chuyển động rất dễ làm người xem lạc.',
    'Open an unfamiliar JavaScript or TypeScript project and the first questions are: which files does everything depend on, where do imports go in circles, and which files are not used anywhere? GenFlow reads the code and draws the answer. Two things are hard: an import line does not by itself tell you which file it points to, and a map that keeps moving easily loses its reader.',
    '낯선 JavaScript나 TypeScript 프로젝트를 열면 먼저 궁금한 것이 있습니다. 모두가 의존하는 파일은 무엇인지, import가 어디서 순환하는지, 아무도 쓰지 않는 파일은 무엇인지입니다. GenFlow는 코드를 읽고 그 답을 그립니다. 어려운 점은 두 가지입니다. import 한 줄만으로는 어느 파일을 가리키는지 알 수 없으며, 계속 움직이는 지도는 보는 사람을 쉽게 헤매게 합니다.',
  ),
  period: all('06/2026, dự án cá nhân', '06/2026, a solo project', '2026년 6월, 개인 프로젝트'),
  mine: [
    all(
      'Bộ phân tích: quét file, dò import, đồ thị file, đồ thị gọi hàm, tìm vòng lặp và file lẻ.',
      'The analyser: file scan, import resolution, file graph, function-call graph, cycles and orphan files.',
      '분석기: 파일 탐색, import 해석, 파일 그래프, 함수 호출 그래프, 순환과 고립 파일 찾기.',
    ),
    all(
      'Giao diện React: đồ thị trên canvas, bộ lọc, danh sách vấn đề, xuất PNG, SVG và JSON.',
      'The React interface: canvas graph, filters, issue list, and PNG, SVG and JSON export.',
      'React 화면: 캔버스 그래프, 필터, 문제 목록, PNG·SVG·JSON 내보내기.',
    ),
    all(
      'Bản desktop Electron tự vẽ lại khi lưu mã, dòng lệnh, và phần đóng gói.',
      'The Electron app that redraws as you save, the command line tool, and packaging.',
      '저장할 때마다 다시 그리는 Electron 앱, 명령줄 도구, 패키징.',
    ),
  ],
  others: all(
    'Phần phân tích cú pháp dùng TypeScript qua ts-morph, khung đồ thị trên canvas dùng react-force-graph-2d, mô phỏng lực dùng d3.',
    'Parsing is done by TypeScript through ts-morph, the base canvas graph by react-force-graph-2d and the force simulation by d3.',
    '구문 해석은 ts-morph를 통한 TypeScript, 캔버스 그래프의 기본 컴포넌트는 react-force-graph-2d, 힘 시뮬레이션은 d3를 사용합니다.',
  ),
  steps: [
    {
      name: all('Chọn dự án', 'Choose a project', '프로젝트 선택'),
      text: all(
        'Mở thư mục ở bản desktop. Với bản web chạy trên máy mình thì nhập đường dẫn, tải file .zip hoặc dùng dự án mẫu.',
        'Pick a folder in the desktop app. In the web version running on your own machine, enter a path, upload a .zip or use the sample.',
        '데스크톱에서는 폴더를 고르고, 내 컴퓨터에서 실행한 웹 버전에서는 경로 입력, .zip 업로드, 예제 중에서 고릅니다.',
      ),
    },
    {
      name: all('Đọc mã', 'Read the code', '코드 읽기'),
      text: all(
        'Các file được nạp vào ts-morph với chính cấu hình TypeScript của dự án đó.',
        'Files are loaded into ts-morph with that project’s own TypeScript settings.',
        '해당 프로젝트의 TypeScript 설정을 바탕으로 파일을 ts-morph에 불러옵니다.',
      ),
    },
    {
      name: all('Dò liên kết', 'Resolve links', '연결 해석'),
      text: all(
        'Mỗi import trở thành một trong ba loại: file trong dự án, thư viện ngoài, hoặc bỏ qua.',
        'Every import becomes one of three things: a file in the project, an outside package, or skipped.',
        '각 import는 프로젝트 파일, 외부 패키지, 건너뜀 중 하나로 분류됩니다.',
      ),
    },
    {
      name: all('Soi vấn đề', 'Check for trouble', '문제 점검'),
      text: all(
        'Tìm import vòng tròn, file không nối với ai và file có quá nhiều liên kết.',
        'It finds import cycles, files with no links and files with too many.',
        '순환 import, 연결이 없는 파일, 연결이 너무 많은 파일을 찾습니다.',
      ),
    },
    {
      name: all('Vẽ và cập nhật', 'Draw and update', '그리기와 갱신'),
      text: all(
        'Trình duyệt lọc và tô màu ngay trên kết quả có sẵn. Ở bản desktop, lưu mã là bản đồ đổi theo.',
        'The browser filters and colours the result it already has. In the desktop app, saving your code updates the map.',
        '브라우저는 이미 받은 결과로 필터와 색을 처리합니다. 데스크톱에서는 저장하면 지도가 바뀝니다.',
      ),
    },
  ],
  decisions: [
    {
      title: all(
        'Để TypeScript tự dò, không chắc thì không vẽ',
        'Let TypeScript resolve imports, and draw nothing when unsure',
        '해석은 TypeScript에 맡기고, 확실하지 않으면 그리지 않기',
      ),
      hard: all(
        '“@/utils/logger”, “./services” và “axios” trông giống nhau nhưng là một tên tắt, một thư mục và một thư viện. Đoán sai một đường là cả bản đồ mất tin cậy.',
        '“@/utils/logger”, “./services” and “axios” look alike but mean an alias, a folder and a package. One wrong line makes the whole map hard to trust.',
        '“@/utils/logger”, “./services”, “axios”는 비슷해 보이지만 각각 별칭, 폴더, 패키지입니다. 선 하나가 틀리면 지도 전체를 믿기 어려워집니다.',
      ),
      did: all(
        'GenFlow hỏi thẳng bộ dò module của TypeScript, dùng cấu hình của chính dự án đang xem. Với lời gọi hàm, nó lần theo tên đã đổi về tận nơi khai báo. Đường dẫn tương đối không tìm thấy file và lời gọi không rõ đích thì bỏ qua, và số lời gọi bỏ qua được đếm lại trong kết quả.',
        'GenFlow asks TypeScript’s own module resolver, using the settings of the project being read. For function calls it follows renamed imports back to the declaration. Relative paths that lead to no file and calls with no clear target are left out, and skipped calls are counted in the output.',
        'GenFlow는 분석 대상 프로젝트의 설정으로 TypeScript의 모듈 해석기에 직접 묻습니다. 함수 호출은 이름이 바뀐 import도 선언까지 따라갑니다. 파일을 찾지 못한 상대 경로와 대상이 불분명한 호출은 제외하고, 건너뛴 호출 수는 결과에 기록합니다.',
      ),
      cost: all(
        'Chỉ đọc cấu hình TypeScript ở thư mục gốc, nên tên tắt khai báo ở nơi khác bị xem như thư viện ngoài.',
        'Only the TypeScript settings in the root folder are read, so aliases defined elsewhere show up as outside packages.',
        '루트 폴더의 TypeScript 설정만 읽으므로 다른 곳에 정의한 별칭은 외부 패키지로 보입니다.',
      ),
      picture: {
        src: '/work/cases/genflow.webp',
        width: 1600,
        height: 952,
        caption: all(
          'GenFlow trên dự án mẫu: bot.ts và binance.ts import lẫn nhau nên được tô đỏ, unused.ts đứng riêng một mình.',
          'GenFlow on its sample project: bot.ts and binance.ts import each other and turn red, while unused.ts stands alone.',
          '예제 프로젝트의 GenFlow. 서로를 import하는 bot.ts와 binance.ts는 빨간색이고 unused.ts는 홀로 떨어져 있습니다.',
        ),
      },
    },
    {
      title: all(
        'Lưu mã mà bản đồ không được nhảy',
        'The map must not jump when the code changes',
        '코드가 바뀌어도 지도가 튀지 않게',
      ),
      hard: all(
        'Mỗi lần lưu sinh ra một đồ thị hoàn toàn mới. Đưa thẳng vào thì các nút văng ra, độ phóng bị đặt lại và người xem lạc mất file đang đọc.',
        'Every save produces a completely new graph. Used as it is, the nodes scatter, the zoom resets and the reader loses the file they were on.',
        '저장할 때마다 완전히 새로운 그래프가 생깁니다. 그대로 쓰면 노드가 흩어지고 확대 배율이 초기화되어 보던 파일을 놓칩니다.',
      ),
      did: all(
        'Tôi nhớ vị trí cuối của từng file và đặt lại chúng lên đồ thị mới. Cập nhật khi lưu mã đi một đường riêng, chỉ thay đồ thị, còn file đang chọn và bộ lọc giữ nguyên. Việc tự canh vừa khung chỉ chạy khi mở dự án hoặc đổi kiểu xem, không chạy lại khi lưu mã.',
        'I remember each file’s last position and put it back on the new graph. A live update has its own path that replaces only the graph and leaves the selection and filters alone. Zoom-to-fit runs when a project is opened or the view is switched, not on every save.',
        '파일마다 마지막 위치를 기억해 새 그래프에 다시 놓습니다. 저장으로 인한 갱신은 그래프만 바꾸는 별도 경로를 쓰고 선택과 필터는 그대로 둡니다. 화면 맞춤은 프로젝트를 열거나 보기를 바꿀 때만 하고, 저장할 때는 다시 하지 않습니다.',
      ),
      cost: all(
        'Vị trí chỉ được ghi khi bản đồ đã đứng yên hoặc sau khi kéo một nút. Lưu mã lúc nó còn đang chạy thì các nút quay về chỗ ghi lần trước.',
        'Positions are saved only once the map settles or a node is dragged. Save your code while it is still moving and nodes go back to the previously saved places.',
        '위치는 지도가 멈추거나 노드를 끌어 놓았을 때만 기록됩니다. 움직이는 중에 저장하면 노드가 이전에 기록된 자리로 돌아갑니다.',
      ),
    },
    {
      title: all(
        'Phân tích ở luồng riêng để giao diện không đứng',
        'Analyse off the main thread so the interface never freezes',
        '화면이 멈추지 않도록 분석은 별도 스레드에서',
      ),
      hard: all(
        'Đọc và kiểm tra kiểu cả dự án là việc nặng. Khi đang viết mã, các lần lưu dồn dập, và kết quả muộn của dự án cũ có thể đè lên dự án vừa mở.',
        'Parsing and type-checking a whole project is heavy. While coding, saves come in bursts, and a late result from the old project could overwrite the one just opened.',
        '프로젝트 전체를 파싱하고 타입을 확인하는 일은 무겁습니다. 코딩 중에는 저장이 몰리고, 이전 프로젝트의 늦은 결과가 방금 연 프로젝트를 덮어쓸 수 있습니다.',
      ),
      did: all(
        'Ở bản desktop, bộ phân tích chạy trong một worker và giữ sẵn mã đã đọc. Các lần lưu được gom lại, 0,4 giây sau lần cuối mới gửi đúng những file đã đổi. Mở dự án khác thì worker cũ bị tắt hẳn, nên không còn gì tới muộn.',
        'In the desktop app, the analyser runs in a worker that keeps the parsed code ready. Saves are collected, and only the changed files are sent 0.4 seconds after the last one. Opening another project shuts the old worker down, so nothing can arrive late.',
        '데스크톱 앱에서 분석기는 워커에서 돌며 읽은 코드를 유지합니다. 저장을 모아 마지막 저장 0.4초 뒤에 바뀐 파일만 보냅니다. 다른 프로젝트를 열면 이전 워커를 완전히 종료해 늦게 오는 결과가 없습니다.',
      ),
      cost: all(
        'Mỗi lần mở dự án mới phải khởi động lại từ đầu.',
        'Opening a new project always starts cold.',
        '새 프로젝트를 열 때마다 처음부터 시작해야 합니다.',
      ),
    },
    {
      title: all(
        'Báo import vòng theo nhóm, kèm một vòng đọc được',
        'Report cycles as groups, each with one readable loop',
        '순환을 묶음으로 알리고 읽을 수 있는 고리 하나를 보여 주기',
      ),
      hard: all(
        'Một cụm file rối có thể chứa vô số vòng chồng lên nhau. Liệt kê hết thì không ai đọc nổi, còn chỉ báo “có vòng” thì không giúp ai sửa được.',
        'A tangled group of files can hold a huge number of overlapping loops. Listing them all is unreadable, while a plain “has cycles” helps nobody fix anything.',
        '얽힌 파일 묶음에는 겹치는 순환이 수없이 많을 수 있습니다. 모두 나열하면 읽을 수 없고, “순환 있음”만으로는 고칠 수 없습니다.',
      ),
      did: all(
        'Thuật toán Tarjan tìm ra từng nhóm file dính vào nhau. Với mỗi nhóm, GenFlow lấy ra một vòng cụ thể theo thứ tự, tô đỏ trên bản đồ và cho bấm vào từng file.',
        'Tarjan’s algorithm finds each group of files that are tied together. For every group GenFlow extracts one concrete loop in order, paints it red on the map and makes each file clickable.',
        'Tarjan 알고리즘으로 서로 묶인 파일 그룹을 찾습니다. 그룹마다 구체적인 순환 하나를 순서대로 뽑아 지도에 빨갛게 표시하고 파일을 클릭할 수 있게 합니다.',
      ),
      cost: all(
        'Con số trên màn hình là số nhóm. Sửa xong một vòng, nhóm đó vẫn có thể lộ ra vòng khác.',
        'The number shown counts groups. After one loop is fixed, another can appear in the same group.',
        '화면의 숫자는 그룹 수입니다. 순환 하나를 고쳐도 같은 그룹에서 다른 순환이 나타날 수 있습니다.',
      ),
    },
  ],
  results: [
    all(
      'Một bộ phân tích dùng chung cho ba nơi: dòng lệnh, máy chủ web và ứng dụng desktop.',
      'One analyser serves three places: the command line, the web server and the desktop app.',
      '분석기 하나를 명령줄, 웹 서버, 데스크톱 앱 세 곳에서 함께 씁니다.',
    ),
    all(
      '17 bài kiểm thử tự động cho phần phân tích, gồm tên tắt, vòng lặp, và file được thêm, sửa, xóa khi đang chạy.',
      '17 automated tests cover the analyser, including aliases, cycles, and files added, changed and removed while it runs.',
      '분석기에는 자동 테스트 17개가 있으며 별칭, 순환, 실행 중 파일 추가·수정·삭제를 다룹니다.',
    ),
    all(
      'Mã nguồn công khai trên GitHub.',
      'The source code is public on GitHub.',
      '소스 코드는 GitHub에 공개되어 있습니다.',
    ),
  ],
  next: all(
    'Khi lưu một import trước lúc file đích tồn tại, đường nối có thể thiếu cho tới khi mở lại thư mục. Tôi muốn sửa chỗ này trước, rồi hỗ trợ các dự án có nhiều cấu hình TypeScript.',
    'If you save an import before its target file exists, the line can stay missing until the folder is reopened. I would fix that first, then support projects with several TypeScript configurations.',
    '대상 파일이 생기기 전에 import를 저장하면 폴더를 다시 열 때까지 선이 빠질 수 있습니다. 이 문제를 먼저 고치고, TypeScript 설정이 여러 개인 프로젝트도 지원하고 싶습니다.',
  ),
}
