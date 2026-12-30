import { all, type Case } from './types'

export const sales: Case = {
  context: all(
    'Ứng dụng cho nhân viên và chủ cửa hàng: giữ danh mục và tồn kho đúng, bán tại quầy, thu tiền hoặc ghi nợ, nhận trả hàng, rồi xem doanh thu. Cái khó không nằm ở biểu đồ mà ở quầy: một sợi cáp bán theo số lượng, một chiếc máy ảnh bán đúng theo số serial, còn ốp lưng thì có nhiều màu và cỡ, mỗi loại một giá và một mức tồn.',
    'An app for shop staff and owners: keep the catalogue and stock right, sell at the counter, take payment or record a debt, handle returns, then read the revenue. The hard part is not the charts but the counter: a cable is sold by quantity, a camera by its exact serial number, and a phone case comes in colours and sizes, each with its own price and stock.',
    '매장 직원과 사장을 위한 앱입니다. 상품과 재고를 맞추고, 계산대에서 팔고, 결제를 받거나 외상을 적고, 반품을 처리한 뒤 매출을 봅니다. 어려운 곳은 차트가 아니라 계산대입니다. 케이블은 수량으로, 카메라는 정확한 시리얼 번호로 팔리고, 케이스는 색과 크기마다 가격과 재고가 다릅니다.',
  ),
  period: all('2025, dự án cá nhân', '2025, a personal project', '2025년, 개인 프로젝트'),
  mine: [
    all(
      'Toàn bộ giao diện: danh mục, quầy bán, hóa đơn và trả hàng, khách hàng, nhân viên, trang tổng quan và báo cáo.',
      'The whole interface: catalogue, sales counter, bills and returns, customers, staff, dashboard and reports.',
      '화면 전체: 상품, 계산대, 영수증과 반품, 고객, 직원, 대시보드, 보고서.',
    ),
    all(
      'Chế độ xem thử chạy bằng dữ liệu mẫu ngay trong trình duyệt, không cần máy chủ của ứng dụng.',
      'A demo mode that runs on sample data in the browser, without the app’s own server.',
      '앱 서버 없이 브라우저에서 예시 데이터로 동작하는 체험 모드.',
    ),
  ],
  others: all(
    'Ant Design lo các thành phần cơ bản, Recharts vẽ biểu đồ.',
    'Ant Design provides the base components and Recharts draws the charts.',
    '기본 컴포넌트는 Ant Design, 차트는 Recharts를 사용했습니다.',
  ),
  steps: [
    {
      name: all('Tìm hàng', 'Find the product', '상품 찾기'),
      text: all(
        'Nhân viên gõ tên hoặc mã hàng. Ứng dụng chờ họ ngừng gõ nửa giây rồi mới tìm, kèm tồn kho và giá.',
        'Staff type a name or product code. The app waits half a second after the last key, then lists matches with stock and price.',
        '직원이 이름이나 상품 코드를 입력하면 마지막 입력 후 0.5초 뒤에 재고와 가격이 함께 표시됩니다.',
      ),
    },
    {
      name: all('Chỉ hỏi điều cần hỏi', 'Ask only what is needed', '필요한 것만 묻기'),
      text: all(
        'Hàng thường vào thẳng giỏ. Hàng có phiên bản hoặc serial thì mở đúng bảng chọn đó.',
        'A plain product goes straight to the cart. Variants or serial numbers open just that picker.',
        '일반 상품은 바로 담기고, 옵션이나 시리얼이 있으면 해당 선택 창만 열립니다.',
      ),
    },
    {
      name: all('Thu tiền', 'Take payment', '결제'),
      text: all(
        'Chọn khách, giảm giá theo tiền hoặc phần trăm, nhập số tiền nhận và thấy ngay tiền thối.',
        'Choose a customer, discount by amount or percent, enter the money received and see the change at once.',
        '고객을 고르고 금액이나 비율로 할인한 뒤 받은 돈을 입력하면 거스름돈이 바로 나옵니다.',
      ),
    },
    {
      name: all('Ghi đơn', 'Save the order', '주문 저장'),
      text: all(
        'Đơn được ghi là đã trả, trả một phần hoặc còn nợ.',
        'The bill is recorded as paid, partly paid or unpaid.',
        '주문은 결제 완료, 일부 결제, 미결제 중 하나로 기록됩니다.',
      ),
    },
    {
      name: all('Xem doanh thu', 'Read the revenue', '매출 확인'),
      text: all(
        'Báo cáo có 8 cách chọn kỳ, từ hôm nay đến một khoảng ngày bất kỳ.',
        'Reports offer 8 ways to choose a period, from today to any date range.',
        '보고서는 오늘부터 원하는 날짜 범위까지 8가지 기간을 제공합니다.',
      ),
    },
  ],
  decisions: [
    {
      title: all(
        'Một giỏ hàng cho bốn kiểu sản phẩm',
        'One cart for four kinds of product',
        '네 가지 상품을 담는 장바구니 하나',
      ),
      hard: all(
        'Mỗi kiểu hàng cần những câu hỏi khác nhau trước khi vào giỏ, và máy chủ cũng trừ kho ở những chỗ khác nhau.',
        'Each kind needs different questions before it can go in the cart, and the server takes stock from a different place for each.',
        '종류마다 담기 전에 물어야 할 것이 다르고, 서버가 재고를 빼는 위치도 다릅니다.',
      ),
      did: all(
        'Mỗi dòng trong giỏ ghi rõ mình thuộc kiểu nào và gửi giá trị đó lên máy chủ, nên lúc trừ kho và nhận trả hàng máy chủ không phải đoán từ những ô đã điền. Khi đã chọn serial, ô số lượng bị khóa theo số serial, để không ai bán 3 máy mà chỉ chọn 2 serial.',
        'Every cart line states its kind and sends it to the server, so taking stock and handling returns never means guessing from which fields are filled. Once serials are picked, the quantity box is locked to their number, so nobody sells 3 units with 2 serials picked.',
        '장바구니의 각 줄에 종류를 분명히 적어 서버로 보내므로, 재고를 빼거나 반품을 처리할 때 채워진 칸으로 추측하지 않습니다. 시리얼을 고르면 수량 칸이 고른 개수로 잠겨, 시리얼 2개로 3대를 팔 수 없습니다.',
      ),
      cost: all(
        'Kiểu dữ liệu của dòng giỏ hàng còn lỏng, nên TypeScript chưa bắt được dòng serial bị thiếu serial.',
        'The cart line is loosely typed, so TypeScript cannot yet catch a serial line without serials.',
        '장바구니 줄의 타입이 느슨해, 시리얼이 빠진 줄을 TypeScript가 아직 잡아내지 못합니다.',
      ),
      table: {
        head: [
          all('Kiểu hàng', 'Kind', '종류'),
          all('Ví dụ', 'Example', '예'),
          all('Trước khi vào giỏ', 'Before it goes in the cart', '담기 전'),
        ],
        rows: [
          [
            all('Thường', 'Plain', '일반'),
            all('Cáp sạc', 'A cable', '케이블'),
            all('Không hỏi gì', 'Nothing to ask', '묻지 않음'),
          ],
          [
            all('Có serial', 'With serial numbers', '시리얼'),
            all('Máy ảnh', 'A camera', '카메라'),
            all('Chọn đúng serial', 'Pick the exact serials', '정확한 시리얼 선택'),
          ],
          [
            all('Có phiên bản', 'With variants', '옵션'),
            all('Ốp lưng', 'A phone case', '휴대폰 케이스'),
            all('Chọn màu, cỡ', 'Pick colour and size', '색상과 크기 선택'),
          ],
          [
            all('Phiên bản và serial', 'Variants and serials', '옵션과 시리얼'),
            all('Điện thoại nhiều màu', 'A phone in several colours', '여러 색상의 휴대폰'),
            all(
              'Chọn màu, rồi chọn serial',
              'Pick the colour, then the serials',
              '색상을 고른 뒤 시리얼 선택',
            ),
          ],
        ],
      },
    },
    {
      title: all(
        'Thêm một cỡ mà không mất các giá đã gõ',
        'Add a size without losing the prices already typed',
        '크기를 추가해도 입력한 가격을 잃지 않게',
      ),
      hard: all(
        'Ba màu và bốn cỡ là 12 dòng, mỗi dòng có giá vốn, giá bán và tồn kho. Thêm cỡ thứ năm là cả bảng phải dựng lại, và cách làm đơn giản sẽ xóa sạch những gì vừa nhập.',
        'Three colours and four sizes make 12 rows, each with cost, price and stock. Adding a fifth size rebuilds the whole table, and a simple rebuild would wipe everything typed so far.',
        '색상 3개와 크기 4개면 12줄이고 줄마다 원가, 판매가, 재고가 있습니다. 다섯 번째 크기를 추가하면 표 전체를 다시 만들어야 하고, 단순하게 하면 입력한 값이 모두 사라집니다.',
      ),
      did: all(
        'Mỗi dòng được nhận ra bằng chính màu và cỡ của nó, không phải bằng số thứ tự. Khi dựng lại, dòng mới tìm dòng cũ của mình rồi lấy lại giá, tồn, serial và ảnh. Chỉ tổ hợp thật sự mới bắt đầu từ số 0.',
        'Each row is identified by its own colour and size, not by its position. On a rebuild, a new row finds its old self and takes back its price, stock, serials and images. Only truly new combinations start at zero.',
        '각 줄을 순서가 아니라 색상과 크기로 구분합니다. 다시 만들 때 색상과 크기가 같은 기존 줄을 찾아 가격, 재고, 시리얼, 이미지를 그대로 가져옵니다. 완전히 새로운 조합만 0에서 시작합니다.',
      ),
      cost: all(
        'Đổi tên “đỏ” thành “đỏ đậm” bị xem là tổ hợp mới, nên mọi dòng của màu đó phải nhập lại giá và tồn kho.',
        'Renaming “red” to “dark red” counts as new combinations, so every row of that colour needs its price and stock entered again.',
        '“빨강”을 “진빨강”으로 바꾸면 새 조합으로 보아 그 색상의 모든 줄에 가격과 재고를 다시 입력해야 합니다.',
      ),
    },
    {
      title: all(
        'Bản xem thử không cần máy chủ, không phải viết lại trang nào',
        'A demo without a server, and without rewriting a page',
        '서버도 없고 페이지를 다시 쓰지도 않은 체험판',
      ),
      hard: all(
        'Ứng dụng cần backend và cơ sở dữ liệu, còn người xem portfolio chỉ mở được một trang tĩnh. Viết riêng một bản demo thì tốn gấp đôi công và nhanh chóng lệch với bản thật.',
        'The app needs a backend and a database, but a portfolio visitor only gets a static page. Writing a separate demo would double the work and soon drift from the real app.',
        '앱에는 백엔드와 데이터베이스가 필요하지만 포트폴리오 방문자는 정적 페이지만 봅니다. 데모를 따로 만들면 일이 두 배가 되고 곧 실제 앱과 어긋납니다.',
      ),
      did: all(
        'Gần như mọi yêu cầu vốn đã đi qua một chỗ, nên tôi chỉ thay đúng phần gửi đi bằng một hàm trả lời từ dữ liệu mẫu. Trang, trạng thái đang tải và phân trang vẫn chạy cùng một mã.',
        'Almost every request already went through one place, so I replaced only the sending part with a function that answers from sample data. Pages, loading states and pagination run the same code.',
        '거의 모든 요청이 이미 한 곳을 거치므로 보내는 부분만 예시 데이터로 답하는 함수로 바꿨습니다. 페이지, 로딩 상태, 페이지네이션은 모두 같은 코드로 동작합니다.',
      ),
      cost: all(
        'Bản thay thế chỉ biết trả lời một phần, nên vài màn hình trong bản xem thử còn trống.',
        'The stand-in answers only part of the API, so some demo screens are empty.',
        '대체 함수는 일부 요청에만 답하므로 체험판의 몇몇 화면은 비어 있습니다.',
      ),
    },
    {
      title: all(
        'Đăng nhập hỏng vì một cái tên tiếng Việt',
        'A login that broke on a Vietnamese name',
        '베트남어 이름 때문에 멈춘 로그인',
      ),
      hard: all(
        'Bản xem thử báo lỗi ngay lúc đăng nhập. Hàm mã hóa có sẵn của trình duyệt chỉ nhận chữ Latin cơ bản, còn tên người dùng có những chữ như “ễ” và “Đ”.',
        'The demo failed at sign-in. The browser’s built-in encoder accepts only basic Latin characters, and the user’s name contained letters such as “ễ” and “Đ”.',
        '체험판이 로그인에서 바로 실패했습니다. 브라우저의 기본 인코딩 함수는 기본 라틴 문자만 받는데 사용자 이름에 “ễ”와 “Đ” 같은 글자가 있었습니다.',
      ),
      did: all(
        'Tôi đổi chữ sang UTF-8 trước rồi mới mã hóa, nên tên giữ nguyên dấu. Bỏ dấu trong tên thì nhanh hơn, nhưng chỉ là giấu lỗi đi.',
        'I convert the text to UTF-8 before encoding, so the name keeps its accents. Removing the accents would have been quicker, but it would only hide the bug.',
        '인코딩하기 전에 글자를 UTF-8로 바꿔 이름의 베트남어 부호를 그대로 살렸습니다. 부호를 빼는 편이 더 빨랐겠지만, 버그를 숨기는 데 그쳤을 것입니다.',
      ),
      cost: all(
        'Cách tôi dùng dựa vào một hàm cũ của trình duyệt. Ngày nay nên thay bằng TextEncoder.',
        'My version relies on an old browser function. Today it should be TextEncoder.',
        '제가 쓴 방법은 오래된 브라우저 함수에 기대고 있어 지금이라면 TextEncoder로 바꾸는 것이 맞습니다.',
      ),
    },
  ],
  results: [
    all(
      'Giao diện bao quát trọn quy trình bán hàng: danh mục, quầy bán, hóa đơn và trả hàng, trả nợ, xuất hóa đơn PDF và báo cáo.',
      'The interface covers a whole sale: catalogue, counter, bills and returns, debt payment, PDF invoices and reports.',
      '상품 관리, 계산대, 영수증과 반품, 외상값 상환, PDF 인보이스, 보고서까지 판매의 전 과정을 다룹니다.',
    ),
    all(
      'Phần lớn các trang, như sản phẩm, hóa đơn và báo cáo, chỉ được tải khi mở tới, nên màn hình đầu không phải tải hết mọi báo cáo và form.',
      'Most pages, such as products, bills and reports, load only when visited, so the first screen does not download every report and form.',
      '상품, 영수증, 보고서 등 대부분의 페이지는 열 때만 내려받으므로 첫 화면에서 모든 보고서와 양식을 받지 않습니다.',
    ),
    all(
      'Mã nguồn công khai trên GitHub.',
      'The source code is public on GitHub.',
      '소스 코드는 GitHub에 공개되어 있습니다.',
    ),
  ],
  next: all(
    'Việc đầu tiên là định kiểu chặt cho từng loại dòng trong giỏ và viết kiểm thử cho phần tính tiền, vì đó là nơi sai sót đắt nhất. Phần giao diện hiện chưa có kiểm thử tự động.',
    'First I would give each kind of cart line a strict type and write tests for the totals, because mistakes there cost the most. The interface has no automated tests yet.',
    '가장 먼저 장바구니 줄의 종류마다 엄격한 타입을 지정하고 금액 계산 테스트를 작성하고 싶습니다. 실수의 대가가 가장 큰 곳이기 때문입니다. 화면에는 아직 자동 테스트가 없습니다.',
  ),
}
