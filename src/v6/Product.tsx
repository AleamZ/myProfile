import { bar } from './sound'
import { useEffect, useState, useRef } from 'react'
import { Check, ArrowRight, PackageOpen, Play, Pause, SkipForward, RotateCcw } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { studies } from '../v5/studies'
import { works, words } from './catalog'

export default function Product({ index }: { index: number }) {
  const { lang } = useLang(),
    t = words(lang),
    { id } = works[index],
    study = studies(lang)[index]
  const [step, setStep] = useState(0)
  const [module, choose] = useState(0)
  const [unpacked, unpack] = useState(false)
  const [playing, play] = useState(false)
  const [seconds, seek] = useState(0)
  const [track, next] = useState(0)
  const [test, run] = useState(-1)
  const [range, period] = useState(0)
  const [point, inspect] = useState(4)
  const [orders, order] = useState(0)
  const [video, show] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const [silent, unavailable] = useState(false)
  function togglePlayer() {
    if (playing) {
      play(false)
      void audio.current?.suspend()
      return
    }
    try {
      audio.current ??= new AudioContext()
      void audio.current
        .resume()
        .then(() => {
          play(true)
          unavailable(false)
        })
        .catch(() => unavailable(true))
    } catch {
      unavailable(true)
    }
  }
  useEffect(
    () => () => {
      void audio.current?.close()
    },
    [],
  )
  useEffect(() => {
    if (playing && audio.current) bar(audio.current, track, seconds)
  }, [playing, track, seconds])
  const game = id === 'hamlet' || id === 'hoka'
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => seek((s) => (s + 1) % 60), 1000)
    return () => clearInterval(timer)
  }, [playing])
  useEffect(() => {
    if (test < 0 || test >= 4) return
    const timer = setTimeout(() => run(test + 1), 420)
    return () => clearTimeout(timer)
  }, [test])
  const stages =
    id === 'hamlet'
      ? [
          t('Ngôi làng', 'Village', '마을'),
          t('Câu cá', 'Fishing', '낚시'),
          t('Nhật ký', 'Journal', '일지'),
          t('Ban đêm', 'Night', '밤'),
        ]
      : id === 'hoka'
        ? [
            t('Bản đồ', 'Map', '지도'),
            t('Nuôi cá', 'Care', '돌보기'),
            t('Đấu trận', 'Battle', '전투'),
            t('Hồ cá', 'Pond', '연못'),
          ]
        : study.flow
  const selected = study.details?.[module]
  const chart = range ? [42, 83, 62, 96, 78, 53, 89] : [23, 64, 48, 71, 55, 81, 67]
  const tracks = ['Neon Rain', 'Paper Moon', 'Low Orbit']
  const files = ['App.tsx', 'Orders.tsx', 'useOrders.ts', 'api.ts']
  const gameImages =
    id === 'hamlet' ? ['village', 'fishing', 'journal', 'night'] : ['map', 'care', 'battle', 'care']
  return (
    <div className="lab" data-product={id}>
      <div className="lab-title">
        <strong>{t('Thử luồng sản phẩm', 'Explore the flow', '흐름 체험')}</strong>
        <small>
          {game
            ? t('Tư liệu trò chơi', 'Game footage', '게임 영상')
            : t('Mô phỏng · Dữ liệu mẫu', 'Simulation · Sample data', '시뮬레이션 · 예시 데이터')}
        </small>
      </div>
      {selected && (
        <div className="module-tree">
          {['Client', 'CRM', 'Automation'].map((name, n) => (
            <button
              key={name}
              aria-pressed={module === n}
              onClick={() => {
                choose(n)
                unpack(true)
              }}
            >
              {name}
              <small>
                {n === 1 ? t('Tham gia', 'Contributor', '참여') : t('Làm chính', 'Lead', '주 담당')}
              </small>
            </button>
          ))}
        </div>
      )}
      <div className="product-screen">
        {selected &&
          (!unpacked ? (
            <button className="parcel-open" onClick={() => unpack(true)}>
              <span className="box-model">
                <i />
                <i />
                <i />
              </span>
              <PackageOpen size={18} />
              {t('Mở kiện hàng', 'Open parcel', '소포 열기')}
            </button>
          ) : (
            <div className="parcel-view">
              <div className="console-line">
                <b>GUILINK</b>
                <span>JP → VN</span>
                <button
                  onClick={() => {
                    unpack(false)
                    order(0)
                    setStep(0)
                  }}
                >
                  <RotateCcw size={16} />
                  {t('Đặt lại', 'Reset', '초기화')}
                </button>
              </div>
              <div className="parcel-state" key={module}>
                <PackageOpen size={36} />
                <div>
                  <strong>{['Canvas bag · M', 'GL–001', 'Order workflow'][module]}</strong>
                  <p aria-live="polite">
                    {orders === 2
                      ? t(
                          'Yêu cầu trùng đã dừng. Đơn đầu vẫn trong hàng đợi.',
                          'Duplicate stopped. The first order stays queued.',
                          '중복 요청 중단. 첫 주문은 대기 중입니다.',
                        )
                      : orders === 1
                        ? stages[step]
                        : t('Chưa gửi đơn', 'Ready to submit', '주문 준비')}
                  </p>
                </div>
              </div>
              {module === 0 ? (
                <div className="order-parts">
                  <span>Canvas / M</span>
                  <span>× 1</span>
                  <b>¥ 1,200</b>
                </div>
              ) : module === 1 ? (
                <div className="order-parts">
                  <span>GL–001 · {orders ? 'Queued' : 'Draft'}</span>
                  {orders === 2 && <span>GL–002 · Duplicate</span>}
                </div>
              ) : (
                <div className="order-parts">
                  <code>queue [{orders ? 1 : 0}]</code>
                  <code>duplicates [{orders === 2 ? 1 : 0}]</code>
                </div>
              )}
              <button
                className="lab-action"
                onClick={() => {
                  order(orders === 2 ? 0 : orders + 1)
                  setStep(orders === 0 ? 1 : orders === 1 ? 3 : 0)
                }}
              >
                {orders === 0
                  ? t('Gửi đơn mẫu', 'Submit order', '주문 제출')
                  : orders === 1
                    ? t('Thử gửi trùng', 'Try a duplicate', '중복 요청')
                    : t('Thử lại', 'Reset', '초기화')}{' '}
                <ArrowRight size={16} />
              </button>
            </div>
          ))}
        {id === 'testops' && (
          <div className="test-run">
            <div className="console-line">
              <b>TestOps / Checkout</b>
              <button
                className="lab-action"
                disabled={test >= 0 && test < 4}
                onClick={() => run(0)}
              >
                <Play size={14} />
                {t('Chạy thử', 'Run suite', '테스트 실행')}
              </button>
            </div>
            {['UI · Checkout', 'POST /orders · 201', 'DB · order.id = 42', 'Report · 3/3'].map(
              (name, n) => (
                <div key={name} className="test-row">
                  <span>{name}</span>
                  {test > n ? <Check color="#68f4c6" /> : test === n ? '•••' : '—'}
                </div>
              ),
            )}
            <progress aria-label="Test" value={Math.max(test, 0)} max="4" />
          </div>
        )}
        {game &&
          (video ? (
            <video
              controls
              autoPlay
              muted
              playsInline
              src={
                id === 'hamlet'
                  ? '/projects/hamlet/assets/trailer-v6-2.mp4'
                  : '/projects/hoka/assets/gameplay/' + lang + '/gameplay.mp4'
              }
            />
          ) : (
            <button className="movie" onClick={() => show(true)}>
              <img
                key={step}
                alt={stages[step]}
                src={'/work/' + id + '-' + gameImages[step] + '.webp'}
              />
              <span>
                <Play size={18} />
                {id === 'hamlet' ? 'Trailer' : 'Gameplay'}
              </span>
            </button>
          ))}
        {id === 'sales-management' && (
          <div className="dashboard">
            <div className="console-line">
              <strong>
                {t('Doanh thu', 'Revenue', '매출')} · {chart[point]} M ₫
              </strong>
              <button className="lab-action" onClick={() => period(1 - range)}>
                {range
                  ? t('Tuần trước', 'Last week', '지난주')
                  : t('Tuần này', 'This week', '이번 주')}{' '}
                ⇄
              </button>
            </div>
            <div className="chart">
              {chart.map((v, i) => (
                <button
                  key={i}
                  aria-label={i + 1 + ' · ' + v + ' M ₫'}
                  aria-pressed={point === i}
                  onClick={() => inspect(i)}
                >
                  <i style={{ height: v + '%' }} />
                  <small>0{i + 1}</small>
                </button>
              ))}
            </div>
            <div className="console-line">
              <span>SKU–00{point + 1}</span>
              <span>
                {t('Tồn kho', 'In stock', '재고')} · {120 - chart[point]}
              </span>
            </div>
          </div>
        )}
        {id === 'music-together' && (
          <div className="player">
            <div className="record" data-playing={playing} />
            <div>
              <small>Music Together / {track + 1} of 3</small>
              <h3>{tracks[track]}</h3>
              <input
                type="range"
                min="0"
                max="59"
                value={seconds}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label={t('Vị trí', 'Position', '재생 위치')}
              />
              <div className="console-line">
                <button
                  aria-label={playing ? t('Dừng', 'Pause', '정지') : t('Phát', 'Play', '재생')}
                  onClick={togglePlayer}
                >
                  {playing ? <Pause /> : <Play />}
                </button>
                <button
                  aria-label={t('Bài tiếp', 'Next track', '다음 곡')}
                  onClick={() => {
                    next((track + 1) % 3)
                    seek(0)
                  }}
                >
                  <SkipForward />
                </button>
                0:{String(seconds).padStart(2, '0')}
              </div>
              <small>
                {silent
                  ? t('Không thể phát âm thanh', 'Audio unavailable', '오디오 사용 불가')
                  : t('Nhạc mẫu tạo trên máy', 'Locally generated music', '로컬 생성 음악')}
              </small>
            </div>
          </div>
        )}
        {id === 'genflow' && (
          <div className="graph">
            <div className="nodes">
              {files.map((f, i) => (
                <button key={f} aria-pressed={step === i} onClick={() => setStep(i)}>
                  {f}
                </button>
              ))}
            </div>
            <code>
              {step === 3
                ? 'export const api = …'
                : 'import { ' +
                  files[step + 1].split('.')[0] +
                  " } from './" +
                  files[step + 1].split('.')[0] +
                  "'"}
            </code>
            <p>
              {t('Được gọi bởi', 'Imported by', '참조 파일')} · {files[step - 1] ?? 'main.tsx'}
            </p>
          </div>
        )}
      </div>
      {selected && (
        <div className="module-description" aria-live="polite">
          <h3>{selected.title}</h3>
          <small>{selected.tech}</small>
          <p>{selected.body}</p>
          <p className="study-example">{selected.example}</p>
        </div>
      )}
      <div className="flow-select">
        {stages.map((label, n) => (
          <button
            key={label}
            aria-pressed={step === n}
            onClick={() => {
              setStep(n)
              show(false)
              if (selected) unpack(true)
            }}
          >
            <small>0{n + 1}</small>
            {label}
          </button>
        ))}
      </div>
      <div className="step-readout" aria-live="polite">
        {explain(id, t)[step]}
      </div>
    </div>
  )
}
type Translate = ReturnType<typeof words>
function explain(id: string, t: Translate) {
  const lines: Record<string, string[]> = {
    testops: [
      t('Tạo kịch bản thanh toán.', 'Build a checkout scenario.', '결제 시나리오 작성'),
      t('Kiểm tra phản hồi khi đặt hàng.', 'Check the order response.', '주문 응답 확인'),
      t('Đối chiếu mã đơn với bản ghi.', 'Match the order ID with its record.', '주문 ID 대조'),
      t('Chia sẻ báo cáo với nhóm.', 'Share the report with the team.', '팀과 보고서 공유'),
    ],
    hamlet: [
      t('Khám phá ngôi làng.', 'Explore the village.', '마을 탐험'),
      t('Câu cá bên hồ.', 'Fish by the lake.', '호수 낚시'),
      t('Theo dõi hành trình.', 'Track your journey.', '여정 기록'),
      t('Ngắm làng khi đêm xuống.', 'Visit the village after dark.', '밤의 마을'),
    ],
    hoka: [
      t('Mở bản đồ.', 'Explore the map.', '지도 탐색'),
      t('Chăm sóc cá.', 'Care for fish.', '물고기 돌보기'),
      t('Chọn đội hình chiến đấu.', 'Choose a battle team.', '전투 팀 선택'),
      t('Trở về hồ nuôi.', 'Return to the pond.', '연못 복귀'),
    ],
    'music-together': [
      t('Mở giao diện nghe nhạc.', 'Open the player.', '플레이어 열기'),
      t('Tham gia phòng nghe chung.', 'Join a listening room.', '청취방 입장'),
      t('Đồng bộ bài đang phát.', 'Sync the active track.', '곡 동기화'),
      t('Cập nhật hàng đợi và tin nhắn.', 'Update the queue and chat.', '대기열과 채팅 갱신'),
    ],
    genflow: [
      t('Bắt đầu từ file gốc.', 'Start with the entry file.', '진입점 선택'),
      t('Đọc các câu lệnh import.', 'Read import statements.', '가져오기 분석'),
      t('Lần theo liên kết phụ thuộc.', 'Follow module dependencies.', '의존성 추적'),
      t('Kiểm tra module cuối.', 'Inspect the leaf module.', '마지막 모듈 확인'),
    ],
    guilink: [
      t('Khách gửi yêu cầu mua hộ.', 'Customer submits a purchase.', '구매 요청'),
      t(
        'Kiểm tra trùng trước khi xếp hàng.',
        'Check duplicates before queuing.',
        '중복 확인 후 대기',
      ),
      t('Chạy từng bước theo điều kiện.', 'Execute conditional steps.', '조건별 실행'),
      t(
        'Đối chiếu kết quả mua và trạng thái gửi.',
        'Compare purchase and delivery of the result.',
        '구매와 전송 상태 대조',
      ),
    ],
    'sales-management': [
      t('Tra cứu mã hàng.', 'Look up a product code.', '상품 코드 조회'),
      t('Chọn kỳ báo cáo.', 'Select a reporting period.', '보고 기간 선택'),
      t('Cập nhật truy vấn theo bộ lọc.', 'Refresh filtered data.', '필터로 갱신'),
      t(
        'Đọc doanh thu của kỳ đã chọn.',
        'Read the revenue for that period.',
        '선택한 기간의 매출 확인',
      ),
    ],
  }
  return lines[id]
}
