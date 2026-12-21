import { createRoot } from 'react-dom/client'
import { LanguageProvider } from '../i18n/LanguageProvider'
import '@fontsource-variable/manrope'
import '../v3/style.css'
import '../v5/cinema.css'
import '../v5/universe.css'
import './engineering.css'
const boot = document.getElementById('boot')!
const brief = boot.classList.contains('boot-brief')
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
  if (reduced) {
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
;(brief ? import('./Recruiter') : import('./Universe'))
  .then(({ default: Page }) => {
    boot.dataset.step = '2'
    count.textContent = '02 / 03'
    label.textContent = messages[brief ? 1 : 0]
    root.render(
      <LanguageProvider>
        <Page ready={ready} />
      </LanguageProvider>,
    )
  })
  .catch(failure)
