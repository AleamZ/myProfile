import { Component, Suspense, type ReactNode } from 'react'
import { useText } from './kit'
import type { App } from './apps'

/** Holds an app while it loads, and keeps a failed one from taking the desktop down with it. */
export default function Frame({ app, children }: { app: App; children: ReactNode }) {
  return (
    <Guard fallback={<Failed app={app} />}>
      <Suspense
        fallback={
          <div className="splash" role="status">
            <span className="face">{app.icon}</span>
          </div>
        }
      >
        {children}
      </Suspense>
    </Guard>
  )
}
class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
function Failed({ app }: { app: App }) {
  const { lang, t } = useText()
  return (
    <div className="splash failed" role="alert">
      <span className="face">{app.icon}</span>
      <p>
        {app.name[lang]} {t('chưa mở được.', 'could not be opened.', '열 수 없습니다.')}
      </p>
      <button className="go" onClick={() => location.reload()}>
        {t('Tải lại trang', 'Reload the page', '페이지 새로고침')}
      </button>
    </div>
  )
}
