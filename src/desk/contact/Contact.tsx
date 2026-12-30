import './contact.css'
import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { mail } from '../../v6/catalog'
import { useText, type AppProps, type Tr } from '../kit'
import { blanks, mailLink, tooLong } from './letter'

type Id = 'job' | 'project' | 'hello'
type Letter = { subject: string; body: string }
const starters = (t: Tr): { id: Id; name: string; letter: Letter }[] => [
  {
    id: 'job',
    name: t('Một công việc', 'A job', '채용 제안'),
    letter: {
      subject: t(
        'Vị trí Frontend tại [công ty]',
        'Frontend role at [company]',
        '[회사]의 프론트엔드 포지션',
      ),
      body: t(
        'Chào Đạt,\n\nTôi là [tên], đang tuyển vị trí Frontend cho [công ty]. Tôi đã xem portfolio của bạn và muốn trao đổi thêm.\n\nBạn có thể nói chuyện vào lúc nào?\n\nCảm ơn bạn.',
        'Hi Dat,\n\nI am [name], hiring a frontend developer for [company]. I have seen your portfolio and would like to talk.\n\nWhen would suit you?\n\nThank you.',
        '안녕하세요, Dat님.\n\n[회사]에서 프론트엔드 개발자를 채용 중인 [이름]입니다. 포트폴리오를 보고 이야기를 나누고 싶어 연락드립니다.\n\n언제 시간이 괜찮으신가요?\n\n감사합니다.',
      ),
    },
  },
  {
    id: 'project',
    name: t('Một dự án', 'A project', '프로젝트 의뢰'),
    letter: {
      subject: t('Trao đổi về một dự án', 'A project I need help with', '프로젝트 문의'),
      body: t(
        'Chào Đạt,\n\nTôi là [tên]. Tôi cần làm [sản phẩm] cho [người dùng].\n\nTôi muốn hoàn thành vào [thời gian]. Bạn cần biết thêm gì để bắt đầu?\n\nCảm ơn bạn.',
        'Hi Dat,\n\nI am [name]. I need to build [product] for [users].\n\nI hope to have it ready by [date]. What else would you need to know to start?\n\nThank you.',
        '안녕하세요, Dat님.\n\n[이름]입니다. [사용자]를 위한 [제품]을 만들려고 합니다.\n\n[시기]까지 완성하고 싶습니다. 시작하려면 어떤 정보가 더 필요하신가요?\n\n감사합니다.',
      ),
    },
  },
  {
    id: 'hello',
    name: t('Chào hỏi', 'Just a hello', '가벼운 인사'),
    letter: {
      subject: t('Chào Đạt', 'Hello Dat', '안녕하세요, Dat님'),
      body: t(
        'Chào Đạt,\n\nTôi vừa xem portfolio của bạn và muốn gửi lời chào.\n\n',
        'Hi Dat,\n\nI just looked through your portfolio and wanted to say hello.\n\n',
        '안녕하세요, Dat님.\n\n포트폴리오를 보고 인사드리고 싶어 메일을 보냅니다.\n\n',
      ),
    },
  },
]

export default function Contact({ shown }: AppProps) {
  const { lang, t } = useText(),
    { t: shared } = useLang()
  const all = starters(t)
  const [id, pick] = useState<Id>('job')
  // Each starter keeps its own text, so trying another one never throws away what was typed.
  const [typed, type] = useState<Partial<Record<Id, Letter>>>({})
  const [sent, send] = useState(false)
  const letter = typed[id] ?? all.find((one) => one.id === id)!.letter
  const write = (part: Partial<Letter>) => {
    type({ ...typed, [id]: { ...letter, ...part } })
    send(false)
  }
  const link = mailLink(mail, letter.subject, letter.body),
    left = blanks(letter.subject + '\n' + letter.body)
  const time = useTime(shown)
  const at = (options: Intl.DateTimeFormatOptions) =>
    time.toLocaleString(lang, { timeZone: 'Asia/Ho_Chi_Minh', ...options })
  const clock = at({ hour: '2-digit', minute: '2-digit', hour12: false })
  const links = (
    <p className="ct-links">
      <a href="https://www.linkedin.com/in/aleamz/" target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
      <a href="https://github.com/AleamZ" target="_blank" rel="noopener noreferrer">
        GitHub
      </a>
      <a href="https://www.facebook.com/Aleam007" target="_blank" rel="noopener noreferrer">
        Facebook
      </a>
    </p>
  )
  return (
    <div className="ct">
      <aside>
        <div className="ct-me">
          <img src="/portrait.png" width="145" height="193" alt="" />
          <div>
            <h2>{t('Viết cho tôi', 'Write to me', '메일 보내기')}</h2>
            <p className="ct-free">{shared.aside.available}</p>
          </div>
        </div>
        <p className="ct-time">
          <b>{clock}</b>
          {shared.aside.city}, {at({ weekday: 'long' })}
        </p>
        <h3>{t('Bạn viết về việc gì?', 'What is it about?', '어떤 내용인가요?')}</h3>
        <ul className="ct-kinds">
          {all.map((one) => (
            <li key={one.id}>
              <button
                aria-pressed={one.id === id}
                onClick={() => {
                  pick(one.id)
                  send(false)
                }}
              >
                <b>{one.name}</b>
                <span>{(typed[one.id] ?? one.letter).subject}</span>
              </button>
            </li>
          ))}
        </ul>
        {links}
      </aside>
      <div className="ct-letter">
        <div className="ct-stamp" data-sent={sent} aria-hidden="true">
          <img src="/work/hamlet-fishing.webp" alt="" />
          {sent && (
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" />
              <circle className="ct-ink" cx="60" cy="60" r="38" />
              <text x="60" y="57">
                {clock}
              </text>
              <text x="60" y="74">
                {at({ day: '2-digit', month: '2-digit' })}
              </text>
            </svg>
          )}
        </div>
        <div className="ct-to">
          <span>{t('Gửi tới', 'To', '받는 사람')}</span>
          <b>
            {mail.split('@')[0]}
            <wbr />@{mail.split('@')[1]}
          </b>
          <Copy text={mail} label={t('Chép địa chỉ', 'Copy address', '주소 복사')} />
        </div>
        <label className="ct-subject">
          <span>{t('Tiêu đề', 'Subject', '제목')}</span>
          <input
            value={letter.subject}
            maxLength={150}
            onChange={(e) => write({ subject: e.target.value })}
          />
        </label>
        <label className="ct-body">
          <span className="heard">{t('Nội dung thư', 'Message', '내용')}</span>
          <textarea value={letter.body} onChange={(e) => write({ body: e.target.value })} />
        </label>
        <div className="ct-send">
          <a className="go" href={link} onClick={() => send(true)}>
            {t('Mở trong ứng dụng email', 'Open in my mail app', '내 메일 앱에서 열기')}
          </a>
          <Copy
            text={letter.subject + '\n\n' + letter.body}
            label={t('Chép nội dung', 'Copy message', '내용 복사')}
          />
          <p role="status">
            {sent
              ? t(
                  'Hãy bấm gửi trong ứng dụng email của bạn. Nếu không có gì mở ra, bạn chép địa chỉ và nội dung nhé.',
                  'Now press send in your mail app. If nothing opened, copy the address and the message instead.',
                  '이제 메일 앱에서 보내기를 누르세요. 아무것도 열리지 않으면 주소와 내용을 복사해 주세요.',
                )
              : tooLong(link)
                ? t(
                    'Thư khá dài nên vài ứng dụng email có thể cắt bớt. Bạn nên chép nội dung trước.',
                    'This is a long message and some mail apps may cut it. Copy it first to be safe.',
                    '내용이 길어 일부 메일 앱에서 잘릴 수 있습니다. 먼저 내용을 복사해 두세요.',
                  )
                : left > 0
                  ? t(
                      `Còn ${left} chỗ trong [ngoặc vuông] để bạn điền.`,
                      left > 1
                        ? `${left} parts in [brackets] are for you to fill in.`
                        : 'One part in [brackets] is for you to fill in.',
                      `[대괄호] 안의 ${left}곳을 채워 주세요.`,
                    )
                  : t(
                      'Thư chỉ gửi đi khi bạn bấm gửi trong ứng dụng email. Trang này không lưu gì.',
                      'Nothing is sent until you press send in your mail app. This site stores nothing.',
                      '메일 앱에서 보내기를 눌러야 전송됩니다. 이 사이트는 아무것도 저장하지 않습니다.',
                    )}
          </p>
        </div>
      </div>
      {links}
    </div>
  )
}

function useTime(on: boolean) {
  const [now, tick] = useState(() => new Date())
  useEffect(() => {
    if (!on) return
    const timer = setInterval(() => tick(new Date()), 10_000)
    return () => clearInterval(timer)
  }, [on])
  return now
}

function Copy({ text, label }: { text: string; label: string }) {
  const { t } = useText()
  const [copied, copy] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <button
      className="ct-copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          copy(true)
          clearTimeout(timer.current)
          timer.current = window.setTimeout(() => copy(false), 2300)
        } catch {
          // Some browsers block the clipboard. The text can then be copied by hand.
          window.prompt(label, text)
        }
      }}
    >
      <span aria-hidden={copied}>{label}</span>
      <span role="status">{copied && t('Đã chép', 'Copied', '복사됨')}</span>
    </button>
  )
}
