import { all, type Case } from './types'

export const hamlet: Case = {
  context: all(
    'Hamlet Together là game mô phỏng đời sống làng quê trên điện thoại Android: câu cá, làm ruộng, dựng nhà, đi chợ và nói chuyện bên bếp lửa. Mọi đồng xu và con cá đều do máy chủ giữ, trong khi người chơi dùng mạng di động chập chờn và thường chỉ bấm bằng một ngón cái. Bài toán xuyên suốt: máy chủ quyết định, nhưng mỗi lần chạm vẫn phải có phản hồi ngay.',
    'Hamlet Together is a village life game for Android phones: fishing, farming, building a home, trading and talking by the campfire. The server owns every coin and every fish, while players have an unsteady mobile network and one thumb. The question running through the whole project: the server decides, yet every touch has to feel immediate.',
    'Hamlet Together는 안드로이드용 마을 생활 게임입니다. 낚시하고 농사짓고 집을 짓고 장을 보고 모닥불 옆에서 이야기합니다. 동전 하나, 물고기 하나까지 서버가 관리하는데, 플레이어는 불안정한 모바일 네트워크에서 엄지손가락 하나로 플레이합니다. 결정은 서버가 하되 손끝의 반응은 즉각적이어야 한다는 것이 프로젝트 전체의 과제였습니다.',
  ),
  period: all('Từ 11/2026', 'Since 11/2026', '2026년 11월부터'),
  mine: [
    all(
      'Phần client Unity: luồng câu cá, hàng đợi hành động, bản sao trạng thái máy chủ, hiển thị người chơi khác và điều khiển cảm ứng.',
      'The Unity client: the fishing flow, action queue, local copy of server state, other players and touch controls.',
      'Unity 클라이언트: 낚시 흐름, 행동 대기열, 서버 상태의 로컬 사본, 다른 플레이어 표시, 터치 조작.',
    ),
    all(
      'Luật chơi phía máy chủ nằm trong cùng kho mã, phần đồ họa cho di động và bản dựng Android.',
      'The server-side game rules kept in the same repository, mobile graphics work and the Android build.',
      '같은 저장소에 있는 서버 쪽 게임 규칙, 모바일 그래픽 작업, 안드로이드 빌드.',
    ),
    all(
      'Trang giới thiệu bằng HTML, CSS và JavaScript, không dùng framework.',
      'The landing page in plain HTML, CSS and JavaScript.',
      '프레임워크 없이 HTML, CSS, JavaScript로 만든 소개 페이지.',
    ),
  ],
  others: all(
    'Nền tảng tài khoản, ví và kết nối thời gian thực là gói có sẵn. Một số mô hình 3D là hàng có sẵn, dùng theo giấy phép của tác giả, hoặc tạo bằng công cụ AI rồi chỉnh lại.',
    'Accounts, wallet and realtime connections come from an existing platform package. Some 3D models are existing works used under their authors’ licences, or generated with an AI tool and then reworked.',
    '계정, 지갑, 실시간 연결은 기존 플랫폼 패키지를 씁니다. 일부 3D 모델은 제작자의 라이선스에 따라 가져다 쓴 것이거나 AI 도구로 만든 뒤 다듬은 것입니다.',
  ),
  steps: [
    {
      name: all('Quăng cần', 'Cast', '던지기'),
      text: all(
        'Chạm nút là nhân vật vung cần ngay. Khi phao chạm nước, điện thoại mới hỏi máy chủ, và máy chủ trừ mồi rồi bí mật chọn cá.',
        'The animation starts the moment you tap. When the float lands, the phone asks the server, which uses up the bait and secretly picks a fish.',
        '누르는 순간 동작이 시작됩니다. 찌가 물에 닿으면 휴대폰이 서버에 요청하고 서버는 미끼를 쓰고 몰래 물고기를 고릅니다.',
      ),
    },
    {
      name: all('Cắn câu', 'Bite', '입질'),
      text: all(
        'Điện thoại đếm tới lúc cá cắn, có trừ đi thời gian đã mất trên đường truyền, rồi rung và kêu.',
        'The phone counts down to the bite, subtracting the time lost on the network, then vibrates and plays a sound.',
        '휴대폰이 네트워크 지연 시간을 뺀 만큼 입질까지 카운트다운한 뒤 진동과 소리로 알립니다.',
      ),
    },
    {
      name: all('Kéo cá', 'Reel', '릴 감기'),
      text: all(
        'Trò kéo cá chạy ngay trên máy với 20 nhịp mỗi giây và chỉ ghi lại lúc ngón tay nhấn xuống, thả ra.',
        'The reel game runs on the phone at 20 steps per second and records only when the finger presses and releases.',
        '릴 감기 게임은 휴대폰에서 초당 20단계로 돌며, 손가락으로 누르고 뗀 순간만 기록합니다.',
      ),
    },
    {
      name: all('Xác nhận', 'Confirm', '확인'),
      text: all(
        'Máy chủ phát lại đúng những lần nhấn đó và tự ra kết quả.',
        'The server replays those same presses and reaches the result itself.',
        '서버가 같은 입력을 다시 재생해 스스로 결과를 냅니다.',
      ),
    },
    {
      name: all('Nhận cá', 'Catch', '획득'),
      text: all(
        'Thẻ cá hiện tên loài, cân nặng và giá do máy chủ tính.',
        'The catch card shows the species, weight and price worked out by the server.',
        '물고기 카드에 서버가 계산한 종류, 무게, 가격이 나옵니다.',
      ),
    },
  ],
  decisions: [
    {
      title: all(
        'Kéo cá trên máy, máy chủ kiểm lại',
        'Reel on the phone, let the server check',
        '릴 감기는 휴대폰에서, 검증은 서버에서',
      ),
      hard: all(
        'Bản đầu chạy trò kéo cá trên máy chủ và gửi trạng thái về 20 lần mỗi giây, nên cảm giác điều khiển phụ thuộc hẳn vào mạng. Mỗi người lại chỉ vào được một phòng trực tuyến một lúc: đang câu thì không thấy được người bên cạnh.',
        'The first version ran the reel game on the server and sent 20 updates a second, so the feel depended entirely on the network. A player can also be in only one online room at a time: while fishing, they could not see the people beside them.',
        '첫 버전은 릴 감기 게임을 서버에서 돌리고 초당 20번 상태를 보내, 조작감이 전적으로 네트워크에 달려 있었습니다. 게다가 플레이어는 한 번에 온라인 방 하나에만 들어갈 수 있어, 낚시하는 동안 옆 사람을 볼 수 없었습니다.',
      ),
      did: all(
        'Tôi viết lại trò kéo cá thành một mô phỏng luôn cho cùng kết quả: chỉ dùng số nguyên, nhịp cố định, số ngẫu nhiên sinh từ một seed cho trước. Điện thoại chơi ngay tại chỗ rồi gửi danh sách lần nhấn. Máy chủ chạy lại đúng thuật toán đó và trao cá theo kết quả của chính nó.',
        'I rewrote the reel as a simulation that always gives the same result: whole numbers only, fixed steps, seeded randomness. The phone plays it locally and sends the list of presses. The server runs the same algorithm and awards the fish from its own result.',
        '릴 감기 게임을 항상 같은 결과가 나오는 시뮬레이션으로 다시 작성했습니다. 정수만 쓰고, 간격은 고정이며, 난수에는 시드를 줍니다. 휴대폰에서 바로 플레이한 뒤 입력 목록을 보내면, 서버가 같은 알고리즘을 실행해 자체 계산 결과에 따라 물고기를 지급합니다.',
      ),
      cost: all(
        'Một thuật toán nay tồn tại hai bản, C# và SQL, phải sửa cùng lúc. Ba ván mẫu chung canh chừng để hai bản không lệch nhau.',
        'The algorithm now exists twice, in C# and SQL, and both must change together. Three shared reference runs catch any drift.',
        '같은 알고리즘이 C#과 SQL 두 벌로 존재해 함께 고쳐야 합니다. 공용 기준 게임 세 판이 어긋남을 잡아냅니다.',
      ),
      picture: {
        src: '/work/cases/hamlet-reel.webp',
        width: 1600,
        height: 900,
        caption: all(
          'Trò kéo cá: giữ màn hình để nâng vùng xanh, thả ra để hạ.',
          'The reel game: hold to raise the green zone, let go to lower it.',
          '릴 감기 게임. 화면을 누르고 있으면 초록 구역이 올라가고, 떼면 내려갑니다.',
        ),
      },
    },
    {
      title: all(
        'Mạng chập chờn không được khiến người chơi mua hai lần',
        'A shaky network must not cause a double purchase',
        '네트워크가 불안정해도 두 번 구매되어서는 안 됩니다',
      ),
      hard: all(
        'Trên mạng di động, máy chủ có thể đã nhận lệnh mà câu trả lời lại rơi mất. Nếu cứ thế gửi lại thì sẽ mua hoặc bán hai lần. Chạm nhanh hai cái cũng dễ thành hai lệnh trái ngược.',
        'On a mobile network the server may have accepted a command while its answer was lost. A naive retry buys or sells twice. A quick double tap can also send two conflicting commands.',
        '모바일 네트워크에서는 서버가 명령을 받았는데 응답만 사라질 수 있습니다. 단순히 다시 보내면 두 번 사거나 팔게 됩니다. 빠르게 두 번 누르면 서로 어긋나는 명령이 갈 수도 있습니다.',
      ),
      did: all(
        'Hầu hết hành động đi qua một cửa chung. Ở đó mỗi thao tác của người chơi có một mã riêng, gửi lại vẫn dùng mã cũ nên máy chủ nhận ra đó là lệnh lặp. Mỗi mảng như cửa hàng, ruộng hay câu cá có hàng đợi riêng, chạy từng lệnh một.',
        'Most actions go through one shared door. There, each player action gets its own key, and a retry reuses it so the server recognises the repeat. Each area, such as the shop, the farm or fishing, has its own queue and runs one command at a time.',
        '대부분의 행동은 하나의 공용 창구를 거칩니다. 거기서 행동마다 고유한 키를 붙이고 다시 보낼 때도 같은 키를 써서, 서버가 중복 요청임을 알아봅니다. 상점, 농장, 낚시마다 대기열이 있어 한 번에 명령 하나씩 처리합니다.',
      ),
      cost: all(
        'Mọi thứ dính tới tiền hay đồ đều phải chờ một lượt đi về. Chỉ di chuyển và hoạt ảnh là tức thì.',
        'Anything involving coins or items waits for a round trip. Only movement and animation are immediate.',
        '돈이나 아이템이 걸린 일은 서버의 응답을 기다려야 합니다. 이동과 애니메이션만 즉시 반응합니다.',
      ),
    },
    {
      title: all(
        'Cây đã hái không được mọc lại',
        'A harvested crop must not come back',
        '수확한 작물이 되살아나지 않게',
      ),
      hard: all(
        'Yêu cầu tải toàn bộ trạng thái gửi đi trước lúc thu hoạch có thể trả về sau khi đã thu hoạch, rồi vẽ lại cây cũ lên luống vừa hái.',
        'A full state request sent before the harvest can arrive after it, and draw the old crop back onto an empty bed.',
        '수확 전에 보낸 전체 상태 요청이 수확 뒤에 도착해 빈 밭에 예전 작물을 다시 그릴 수 있습니다.',
      ),
      did: all(
        'Mỗi yêu cầu có số thứ tự, và mỗi luống đất nhớ lần thay đổi cuối của mình. Dữ liệu trạng thái chỉ được phép cập nhật một luống nếu yêu cầu lấy dữ liệu đó được gửi sau lần thay đổi cuối của luống. Đồng hồ đếm theo giờ máy chủ, nên chỉnh giờ điện thoại cũng không ảnh hưởng.',
        'Every request is numbered, and each bed remembers its last change. A snapshot may update a bed only if it was sent after that change. Timers follow server time, so changing the phone’s clock makes no difference.',
        '요청마다 번호를 붙이고 밭마다 마지막 변경을 기억합니다. 그 변경 뒤에 보낸 상태만 밭을 갱신할 수 있습니다. 타이머는 서버 시간을 따르므로 휴대폰 시계를 바꿔도 소용없습니다.',
      ),
      cost: all(
        'Đây là một trong những đoạn mã rắc rối nhất của game, và phải dọn các mốc cũ thật cẩn thận.',
        'This is some of the most intricate code in the game, and old records have to be cleaned up with care.',
        '게임에서 가장 까다로운 코드 가운데 하나이며, 오래된 기록을 조심스럽게 정리해야 합니다.',
      ),
    },
    {
      title: all(
        'Hiện đủ mọi người trong giới hạn vẽ của điện thoại',
        'Show everyone within a fixed drawing budget',
        '정해진 그리기 예산 안에서 모두 보여 주기',
      ),
      hard: all(
        'Một phòng làng chứa tới 64 người, và tụ họp chính là lý do người ta chơi. Nhưng mỗi nhân vật đầy đủ có hàng chục nghìn tam giác, điện thoại không vẽ nổi 64 người như vậy.',
        'A village room holds up to 64 people, and gathering is the point of the game. But one full character has tens of thousands of triangles, and a phone cannot draw 64 of them.',
        '마을 방에는 최대 64명이 들어가며, 함께 모이는 것이 이 게임의 핵심입니다. 하지만 온전한 캐릭터 하나가 삼각형 수만 개라 휴대폰은 64명을 그릴 수 없습니다.',
      ),
      did: all(
        'Ai cũng có trước một thân hình đơn giản, rẻ để vẽ. Phần còn lại của giới hạn đó dành để nâng cấp những người đứng gần nhất. Máy yếu tự chuyển sang hiện 12 người, trừ khi người chơi đã tự chọn.',
        'Everyone first gets a simple body that is cheap to draw. The rest of the budget upgrades the nearest people. Weak phones switch to showing 12 people, unless the player has chosen a number.',
        '우선 모든 캐릭터에 적은 비용으로 그릴 수 있는 단순한 모델을 적용합니다. 남은 예산은 가까이 있는 사람부터 자세히 그리는 데 씁니다. 성능이 낮은 기기에서는 플레이어가 인원수를 직접 정하지 않는 한 12명만 표시합니다.',
      ),
      cost: all(
        'Khi rất đông, người ở xa trông thô thấy rõ.',
        'In a dense crowd, distant people look clearly rough.',
        '사람이 아주 많으면 멀리 있는 사람이 눈에 띄게 거칠어 보입니다.',
      ),
    },
  ],
  results: [
    all(
      'Bản cài Android giảm từ 1.044 MB xuống 314 MB trong ngày 20/11/2026, nhờ nén ảnh bề mặt ngay lúc nhập mô hình. Thêm nội dung về sau, bản 0.2.4 là 524 MB.',
      'The Android bundle went from 1,044 MB to 314 MB on 20 November 2026 by compressing textures as models are imported. With later content, version 0.2.4 is 524 MB.',
      '안드로이드 번들은 2026년 11월 20일에 모델을 가져올 때 텍스처를 압축해 1,044MB에서 314MB로 줄었습니다. 이후 콘텐츠가 늘어 0.2.4 버전은 524MB입니다.',
    ),
    all(
      'Các mức chi tiết theo khoảng cách bớt 60% số tam giác ở bản đồ làng, đo trên cùng một khung hình.',
      'Distance-based detail levels cut triangles by 60% on the village map, measured on the same frozen frame.',
      '거리에 따른 세부 단계로 마을 지도의 삼각형이 같은 프레임 기준 60% 줄었습니다.',
    ),
    all(
      'Một con bot tự chơi game và chụp màn hình để phát hiện lỗi.',
      'A bot plays the game by itself and takes screenshots to catch problems.',
      '봇이 스스로 게임을 진행하며 스크린샷을 찍어 문제를 찾아냅니다.',
    ),
  ],
  next: all(
    'Game đang ở giai đoạn thử nghiệm nội bộ. Việc cần làm tiếp là giảm dung lượng thêm một lượt và đo tốc độ khung hình trên điện thoại thật, vì đến giờ tôi chỉ mới có số liệu về lượng hình phải vẽ.',
    'The game is in internal testing. Next come another pass on download size and frame-rate measurements on real phones, because so far I only have figures for how much is drawn.',
    '게임은 내부 테스트 단계입니다. 다음은 용량을 한 번 더 줄이고 실제 휴대폰에서 프레임 속도를 재는 일입니다. 지금까지는 그리는 양에 대한 수치만 있습니다.',
  ),
}
