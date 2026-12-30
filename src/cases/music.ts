import { all, type Case } from './types'

export const music: Case = {
  context: all(
    'Cả nhóm muốn nghe cùng một bài, cùng một lúc, mỗi người trên máy của mình. Một người làm DJ, ai cũng thêm bài từ YouTube được, trò chuyện và thả cảm xúc. Mỗi máy có trình phát riêng: máy này tải chậm, máy kia bị trình duyệt ghìm lại vì nằm ở tab ẩn. Tôi không dựng máy chủ đồng bộ riêng mà dùng Supabase, nên còn phải sống với giới hạn tin nhắn của gói miễn phí.',
    'A group wants to hear the same song at the same moment, each on their own device. One person is the DJ, anyone can add songs from YouTube, chat and react. Every device has its own player: one buffers, another is slowed down in a hidden tab. There is no custom sync server, only Supabase, so the app also has to live within the message limits of its free plan.',
    '여러 사람이 각자의 기기에서 같은 노래를 같은 순간에 듣고 싶어 합니다. 한 명이 DJ를 맡고, 누구나 YouTube에서 곡을 추가하고 채팅하고 리액션을 보낼 수 있습니다. 기기마다 플레이어가 따로 있어 어떤 기기는 버퍼링이 걸리고 어떤 기기는 숨겨진 탭에서 느려집니다. 별도 동기화 서버 없이 Supabase만 쓰므로 무료 요금제의 메시지 한도 안에서 동작해야 합니다.',
  ),
  period: all('06/2026 đến 11/2026', '06/2026 to 11/2026', '2026년 6월 ~ 11월'),
  mine: [
    all(
      'Ý tưởng và bản gốc: tài khoản, sảnh, phòng, hàng đợi, vai trò DJ và luật của phòng.',
      'The idea and the original app: accounts, lobby, rooms, queue, DJ role and room rules.',
      '아이디어와 원본 앱: 계정, 로비, 방, 대기열, DJ 역할, 방 규칙.',
    ),
    all(
      'Phần phát nhạc đồng bộ và lớp thời gian thực: tải lại dữ liệu phòng, trạng thái có mặt, vào ra kênh.',
      'Synchronised playback and the realtime layer: refetching the room, presence, joining and leaving channels.',
      '동기화 재생과 실시간 계층: 방 데이터 재조회, 접속 상태, 채널 입장과 퇴장.',
    ),
    all(
      'Chế độ game: bản đồ 2D, thế giới 3D bằng Three.js và trò đấu hai người.',
      'Game mode: the 2D map, the Three.js world and a two-player fighting game.',
      '게임 모드: 2D 지도, Three.js 월드, 2인 대전 게임.',
    ),
  ],
  others: all(
    'Hai người khác đóng góp lời bài hát và karaoke, thiết kế khung trò chuyện hiện tại, bảng thống kê và nhiều giao diện phòng.',
    'Two other contributors added lyrics and karaoke, the current chat design, room statistics and several room themes.',
    '다른 기여자 두 명이 가사와 노래방, 현재 채팅 디자인, 방 통계와 여러 테마를 더했습니다.',
  ),
  steps: [
    {
      name: all('Thêm bài', 'Add a song', '곡 추가'),
      text: all(
        'Giao diện kiểm tra luật phòng trước để báo sớm. Cơ sở dữ liệu kiểm tra lại đúng các luật đó rồi mới nhận bài.',
        'The interface checks the room rules first for a quick answer. The database checks the same rules again before accepting the song.',
        '화면에서 방 규칙을 먼저 확인해 바로 알려 주고, 데이터베이스가 같은 규칙을 다시 확인한 뒤 곡을 받습니다.',
      ),
    },
    {
      name: all('Báo cho cả phòng', 'Tell the room', '방에 알리기'),
      text: all(
        'Mỗi máy nhận tín hiệu “có thay đổi”, chờ 0,15 giây cho hết đợt rồi tải lại toàn bộ trạng thái phòng.',
        'Each device gets a “something changed” signal, waits 0.15 seconds for the burst to end, then refetches the whole room.',
        '각 기기는 “변경됨” 신호를 받고 0.15초 동안 몰린 신호가 끝나길 기다린 뒤 방 전체 상태를 다시 불러옵니다.',
      ),
    },
    {
      name: all('Bắt đầu bài', 'Start the song', '곡 시작'),
      text: all(
        'Máy của DJ xin bài tiếp theo. Cơ sở dữ liệu chọn bài và đóng dấu giờ bắt đầu.',
        'The DJ’s device asks for the next song. The database picks it and stamps the start time.',
        'DJ의 기기가 다음 곡을 요청하면 데이터베이스가 곡을 고르고 시작 시각을 기록합니다.',
      ),
    },
    {
      name: all('Phát đúng giây', 'Play the right second', '정확한 위치에서 재생'),
      text: all(
        'Mỗi máy tự tính giờ này bài phải ở giây thứ mấy, rồi phát từ đó. Vào muộn cũng nghe đúng đoạn.',
        'Each device works out which second the song should be at and plays from there. Latecomers land in the right place too.',
        '각 기기가 지금 몇 초여야 하는지 계산해 거기서부터 재생합니다. 늦게 들어와도 같은 부분을 듣습니다.',
      ),
    },
    {
      name: all('Chỉnh lệch', 'Correct drift', '어긋남 보정'),
      text: all(
        'Cứ 5 giây so một lần. Lệch quá 2 giây thì nhảy về đúng chỗ.',
        'Every 5 seconds the position is compared. More than 2 seconds off, and it jumps back.',
        '5초마다 위치를 비교해 2초 넘게 어긋나면 제자리로 옮깁니다.',
      ),
    },
  ],
  decisions: [
    {
      title: all(
        'Căn phòng giữ nhịp, không phải máy của DJ',
        'The room keeps the time, not the DJ’s player',
        '재생 시간의 기준은 DJ의 기기가 아니라 방입니다',
      ),
      hard: all(
        'Ở bản đầu, chỉ máy của DJ phát ra tiếng. Người khác thấy đĩa quay mà không nghe gì. Cho mọi máy cùng phát thì kéo theo chuyện tải chậm, tab bị ghìm và người vào muộn.',
        'In the first version only the DJ’s device made sound. Everyone else watched a spinning record in silence. Letting every device play brings buffering, slowed tabs and latecomers.',
        '첫 버전에서는 DJ의 기기에서만 소리가 났고 다른 사람은 돌아가는 레코드만 봤습니다. 모든 기기가 재생하게 하면 버퍼링, 느려진 탭, 늦게 온 사람 문제가 따라옵니다.',
      ),
      did: all(
        'Cơ sở dữ liệu chỉ giữ bốn điều: bài nào, đang phát hay dừng, giờ bắt đầu, và nếu đang dừng thì dừng ở đâu. Từ đó máy nào cũng tự tính được vị trí, nên không cần liên tục gửi “đang ở giây thứ mấy”. Máy của DJ cũng phải theo cùng chiếc đồng hồ đó.',
        'The database holds only four things: which song, playing or paused, when it started, and where it was paused. Any device can work out the position from that, so nobody has to keep broadcasting “I am at second 42”. Even the DJ’s player follows the same clock.',
        '데이터베이스에는 어떤 곡인지, 재생 중인지, 언제 시작했는지, 멈췄다면 어디서 멈췄는지 네 가지만 둡니다. 어느 기기든 여기서 위치를 계산하므로 “지금 42초”를 계속 보낼 필요가 없습니다. DJ의 플레이어도 같은 시계를 따릅니다.',
      ),
      cost: all(
        'Mỗi máy chỉ bám đồng hồ của phòng trong khoảng 2 giây, nên hai máy có thể lệch nhau nhiều hơn thế. Mỗi lần chỉnh là một cú nhảy nghe thấy được.',
        'Each device stays within about 2 seconds of the room clock, so two devices can be further apart than that. A correction is a jump you can hear.',
        '각 기기는 방의 시계와 약 2초 이내로만 맞으므로 두 기기 사이는 그보다 더 벌어질 수 있습니다. 보정할 때는 소리가 튀는 것이 들립니다.',
      ),
    },
    {
      title: all(
        'Đổi cả giao diện mà nhạc không ngắt',
        'Swap the whole interface without stopping the music',
        '화면 전체를 바꿔도 음악은 끊기지 않게',
      ),
      hard: all(
        'Thành viên chuyển qua lại giữa phòng nghe và thế giới game. Đó là hai màn hình riêng biệt, đổi theo cách thông thường sẽ hủy trình phát và cắt ngang bài hát.',
        'Members move between the listening room and the game world. These are two separate screens, and a normal switch would destroy the player and cut the song.',
        '멤버들은 청취방과 게임 월드를 오갑니다. 서로 다른 두 화면이라 일반적인 방식으로 전환하면 음악 플레이어가 제거되어 노래가 끊깁니다.',
      ),
      did: all(
        'Tôi đưa mọi thứ cần giữ lại khi chuyển màn hình lên một thành phần nằm trên cả hai màn hình: trình phát ẩn, trạng thái phòng và trạng thái có mặt. Phần game là gói riêng, chỉ tải khi có người vào; nếu nó hỏng, người chơi quay về phòng nghe và nhạc vẫn chạy.',
        'I moved everything that must survive into one component above both screens: the hidden player, the room state and presence. The game is a separate bundle, loaded only when someone enters. If it crashes, people return to the listening room and the music keeps playing.',
        '화면이 바뀌어도 유지되어야 하는 숨겨진 음악 플레이어, 방 상태, 접속 상태를 두 화면보다 상위에 있는 컴포넌트 하나로 옮겼습니다. 게임은 누군가 들어갈 때만 내려받는 별도 번들이며, 오류가 나면 청취방으로 돌아가고 음악은 계속 재생됩니다.',
      ),
      cost: all(
        'Có một thành phần chung phải biết về cả hai màn hình, và khi quay lại một kênh vừa rời thì phải chờ nó đóng xong.',
        'One shared component has to know about both screens, and rejoining a channel waits until the previous leave has finished.',
        '공용 컴포넌트 하나가 두 화면을 모두 알아야 하고, 방금 나간 채널에 다시 들어가려면 퇴장이 끝날 때까지 기다려야 합니다.',
      ),
      picture: {
        src: '/work/cases/music-hall.webp',
        width: 1100,
        height: 340,
        caption: all(
          'Sân khấu, bàn DJ và quầy nước của sảnh nhạc trong chế độ game.',
          'The stage, DJ booth and bar of the music hall in game mode.',
          '게임 모드 음악 홀의 무대와 DJ 부스, 바.',
        ),
      },
    },
    {
      title: all(
        'Một thế giới, người chơi 2D và 3D cùng đứng chung',
        'One world for both 2D and 3D players',
        '2D와 3D 플레이어가 함께 있는 하나의 세계',
      ),
      hard: all(
        'Trò chơi vốn có nhiều bản đồ nhỏ, mỗi cái một hệ tọa độ. Tôi muốn một thế giới 3D liền mạch mà không bỏ rơi người chơi 2D. Nếu cả phòng dùng chung một kênh, số tin nhắn tăng gần theo bình phương số người.',
        'The game had several small maps, each with its own coordinates. I wanted one continuous 3D world without leaving 2D players behind. With one channel for everybody, messages grow roughly with the square of the number of players.',
        '게임에는 좌표가 제각각인 작은 지도가 여러 개 있었습니다. 2D 플레이어를 소외시키지 않으면서 하나로 이어진 3D 세계를 만들고 싶었습니다. 모두가 한 채널을 쓰면 메시지 수가 인원의 제곱에 가깝게 늘어납니다.',
      ),
      did: all(
        'Mỗi bản đồ ngoài trời cũ trở thành một khu hình chữ nhật đặt cố định trong thế giới lớn, nên hai cách ghi tọa độ cùng chỉ một điểm. Các chức năng game trên máy chủ giữ nguyên, chỉ phần xử lý vị trí dùng chung phải đổi. Thế giới lớn được chia thành lưới: người chơi 3D nghe ô lưới mình đứng và các ô kế bên, nhiều nhất 9 ô, cộng thêm kênh của các bản đồ 2D trong vùng đó.',
        'Each old outdoor map became a rectangle at a fixed place in the big world, so both ways of writing a position mean the same point. The game functions on the server stayed as they were; only the shared position code had to change. 3D players listen to their own grid cell and its neighbours, 9 at most, plus the channels of the 2D maps inside that area.',
        '기존 야외 지도를 큰 세계 안의 고정된 사각형으로 놓아 두 좌표가 같은 점을 가리키게 했습니다. 서버의 게임 기능은 그대로 두고 공용 위치 처리 부분만 바꿨습니다. 3D 플레이어는 자기 칸과 이웃 칸을 최대 9칸까지 듣고, 그 범위에 있는 2D 지도의 채널도 함께 듣습니다.',
      ),
      cost: all(
        'Người chơi 3D phải gửi vị trí của mình theo hai đường, một cho 3D và một cho 2D, và hai cách vẽ phải luôn được giữ khớp nhau.',
        'A 3D player’s movement has to be sent two ways, once for 3D and once for 2D, and two renderers have to be kept in step.',
        '3D 플레이어의 이동은 3D용과 2D용 두 갈래로 보내야 하고, 두 렌더러를 계속 맞춰야 합니다.',
      ),
      picture: {
        src: '/work/cases/music-worlds.webp',
        width: 1600,
        height: 456,
        caption: all(
          'Cùng một khu vực: bản đồ 2D, thế giới 3D nhìn từ trên và nhìn dọc con đường.',
          'The same area as a 2D map, in 3D from above, and in 3D along the road.',
          '같은 구역을 2D 지도, 위에서 본 3D, 길을 따라 본 3D로 보여 줍니다.',
        ),
      },
    },
    {
      title: all(
        'Đấu trực tiếp mà không có máy chủ game',
        'A live fighting game without a game server',
        '게임 서버 없이 만드는 실시간 대전',
      ),
      hard: all(
        'Phím bấm của hai người đi qua hệ thống tin nhắn nên tới chậm vài khung hình. Nếu chờ đủ phím của đối thủ rồi mới chạy, nút nào cũng trễ thấy rõ.',
        'Both players’ inputs travel through a message relay and arrive several frames late. Waiting for the opponent before moving would make every button feel slow.',
        '두 사람의 입력은 메시지 중계를 거쳐 몇 프레임 늦게 도착합니다. 상대 입력을 기다렸다가 움직이면 모든 버튼이 느리게 느껴집니다.',
      ),
      did: all(
        'Máy không chờ mà chạy tiếp với phỏng đoán rằng đối thủ vẫn giữ phím cũ. Khi phím thật tới, trận đấu quay lại khung hình đó và tính lại. Mô phỏng chỉ dùng số nguyên nên hai máy luôn ra cùng kết quả, và cú hạ gục chỉ hiện khi đã chắc chắn.',
        'The game does not wait but runs on, guessing that the opponent keeps holding the same keys. When the real input arrives, it goes back to that frame and replays. The simulation uses whole numbers only, so both devices reach the same result, and a knock-out is shown only once it is certain.',
        '상대가 같은 키를 계속 누른다고 가정하고 바로 진행합니다. 실제 입력이 오면 그 프레임으로 돌아가 다시 계산합니다. 정수만 쓰므로 두 기기의 결과가 같고, KO는 확정된 뒤에만 보여 줍니다.',
      ),
      cost: all(
        'Nút bấm của chính mình vẫn trễ cố định vài khung hình, và đoán sai thì người chơi thấy hình giật về đúng chỗ. Đường truyền quá chậm sẽ bị từ chối trước trận.',
        'Your own buttons still have a fixed delay of a few frames, and a wrong guess shows as a visible correction. Links that are too slow are refused before the match.',
        '자신의 버튼에도 몇 프레임의 고정 지연이 있고, 예측이 틀리면 화면이 보정되는 것이 보입니다. 너무 느린 연결은 시작 전에 거절합니다.',
      ),
    },
  ],
  results: [
    all(
      'Từ chỗ chỉ DJ nghe được nhạc, giờ cả phòng cùng nghe, còn quyền điều khiển vẫn chỉ thuộc về DJ.',
      'The app went from music only the DJ could hear to music for the whole room, with control still limited to the DJ.',
      'DJ만 듣던 음악을 이제 방 전체가 함께 듣습니다. 제어 권한은 여전히 DJ에게만 있습니다.',
    ),
    all(
      'Thêm một danh sách 50 bài chỉ gây ra khoảng một lần tải lại, không phải 50.',
      'Adding a 50-song playlist causes about one refetch, not 50.',
      '50곡짜리 재생목록을 추가해도 다시 불러오기는 50번이 아니라 한 번 정도입니다.',
    ),
    all(
      'Phần chia ô đã qua mô phỏng 50 người đi lại cùng lúc: không ai mất dấu người bên cạnh, và mỗi máy 3D xử lý chưa tới một nửa số tin di chuyển so với một kênh chung (chưa tính bản sao cho người chơi 2D).',
      'The grid was tested in a simulation of 50 people walking at once: nobody lost a neighbour, and each 3D device handled less than half the movement messages of one shared channel (not counting the copies for 2D players).',
      '격자 방식은 50명이 동시에 걷는 시뮬레이션으로 확인했습니다. 이웃을 놓친 사람이 없었고, 3D 기기 하나가 처리한 이동 메시지는 한 채널을 쓸 때의 절반도 되지 않았습니다(2D 플레이어용 복사본 제외).',
    ),
  ],
  next: all(
    'Phần phát nhạc đang tin vào đồng hồ của từng máy, nên máy sai giờ sẽ nghe lệch. Dự án đã có sẵn cách lấy giờ máy chủ ở phần game; bước tiếp theo là dùng nó cho nhạc.',
    'Playback trusts each device’s own clock, so a device with the wrong time would be off. The game side already uses server time; the next step is to use it for music too.',
    '재생은 각 기기의 시계를 믿기 때문에 시간이 틀린 기기는 어긋납니다. 게임 쪽에서는 이미 서버 시간을 쓰고 있어 다음 단계는 음악에도 적용하는 것입니다.',
  ),
}
