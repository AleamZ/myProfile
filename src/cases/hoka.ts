import { all, type Case } from './types'

export const hoka: Case = {
  context: all(
    'HOKA là game chăm hồ cá và đấu bài trên điện thoại. Người chơi nuôi cá năm hệ, lai tạo để có chiêu mình muốn, rồi đưa ba con vào trận đấu theo lượt. Cái khó là sự tin tưởng: người chơi cần tin con số ghi trên lá bài, tin tỷ lệ lai tạo trên màn hình, và tin rằng rớt mạng không làm mất cá hay mất tiền.',
    'HOKA is a phone game about keeping a fish pond and fighting with cards. Players raise fish of five elements, breed them for the skills they want, then take three into turn-based battles. The hard part is trust: players must be able to believe the number on a card, the breeding odds on screen, and that a lost connection will not cost them a fish or their money.',
    'HOKA는 연못을 가꾸고 카드로 싸우는 모바일 게임입니다. 다섯 속성의 물고기를 키우고 원하는 기술이 나오도록 교배한 뒤 세 마리를 턴제 전투에 데려갑니다. 어려운 점은 신뢰입니다. 카드에 적힌 숫자, 화면의 교배 확률, 그리고 연결이 끊겨도 물고기나 돈을 잃지 않는다는 것을 믿을 수 있어야 합니다.',
  ),
  period: all('Từ 12/2026 đến nay', '12/2026 to now', '2026년 12월부터 현재까지'),
  mine: [
    all(
      'Phần client Unity: hồ cá, lai tạo, engine chiến đấu và phần dự báo sát thương, cùng các màn hình giao diện.',
      'The Unity client: pond, breeding, battle engine and damage forecast, and the interface screens.',
      'Unity 클라이언트: 연못, 교배, 전투 엔진과 피해 예측, 인터페이스 화면.',
    ),
    all(
      'Phần client cho các tính năng trực tuyến và luật chơi phía máy chủ.',
      'The client side of the online features, and the game rules used on the server.',
      '온라인 기능의 클라이언트 쪽과 서버에서 쓰는 게임 규칙.',
    ),
    all(
      'Trang giới thiệu tương tác: thử lai cá, xem trứng nở và xem đủ 20 chiêu.',
      'The interactive landing page: try breeding, watch an egg hatch and view all 20 skills.',
      '인터랙티브 소개 페이지: 교배 체험, 알 부화, 기술 20가지 보기.',
    ),
  ],
  others: all(
    'Nền tảng tài khoản và ví là một sản phẩm khác của SMEW. Mô hình 3D của cá, nhà cửa và đồ trang trí được tạo bằng công cụ AI.',
    'The account and wallet platform is a separate SMEW product. 3D models of the fish, buildings and decorations were generated with AI tools.',
    '계정과 지갑 플랫폼은 SMEW의 다른 제품입니다. 물고기, 건물, 장식의 3D 모델은 AI 도구로 만들었습니다.',
  ),
  steps: [
    {
      name: all('Chọn bài', 'Choose cards', '카드 고르기'),
      text: all(
        'Trận ba con bắt đầu với 6 lá bài, 3 năng lượng và 30 giây để chọn. Trong chiến dịch, đối thủ cho thấy nước đi sắp tới.',
        'A three-fish battle starts with 6 cards, 3 energy and 30 seconds. In the campaign, enemies show their next move.',
        '세 마리 전투는 카드 6장, 에너지 3, 30초로 시작합니다. 캠페인에서는 적이 다음 행동을 보여 줍니다.',
      ),
    },
    {
      name: all('Xem dự báo', 'See the forecast', '예측 보기'),
      text: all(
        'Lá bài đã chọn hiện sát thương dự kiến lên đúng mục tiêu, có tính cả những lá đánh trước nó.',
        'Each chosen card shows its expected damage on the target, counting the cards played before it.',
        '고른 카드는 앞서 낸 카드까지 계산해 대상에게 줄 예상 피해를 보여 줍니다.',
      ),
    },
    {
      name: all('Gửi đi', 'Send', '보내기'),
      text: all(
        'Điện thoại chỉ gửi những lá đã chọn. Máy chủ tính kết quả của cả lượt.',
        'The phone sends only the chosen cards. The server works out the whole round.',
        '휴대폰은 고른 카드만 보내고 서버가 라운드 전체를 계산합니다.',
      ),
    },
    {
      name: all('Diễn lại', 'Play it back', '재생'),
      text: all(
        'Máy chủ trả về danh sách từng bước, điện thoại diễn lại ở tốc độ x1 hoặc x2.',
        'The server returns an ordered list of steps and the phone plays them back at x1 or x2.',
        '서버가 순서대로 단계 목록을 돌려주면 휴대폰이 1배나 2배 속도로 재생합니다.',
      ),
    },
    {
      name: all('Nhận thưởng', 'Collect', '보상'),
      text: all(
        'Tiền, vật phẩm và sao lấy từ câu trả lời của máy chủ.',
        'Coins, loot and stars come from the server’s answer.',
        '코인과 전리품, 별은 서버의 응답에서 가져옵니다.',
      ),
    },
  ],
  decisions: [
    {
      title: all(
        'Con số trên lá bài phải đúng với kết quả',
        'The number on the card has to come true',
        '카드의 숫자는 실제 결과와 맞아야 합니다',
      ),
      hard: all(
        'Lấy công trừ thủ là sai ngay khi lá đánh trước đó tăng sức, gây bỏng, đổi thứ tự lượt hay phá khiên. Một dự báo sai còn tệ hơn không có, vì người chơi tính nước đi dựa vào nó.',
        'Attack minus defence is wrong as soon as an earlier card gives a boost, sets a burn, changes turn order or breaks a shield. A wrong preview is worse than none, because players plan around it.',
        '앞선 카드가 능력을 올리거나 화상을 입히거나 순서를 바꾸거나 방패를 깨면 공격력 빼기 방어력은 틀립니다. 플레이어가 그 숫자로 계획을 세우므로 틀린 예측은 없는 것보다 나쁩니다.',
      ),
      did: all(
        'Phần dự báo dựng lại đúng thứ tự ra đòn, đi qua từng lá trước đó rồi mới tính lá này. Khi chưa chắc trúng ai, nó hiện dấu hỏi. Một bài tự kiểm cho máy đánh ngẫu nhiên rồi so dự báo với kết quả của engine chiến đấu trong game.',
        'The forecast rebuilds the real order of play and walks through the earlier cards before it scores this one. When the target is uncertain, it shows a question mark. A self-check plays random battles and compares the forecast with the result from the game’s own battle engine.',
        '예측은 실제 순서를 다시 만들고 앞선 카드를 차례로 거친 뒤 이 카드를 계산합니다. 대상이 확실하지 않으면 물음표를 보여 줍니다. 자체 점검이 무작위 전투를 돌려 예측을 게임 내 전투 엔진의 결과와 비교합니다.',
      ),
      cost: all(
        'Một số luật nằm ở ba chỗ: phần dự báo, trận đấu trên máy và máy chủ, nên đổi luật là phải đổi cả ba. Đòn chí mạng không báo trước được nên không tính vào phép so.',
        'Some rules live in three places, the forecast, the battle on the phone and the server, so a rule change means changing all three. Critical hits cannot be known in advance and are left out of the comparison.',
        '일부 규칙이 예측, 휴대폰의 전투, 서버 세 곳에 있어 바꿀 때 모두 고쳐야 합니다. 치명타는 미리 알 수 없어 비교에서 뺍니다.',
      ),
      picture: {
        src: '/work/cases/hoka-forecast.webp',
        width: 1400,
        height: 646,
        caption: all(
          'Các lá đã chọn, và sát thương dự kiến kèm dấu hỏi hiện ngay trên thân cá đối thủ.',
          'Selected cards, with expected damage and a question mark shown on the enemy fish.',
          '고른 카드와 적 물고기 몸에 물음표와 함께 표시된 예상 피해.',
        ),
      },
    },
    {
      title: all(
        'Gen và ngoại hình là hai thứ khác nhau',
        'Genes and looks are two different things',
        '유전자와 겉모습은 서로 다릅니다',
      ),
      hard: all(
        'Nếu cá con chỉ mang những đặc điểm nhìn thấy được, việc lai tạo sẽ hết hay sau một đời. Trong game, cá đuôi đỏ vẫn phải có khả năng sinh ra đời cháu đuôi xanh, và người chơi phải hiểu được vì sao.',
        'If a young fish carries only the traits you can see, breeding stops being interesting after one generation. The game needs a red-tailed fish that can still give its grandchildren a blue tail, and players have to understand why.',
        '새끼에게 겉으로 보이는 특징만 있다면 교배의 재미는 한 세대에서 끝납니다. 빨간 꼬리 물고기도 손주에게 파란 꼬리를 물려줄 수 있어야 하고, 플레이어가 그 이유를 이해해야 합니다.',
      ),
      did: all(
        'Mỗi phần thân giữ tỷ lệ của cả năm hệ. Cá con lấy trung bình của bố mẹ, rồi rút một hệ để hiện ra ngoài, còn tỷ lệ gốc vẫn giữ nguyên. Màn xem trước và lúc rút thật trên máy chủ dùng cùng một công thức, nên tỷ lệ bạn thấy chính là tỷ lệ được dùng.',
        'Each body part stores a share of all five elements. A child takes the average of its parents, then one element is drawn to be seen while the shares stay as they are. The preview and the real draw on the server use the same formula, so the odds you see are the odds used.',
        '몸의 각 부위가 다섯 속성의 비율을 저장합니다. 새끼는 부모의 평균을 물려받고 그중 하나가 겉으로 드러나며 비율은 그대로 남습니다. 미리보기와 서버의 실제 추첨이 같은 공식을 쓰므로 보이는 확률이 곧 쓰이는 확률입니다.',
      ),
      cost: all(
        'Hai con cá nhìn giống hệt nhau vẫn có thể sinh con khác nhau, nên game phải có thêm bài giải thích.',
        'Two fish that look alike can have different young, so the game needs extra explanation.',
        '똑같아 보이는 두 물고기의 새끼가 다를 수 있어 게임에 설명이 더 필요합니다.',
      ),
      picture: {
        src: '/work/cases/hoka-genes.webp',
        width: 1400,
        height: 646,
        caption: all(
          'Bài học trong game: cá thuần một hệ và cá lai nhiều hệ.',
          'A lesson in the game: a pure fish and a hybrid.',
          '게임 속 설명. 순종 물고기와 교배종 물고기.',
        ),
      },
    },
    {
      title: all(
        'Mất kết nối không được dẫn tới mua hai lần',
        'A lost connection must not become a second purchase',
        '끊긴 연결이 두 번째 구매가 되지 않게',
      ),
      hard: all(
        'Mua trứng, ấp trứng hay bán cá đều do máy chủ quyết. Khi câu trả lời bị rơi mất, dòng chữ “Hãy thử lại” xúi người chơi làm lần nữa, trong khi lệnh cũ vẫn sẽ được gửi lại.',
        'Buying an egg, hatching and selling a fish are decided by the server. When the answer was lost, “Please try again” invited players to do it twice, while the first order would still be resent.',
        '알 구매, 부화, 물고기 판매는 서버가 결정합니다. 응답이 사라졌을 때 “다시 시도하세요”라는 문구는 두 번 하도록 부추겼고, 처음 요청도 다시 전송될 예정이었습니다.',
      ),
      did: all(
        'Lệnh được ghi vào máy với một mã riêng trước khi gửi, và lần gửi lại nào cũng dùng mã đó. Giao diện có ba kết quả thay vì hai: được, không được và chưa rõ. Khi chưa rõ, game nói rằng nó đang chờ và sẽ tự gửi lại.',
        'An order is saved on the phone with its own key before it is sent, and every resend uses that key. The interface knows three outcomes instead of two: accepted, refused and unknown. When unknown, the game says it is waiting and will resend by itself.',
        '요청은 보내기 전에 고유한 키와 함께 휴대폰에 저장하고 다시 보낼 때도 같은 키를 씁니다. 결과는 둘이 아니라 승인, 거절, 알 수 없음 세 가지입니다. 알 수 없을 때는 기다리는 중이며 알아서 다시 보낸다고 알려 줍니다.',
      ),
      cost: all(
        'Mỗi lúc chỉ có một lệnh được chờ xử lý, nên một lệnh bị kẹt sẽ giữ các lệnh sau lại.',
        'Only one order can be open at a time, so a stuck one holds back the next.',
        '한 번에 요청 하나만 열 수 있어 막히면 다음 요청도 기다립니다.',
      ),
    },
    {
      title: all(
        'Đo thao tác chạm bằng ngón tay, không bằng điểm ảnh',
        'Measure touch in fingers, not in pixels',
        '터치는 픽셀이 아니라 손가락으로 재기',
      ),
      hard: all(
        'Hai lỗi trái ngược cùng tồn tại. Chạm bình thường trên trang cuộn bị bỏ qua, vì ngưỡng 10 điểm ảnh chưa tới 1 mm trên máy đời mới. Còn chạm đúp nhanh lại trả lời luôn câu hỏi vừa mở ra.',
        'Two opposite faults lived side by side. Normal taps on scrolling pages were ignored, because a limit of 10 pixels is under 1 mm on a modern phone. And a fast double tap could answer a question it had only just opened.',
        '정반대의 문제 두 가지가 있었습니다. 최신 휴대폰에서 10픽셀은 1mm도 안 되어 스크롤 화면의 평범한 터치가 무시됐습니다. 반대로 빠른 두 번 터치는 방금 열린 질문에 바로 답해 버렸습니다.',
      ),
      did: all(
        'Ngưỡng cuộn giờ tính theo mật độ màn hình, khoảng 2,5 mm. Nút xác nhận bỏ qua 0,35 giây đầu sau khi hộp thoại mở. Nút có chiều cao nhỏ giữ nguyên hình dáng nhưng có vùng chạm lớn hơn.',
        'The scroll limit now follows screen density, about 2.5 mm. Confirm buttons ignore the first 0.35 seconds after a dialog opens. Buttons that are not very tall look the same but have a larger touch area.',
        '스크롤 기준을 화면 밀도에 맞춰 약 2.5mm로 바꿨습니다. 확인 버튼은 창이 열리고 0.35초 동안 입력을 무시합니다. 높이가 낮은 버튼은 모양은 그대로 두고 터치 영역만 넓혔습니다.',
      ),
      cost: all(
        'Người chơi thật nhanh đôi khi phải chạm lại nút xác nhận.',
        'Very fast players sometimes have to tap confirm again.',
        '아주 빠른 플레이어는 확인을 한 번 더 눌러야 할 때가 있습니다.',
      ),
    },
  ],
  results: [
    all(
      'Game chơi được với hồ cá, lai tạo, chiến dịch 27 ải, đấu một con và đấu đội ba con.',
      'A playable game with a pond, breeding, a 27-stage campaign, and solo and three-fish battles.',
      '연못, 교배, 27단계 캠페인, 한 마리 전투와 세 마리 전투를 즐길 수 있는 게임입니다.',
    ),
    all(
      'Mỗi cấp có 625 dáng cá, ghép lúc chạy từ 5 mô hình gốc của cấp đó (20 mô hình cho bốn cấp), không cần làm riêng từng con.',
      'Each level has 625 fish looks, assembled at run time from that level’s 5 source models (20 across four levels), with no model per combination.',
      '레벨마다 625가지 물고기 모습을 그 레벨의 원본 모델 5개(네 레벨 합계 20개)로 실행 중에 조립합니다. 조합마다 모델을 만들 필요가 없습니다.',
    ),
    all(
      'Giao diện có 16 ngôn ngữ, kèm công cụ tự kiểm bảng dịch có thiếu chỗ nào không.',
      'The interface runs in 16 languages, with a tool that checks the tables for missing text.',
      '인터페이스는 16개 언어를 지원하며 번역 누락을 점검하는 도구가 있습니다.',
    ),
  ],
  next: all(
    'Game đang ở các bản thử nghiệm và chưa có dữ liệu từ người chơi thật. Bước tiếp theo là cho vài người mới chơi thử, và đo hiệu năng trên điện thoại thật.',
    'The game is still in test builds with no data from real players. Next I want a few newcomers to try it, and to measure performance on real phones.',
    '게임은 아직 테스트 빌드이며 실제 플레이어 데이터가 없습니다. 다음에는 처음 접하는 사람 몇 명에게 플레이를 부탁하고, 실제 휴대폰에서 성능을 측정하려 합니다.',
  ),
}
