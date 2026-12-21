import { useEffect, useRef, useState } from 'react'
import { Terminal, Keyboard, X, ArrowUpRight } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { commandFor, commands, cv, mail, words, works, chapters } from './catalog'
import { EXPERIENCE } from '../data/experience'

export function Workspace({ open, rgb }: { open: () => void; rgb: () => void }) {
  const { lang } = useLang(),
    tr = words(lang)
  return (
    <section id="workspace">
      <div className="copy">
        <div className="kicker">
          AleamZ <i /> Workspace
        </div>
        <h2>
          {tr('Bàn làm việc', 'My workspace', '작업 공간')}
          <em>.</em>
        </h2>
        <p>
          {tr(
            'Chạm vào màn hình để mở terminal. Thử lệnh projects để xem sản phẩm hoặc play để chơi cùng robot.',
            'Select the monitor to open my terminal. Try projects to see my work or play for a quick game.',
            '모니터를 눌러 터미널을 열고 projects 또는 play 명령어를 입력하세요.',
          )}
        </p>
        <div className="actions">
          <button className="cta" onClick={open}>
            <Terminal size={18} />
            Terminal
          </button>
          <button onClick={rgb}>
            <Keyboard size={20} />
            RGB
          </button>
        </div>
      </div>
      <div className="desk-hit">
        <button onClick={open} aria-label={tr('Mở màn hình', 'Open monitor', '모니터 열기')} />
        <button
          onClick={rgb}
          aria-label={tr('Đổi màu bàn phím', 'Change keyboard lighting', '키보드 조명 변경')}
        />
      </div>
    </section>
  )
}
function Game() {
  const { lang } = useLang(),
    tr = words(lang)
  const [score, setScore] = useState(0),
    [target, setTarget] = useState(4)
  return (
    <div>
      <p>
        {score === 6
          ? tr('Đã bắt được robot!', 'Robot captured!', '로봇을 잡았습니다!')
          : tr('Bắt robot', 'Catch the robot', '로봇 잡기')}{' '}
        · {score}/6
      </p>
      {score === 6 ? (
        <button onClick={() => setScore(0)}>↻ {tr('Chơi lại', 'Replay', '다시 하기')}</button>
      ) : (
        <div className="catch-grid">
          {Array.from({ length: 9 }, (_, i) => (
            <button
              key={i}
              aria-label={i === target ? 'Robot' : String(i + 1)}
              onClick={() => {
                if (i === target) {
                  setScore(score + 1)
                  setTarget((target + 1 + Math.floor(Math.random() * 8)) % 9)
                }
              }}
            >
              {i === target ? <img alt="" src="/bot.svg" /> : '·'}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
export function Console({ close }: { close: () => void }) {
  const { lang } = useLang(),
    tr = words(lang)
  const [history, log] = useState<string[]>(['help'])
  const field = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
    field.current?.focus()
  }, [])
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [history])
  function run(raw: string) {
    const cmd = commandFor(raw)
    if (cmd === 'download-cv') {
      const a = document.createElement('a')
      a.href = cv
      a.download = ''
      a.click()
    }
    log((previous) => (cmd === 'clear' ? [] : [...previous.slice(-14), cmd]))
    if (field.current) {
      field.current.value = ''
      field.current.focus()
    }
  }
  const link = (id: string, label: string) => (
    <a key={id} href={'#' + id} onClick={close}>
      {label}
      <ArrowUpRight size={15} />
    </a>
  )
  function output(cmd: string) {
    switch (cmd) {
      case 'whoami':
        return 'Nguyen Tien Dat / Creative Frontend Developer / Ho Chi Minh City'
      case 'projects':
        return works.map((p) => link(p.id, p.name))
      case 'skills':
        return link('skills', 'React · TypeScript · Three.js · Unity')
      case 'experience':
        return EXPERIENCE.map((j, i) =>
          link(chapters[works.length + 2 + i], j.company + ' / ' + j.period[lang]),
        )
      case 'contact':
        return <a href={'mailto:' + mail}>{mail}</a>
      case 'download-cv':
        return (
          <a href={cv} download>
            ↓ Nguyen Tien Dat · CV
          </a>
        )
      case 'play':
        return <Game />
      case 'help':
        return commands.join('   ')
      default:
        return tr('Lệnh chưa có. Thử help.', 'Unknown command. Try help.', 'help를 입력하세요.')
    }
  }
  return (
    <dialog
      ref={dialog}
      className="console-v5"
      data-lenis-prevent
      onCancel={close}
      aria-label="Terminal"
    >
      <div className="console-title">
        <Terminal size={18} /> aleamz@universe{' '}
        <button className="dismiss" onClick={close} aria-label={tr('Đóng', 'Close', '닫기')}>
          <X />
        </button>
      </div>
      <div className="screen-log" aria-live="polite">
        {history.map((cmd, i) => (
          <div key={i + cmd}>
            <b>❯ {cmd}</b>
            <div>{output(cmd)}</div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run(field.current!.value)
        }}
      >
        <span>❯</span>
        <input
          ref={field}
          aria-label="Command"
          placeholder="help"
          spellCheck={false}
          autoComplete="off"
          maxLength={40}
        />
        <button aria-label="Run">↵</button>
      </form>
      <div className="quick-commands">
        {commands.map((c) => (
          <button key={c} onClick={() => run(c)}>
            {c}
          </button>
        ))}
      </div>
    </dialog>
  )
}
