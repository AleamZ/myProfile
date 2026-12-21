import { createRoot } from 'react-dom/client'
import { LanguageProvider } from '../i18n/LanguageProvider'
import Experience from './Experience'
createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <Experience />
  </LanguageProvider>,
)
