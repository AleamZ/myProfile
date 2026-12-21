import { createRoot } from 'react-dom/client'
import { LanguageProvider } from './i18n/LanguageProvider'

const root = createRoot(document.getElementById('root')!)
if (/^\/classic(?:\/index\.html)?\/?$/.test(location.pathname)) {
  const font = document.createElement('link')
  font.rel = 'stylesheet'
  font.href =
    'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap'
  document.head.append(font)
  Promise.all([import('./App'), import('./styles/main.styles.scss')]).then(([{ default: App }]) =>
    root.render(<App />),
  )
} else {
  const page = /^\/projects\/testops(?:\/index\.html)?\/?$/.test(location.pathname)
    ? import('./testops/TestOps')
    : import('./studio/Studio')
  page.then(({ default: Studio }) =>
    root.render(
      <LanguageProvider>
        <Studio />
      </LanguageProvider>,
    ),
  )
}
