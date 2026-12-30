import { createRoot } from 'react-dom/client'
import { LanguageProvider } from '../i18n/LanguageProvider'
const boot = document.getElementById('boot')!
const look = document.documentElement.dataset.look
const brief = look === 'recruiter'
const light = look === 'desk'
const label = document.getElementById('boot-label')!
const count = document.getElementById('boot-count')!
const messages = {
  vi: ['Đang dựng không gian 3D', 'Đang mở hồ sơ', 'Sẵn sàng', 'Không thể tải giao diện'],
  en: ['Preparing the 3D scene', 'Preparing résumé', 'Ready', 'Unable to load the interface'],
  ko: ['3D 장면 준비 중', '이력서 준비 중', '준비 완료', '화면을 불러올 수 없습니다'],
}[boot.lang]!
const container = document.getElementById('root')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
container.inert = true
let finished = false
function ready() {
  if (finished) return
  finished = true
  clearTimeout(deadline)
  boot.dataset.step = '3'
  count.textContent = '03 / 03'
  label.textContent = messages[2]
  container.inert = false
  if (reduced || light) {
    boot.remove()
    return
  }
  requestAnimationFrame(() => {
    boot.classList.add('boot-exit')
    setTimeout(() => boot.remove(), brief ? 180 : 470)
  })
}
function failure() {
  if (finished) return
  clearTimeout(deadline)
  label.textContent = messages[3]
  count.textContent = ''
  document.getElementById('boot-retry')!.hidden = false
}
const deadline = window.setTimeout(() => {
  if (container.childElementCount) ready()
  else failure()
}, 10000)
const root = createRoot(container, {
  onUncaughtError: (err) => {
    console.error(err)
    failure()
  },
})
const page = () =>
  brief ? import('./Recruiter') : light ? import('../desk/Desk') : import('./Universe')
page()
  .then(({ default: Page }) => {
    boot.dataset.step = '2'
    count.textContent = '02 / 03'
    if (!light) label.textContent = messages[brief ? 1 : 0]
    root.render(
      <LanguageProvider>
        <Page ready={ready} />
      </LanguageProvider>,
    )
  })
  .catch(failure)
