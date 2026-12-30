import { all, type Case } from './types'

export const guilink: Case = {
  context: all(
    'Khách ở Việt Nam dán liên kết của một món hàng hoặc một phiên đấu giá ở Nhật, đặt cọc từ ví rồi theo dõi kiện hàng về nhà. Phía sau là nhân viên kho quét kiện bằng súng mã vạch và người vận hành trông các quy trình mua tự động. Cái khó nằm ở chỗ tiền được trả trên những trang web nhóm không kiểm soát, còn giá đấu thì đổi trong lúc khách vẫn đang điền form.',
    'A customer in Vietnam pastes a link to a Japanese product or auction, pays a deposit from a wallet and follows the parcel home. Behind that, warehouse staff scan parcels with barcode guns and operators watch automated buying workflows. The hard part is that money is spent on websites the team does not control, while auction prices move as the customer is still filling in the form.',
    '베트남 고객이 일본 상품이나 경매 링크를 붙여 넣고 지갑에서 보증금을 낸 뒤 배송을 따라갑니다. 그 뒤에서는 창고 직원이 바코드 건으로 소포를 스캔하고, 운영자가 자동 구매 작업을 지켜봅니다. 어려운 점은 팀이 통제할 수 없는 사이트에서 돈이 나가고, 고객이 양식을 채우는 동안에도 경매 가격이 바뀐다는 것입니다.',
  ),
  period: all('Từ 08/2025 đến nay', '08/2025 to now', '2025년 8월부터 현재까지'),
  mine: [
    all(
      'Trang khách hàng: tôi là người làm chính, gồm form đấu giá, danh sách phiên đấu, tính tiền cọc, hành trình đơn, ví và form địa chỉ.',
      'Customer site: I am the main developer, covering the bidding form, auction list, deposit calculation, order timeline, wallet and address form.',
      '고객 사이트: 주 개발자로서 입찰 양식, 경매 목록, 보증금 계산, 주문 타임라인, 지갑, 주소 양식을 맡았습니다.',
    ),
    all(
      'Công cụ tự động: tôi tiếp nhận từ 04/2026, viết phần xử lý lệnh mua và đấu giá, trình sửa quy trình dạng đồ thị, và làm lại trình ghi thao tác.',
      'Automation tool: I took it over in April 2026, wrote the purchase and bid logic and the visual workflow editor, and rebuilt the action recorder.',
      '자동화 도구: 2026년 4월에 이어받아 구매·입찰 처리 로직과 그래프형 워크플로 편집기를 작성하고 동작 기록기를 다시 만들었습니다.',
    ),
    all(
      'CRM: màn kiểm kiện, xuất lô và thanh quét mã cho kho, cùng một phần CMS và bản desktop Electron.',
      'CRM: the parcel audit, lot export and shared scan bar for the warehouse, plus parts of the CMS and the Electron desktop build.',
      'CRM: 창고용 소포 검수, 로트 출고, 공용 스캔 바를 개발했고, CMS와 Electron 데스크톱 앱도 일부 맡았습니다.',
    ),
  ],
  others: all(
    'Backend không thuộc phần tôi phụ trách. Đồng nghiệp dựng bản đầu của công cụ tự động, viết hàng đợi theo hồ sơ trình duyệt và một phần các màn hình của khách.',
    'The backend was outside my scope. Colleagues built the first version of the automation tool, its per-profile queue and some of the customer screens.',
    '백엔드는 담당하지 않았습니다. 자동화 도구의 첫 버전과 프로필별 대기열, 일부 고객 화면은 동료들이 만들었습니다.',
  ),
  steps: [
    {
      name: all('Dán liên kết', 'Paste a link', '링크 붙여넣기'),
      text: all(
        'Form lấy tên hàng, giá và thời gian còn lại, rồi gợi ý mức đặt thấp nhất hợp lệ. Nếu giá vừa đổi, khách thấy giá mới và mức gợi ý mới thay vì một dòng báo lỗi.',
        'The form loads the title, price and time left, then suggests the lowest valid bid. If the price has just moved, the customer sees the new price and a new suggestion instead of an error.',
        '양식이 상품명, 가격, 남은 시간을 불러와 가능한 최저 입찰가를 제안합니다. 가격이 방금 바뀌었다면 오류 대신 새 가격과 새 제안을 보여 줍니다.',
      ),
    },
    {
      name: all('Nhận lệnh', 'Take the task', '작업 받기'),
      text: all(
        'Công cụ tự động nhận lệnh mua. Lệnh có cùng liên kết với một lệnh đang chờ hoặc đang chạy được báo lại là trùng và không mua.',
        'The automation tool picks up the task. A purchase with the same link as one already waiting or running is reported as a duplicate and not bought.',
        '자동화 도구가 작업을 받습니다. 대기 중이거나 실행 중인 작업과 링크가 같으면 중복으로 보고하고 구매하지 않습니다.',
      ),
    },
    {
      name: all('Chạy quy trình', 'Run the workflow', '워크플로 실행'),
      text: all(
        'Các bước chạy lần lượt và có thể rẽ nhánh. Trước khi mua, một bước kiểm giá dừng lại nếu không đọc được giá hoặc giá vượt giới hạn.',
        'Steps run in order and can branch. Before buying, a price check stops the run if the price cannot be read or is over the limit.',
        '단계는 순서대로 실행되며 분기할 수 있습니다. 구매 전 가격을 읽지 못하거나 한도를 넘으면 가격 확인 단계에서 멈춥니다.',
      ),
    },
    {
      name: all('Lưu rồi mới báo', 'Save, then report', '저장 후 보고'),
      text: all(
        'Kết quả mua được lưu tại chỗ trước, sau đó mới gửi về hệ thống.',
        'The purchase result is stored locally first and only then sent to the system.',
        '구매 결과를 먼저 로컬에 저장한 다음 시스템으로 보냅니다.',
      ),
    },
    {
      name: all('Theo dõi', 'Follow the order', '주문 추적'),
      text: all(
        'Khách thấy các chặng cọc, mua, kho và giao hàng. Chặng ở kho Việt Nam chỉ hiện khi đã xảy ra thật.',
        'The customer sees deposit, purchase, warehouse and delivery steps. Vietnam warehouse steps appear only once they have really happened.',
        '고객은 보증금, 구매, 창고, 배송 단계를 봅니다. 베트남 창고 단계는 실제로 진행된 뒤에만 나타납니다.',
      ),
    },
  ],
  decisions: [
    {
      title: all(
        '“Lỗi” không có nghĩa là “chưa mua”',
        '“Failed” does not mean “not bought”',
        '“실패”가 “구매 안 됨”을 뜻하지는 않습니다',
      ),
      hard: all(
        'Quy trình có thể hỏng ngay sau khi bấm nút mua: rớt mạng, quá giờ, hoặc mua xong mà không gửi được kết quả. Nếu coi mọi lỗi như nhau rồi chạy lại, món hàng có thể bị mua hai lần.',
        'A run can break right after the buy button is pressed: the network drops, time runs out, or the purchase succeeds but its result cannot be sent. Treat every error the same and run again, and the item may be bought twice.',
        '구매 버튼을 누른 직후에 작업이 끊길 수 있습니다. 네트워크가 끊기거나, 시간이 초과되거나, 구매는 됐지만 결과를 보내지 못하는 경우입니다. 모든 오류를 똑같이 보고 다시 실행하면 두 번 구매할 수 있습니다.',
      ),
      did: all(
        'Tôi thêm một mốc ngay trước lúc bấm mua và ghi mốc này vào cơ sở dữ liệu trước. Ghi không được thì không bấm. Khi có lỗi, hệ thống nhìn mốc đó để quyết định, thay vì đoán từ nội dung lỗi.',
        'I added a marker right before the buy click and save it to the database first. If it cannot be saved, the click never happens. After an error, the system decides from that marker instead of guessing from the error text.',
        '구매 클릭 직전에 표시를 남기고 이를 먼저 데이터베이스에 저장하도록 했습니다. 저장에 실패하면 클릭하지 않습니다. 오류가 나면 오류 문구로 추측하지 않고 이 표시를 보고 판단합니다.',
      ),
      cost: all(
        'Trường hợp không chắc chắn phải chờ nhân viên kiểm tra, nên tốn công hơn. Tôi chọn chậm một chút còn hơn mua trùng.',
        'Uncertain cases wait for a person to check, which costs staff time. I would rather be a little slower than buy the same item twice.',
        '불확실한 경우는 직원 확인을 기다려야 해서 일이 늘어납니다. 두 번 사는 것보다 조금 느린 쪽을 택했습니다.',
      ),
      table: {
        head: [
          all('Lỗi xảy ra', 'The run breaks', '오류 시점'),
          all('Điều hệ thống biết chắc', 'What is known for sure', '확실히 아는 것'),
          all('Bước tiếp theo', 'What happens next', '다음 처리'),
        ],
        rows: [
          [
            all('Trước khi bấm mua', 'Before the buy click', '구매 클릭 전'),
            all('Chưa có mốc', 'No marker saved', '표시 없음'),
            all('Được phép chạy lại', 'Safe to run again', '다시 실행 가능'),
          ],
          [
            all('Sau khi bấm mua', 'After the buy click', '구매 클릭 후'),
            all(
              'Đã có mốc, chưa rõ kết quả',
              'Marker saved, result unknown',
              '표시 있음, 결과 불명',
            ),
            all('Dừng, nhân viên kiểm tra', 'Stop, a person checks', '중단 후 직원 확인'),
          ],
          [
            all('Mua xong, gửi kết quả lỗi', 'Bought, report not sent', '구매 완료, 보고 실패'),
            all('Kết quả đã lưu', 'The result is stored', '결과 저장됨'),
            all(
              'Gửi lại kết quả, không mua lại',
              'Resend the result, never rebuy',
              '결과만 재전송, 재구매 없음',
            ),
          ],
        ],
      },
    },
    {
      title: all(
        'Súng quét mã nhanh hơn mạng',
        'A barcode gun is faster than the network',
        '바코드 건은 네트워크보다 빠릅니다',
      ),
      hard: all(
        'Nhân viên kho quét liên tục và chuyển qua lại giữa các lô. Lần quét nào cũng ghi dữ liệu, nên cách quen thuộc là chỉ giữ câu trả lời mới nhất sẽ làm mất các lần quét trước. Câu trả lời chậm của lô A còn có thể đổi màn hình khi người đó đã sang lô B.',
        'Warehouse staff scan without pausing and switch between lots. Every scan writes data, so the usual trick of keeping only the latest answer would lose earlier scans. A slow answer for lot A could also change the screen after the operator has moved to lot B.',
        '창고 직원은 쉬지 않고 스캔하며 로트를 오갑니다. 스캔마다 데이터를 기록하므로 최신 응답만 남기는 흔한 방법을 쓰면 앞선 스캔이 사라집니다. 로트 A의 늦은 응답이 이미 로트 B로 옮긴 화면을 바꿀 수도 있습니다.',
      ),
      did: all(
        'Các lần quét xếp hàng, lần trước xong thì lần sau mới gửi. Mỗi lần quét nhớ mình thuộc lô nào; nếu lô đã đổi, lần quét còn chờ bị bỏ và câu trả lời muộn không đụng vào màn hình. Đổi lô cũng tự đóng hộp thoại xuất kho đang mở.',
        'Scans wait in line, each sent only when the previous one is done. Every scan remembers its lot: once the lot has changed, waiting scans are dropped and late answers leave the screen alone. Changing lot also closes any open export dialog.',
        '스캔은 대기열에 쌓이고, 앞의 요청이 끝나야 다음 요청이 전송됩니다. 스캔마다 자신의 로트를 기억하므로 로트가 바뀌면 대기 중인 스캔은 버려지고 늦은 응답은 화면을 건드리지 않습니다. 로트를 바꾸면 열려 있던 출고 창도 닫힙니다.',
      ),
      cost: all(
        'Một yêu cầu chậm sẽ giữ các lần quét phía sau. Với thao tác có ghi dữ liệu, đúng thứ tự quan trọng hơn nhanh.',
        'One slow request holds up the scans behind it. When every action writes data, the right order matters more than speed.',
        '느린 요청 하나가 뒤의 스캔을 붙잡습니다. 데이터를 기록하는 작업에서는 속도보다 순서가 중요합니다.',
      ),
    },
    {
      title: all(
        'Ghi lại điều người dùng làm, không phải trạng thái của trang',
        'Record what the person did, not what the page looks like',
        '페이지 상태가 아니라 사람이 한 일을 기록하기',
      ),
      hard: all(
        'Trình ghi đầu tiên hỏi trạng thái trang mỗi 0,3 giây. Nó bỏ sót phím Enter, các lựa chọn trong danh sách và nhiều cú bấm.',
        'The first recorder asked the page for its state every 0.3 seconds. It missed the Enter key, dropdown choices and many clicks.',
        '첫 기록기는 0.3초마다 페이지 상태를 물었습니다. Enter 키와 드롭다운 선택, 많은 클릭을 놓쳤습니다.',
      ),
      did: all(
        'Tôi làm lại để nghe thẳng sự kiện thật ở mọi tab và khung. Gõ nhiều lần vào một ô gộp thành một bước. Trang tự mở vì cú bấm trước đó không bị ghi thêm một bước “Mở trang”, nếu không lúc chạy lại sẽ mở hai lần.',
        'I rebuilt it to listen to real events in every tab and frame. Repeated typing in one field becomes one step. A page that opens because of the previous click is not recorded as a separate “Open” step, otherwise replay would open it twice.',
        '모든 탭과 프레임에서 실제 이벤트를 직접 감지하도록 다시 만들었습니다. 한 입력란에 여러 번 입력하면 한 단계로 합칩니다. 앞선 클릭 때문에 열린 페이지는 따로 “열기” 단계로 기록하지 않습니다. 그러지 않으면 재생할 때 두 번 열립니다.',
      ),
      cost: all(
        'Phải theo dõi nhiều tab và nhiều mốc thời gian hơn. Khi trang đích đổi bố cục, vẫn cần người sửa lại bước đó.',
        'There are more tabs and timings to track, and when a site changes its layout someone still has to repair that step.',
        '추적할 탭과 시점이 늘었고, 대상 사이트의 구조가 바뀌면 여전히 사람이 단계를 고쳐야 합니다.',
      ),
    },
    {
      title: all(
        'Hai hệ địa chỉ trong một form',
        'Two address systems, one form',
        '두 가지 주소 체계, 하나의 양식',
      ),
      hard: all(
        'Sau đợt sáp nhập phường xã tháng 7/2025, khách cần địa chỉ mới để lưu hồ sơ và địa chỉ cũ cho đơn vị vận chuyển, hóa đơn. Hai bên không khớp một đổi một: 3.181 trong 3.316 phường xã mới gộp từ nhiều nơi cũ, có nơi tới 15.',
        'After Vietnam merged its wards and communes in July 2025, customers need the new address on record and the old one for carriers and invoices. They do not match one to one: 3,181 of the 3,316 new wards combine several old ones, up to 15.',
        '2025년 7월 베트남의 행정구역 통합 이후, 저장용으로는 새 주소가, 운송사와 청구서용으로는 옛 주소가 필요합니다. 둘은 일대일로 대응하지 않습니다. 새 동 3,316곳 가운데 3,181곳은 옛 동 여러 곳을 합친 것이며, 많게는 15곳이 하나로 합쳐졌습니다.',
      ),
      did: all(
        'Tôi gộp hai form thêm và sửa thành một. Chọn bên này thì bên kia có gợi ý: một kết quả thì điền sẵn, nhiều kết quả thì hiện nút để chọn. Gợi ý tự động không ghi đè lựa chọn có sẵn, phường xã chưa khớp chỉ được báo. Địa chỉ cũ chỉ bị xóa khi khách đổi sang tỉnh mới không chứa tỉnh cũ đã chọn.',
        'I merged the add and edit flows into one form. Picking one side suggests the other: a single match is filled in, several appear as buttons. Suggestions never overwrite an existing choice, and a ward that does not match is only flagged. The old address is cleared only when the customer switches to a new province that does not include the old one.',
        '추가와 수정 흐름을 양식 하나로 합쳤습니다. 한쪽을 고르면 다른 쪽을 제안합니다. 결과가 하나면 채워 주고 여러 개면 버튼으로 보여 줍니다. 자동 제안은 이미 고른 값을 덮어쓰지 않고, 맞지 않는 동은 알리기만 합니다. 옛 주소는 고객이 옛 시·도를 포함하지 않는 새 시·도로 바꿀 때만 지워집니다.',
      ),
      cost: all(
        'Khách phải xác nhận nhiều ô hơn, và bảng đối chiếu cần tạo lại nếu ranh giới lại đổi.',
        'Customers confirm more fields, and the mapping has to be regenerated if boundaries change again.',
        '고객이 확인할 칸이 늘고, 경계가 다시 바뀌면 대조표를 새로 만들어야 합니다.',
      ),
    },
  ],
  results: [
    all(
      'Sản phẩm đang chạy thật tại guilink.vn.',
      'The product is live at guilink.vn.',
      '서비스는 guilink.vn에서 운영 중입니다.',
    ),
    all(
      'Lỗi khi gửi kết quả không còn dẫn tới một lần mua khác.',
      'A failed report no longer leads to another purchase.',
      '보고 실패가 더 이상 또 다른 구매로 이어지지 않습니다.',
    ),
    all(
      'Mỗi lần thất bại được gắn một trong 15 mã lý do, như bị trả giá cao hơn, phiên đã kết thúc hay trang đổi bố cục. Lỗi chưa nhận ra được có mã “chưa phân loại”.',
      'Every failure carries one of 15 reason codes, such as outbid, auction ended or page layout changed. Errors that match no rule are marked “unclassified”.',
      '실패마다 더 높은 입찰, 경매 종료, 페이지 구조 변경 등 15가지 사유 코드 중 하나가 붙습니다. 규칙에 맞지 않는 오류는 “미분류”로 표시됩니다.',
    ),
    all(
      'Phần đối chiếu địa chỉ có 19 bài kiểm thử tự động, bao phủ 10.035 phường xã cũ và 3.316 phường xã mới.',
      'Address matching has 19 automated tests and covers 10,035 old and 3,316 new wards.',
      '주소 대조에는 자동 테스트 19개가 있으며 옛 동 10,035곳과 새 동 3,316곳을 다룹니다.',
    ),
  ],
  next: all(
    'Phần lưu và gửi kết quả mua chưa có kiểm thử tự động, đó là việc tôi muốn làm trước. Màn theo dõi vẫn làm mới sau mỗi 2 đến 5 giây chứ chưa phải trực tiếp.',
    'Saving and reporting purchases has no automated tests yet, and that is what I would do first. The progress view still refreshes every 2 to 5 seconds rather than live.',
    '구매 결과 저장과 보고에는 아직 자동 테스트가 없어 가장 먼저 보완하고 싶습니다. 진행 화면은 실시간이 아니라 2~5초마다 새로 고칩니다.',
  ),
}
