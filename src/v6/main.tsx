import { createRoot } from 'react-dom/client'
import { LanguageProvider } from '../i18n/LanguageProvider'
import '@fontsource-variable/manrope'
import '../v3/style.css'
import '../v5/cinema.css'
import '../v5/universe.css'
import './engineering.css'
const boot = document.getElementById('boot')!
const bar = boot.querySelector('progress')!
const brief = new URLSearchParams(location.search).get('mode') === 'recruiter'
bar.value = 1
const show = () => {
  bar.value = 3
  requestAnimationFrame(() => boot.remove())
}
const root = createRoot(document.getElementById('root')!)
const timeout = window.setTimeout(show, 8000)
;(brief ? import('./Recruiter') : import('./Universe'))
  .then(({ default: Page }) => {
    bar.value = 2
    root.render(
      <LanguageProvider>
        <Page
          ready={() => {
            clearTimeout(timeout)
            show()
          }}
        />
      </LanguageProvider>,
    )
  })
  .catch(() => {
    clearTimeout(timeout)
    boot.innerHTML = '<a href="">↻ Reload</a>'
  })
