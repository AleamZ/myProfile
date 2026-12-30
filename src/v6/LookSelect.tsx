import { useLang } from '../i18n/LanguageProvider'
import { lookName, switchLook, type Look } from './look'
import { words } from './catalog'

/** The style picker in both headers. `chapter` is where the other style should open. */
export default function LookSelect({ now, chapter }: { now: Look; chapter: string }) {
  const { lang } = useLang()
  return (
    <select
      className="look-select"
      aria-label={words(lang)('Kiểu giao diện', 'Site style', '사이트 스타일')}
      value={now}
      onKeyDown={(e) => {
        // A closed list changes its value on a single key press, and here that would swap the whole
        // site. Such a key opens the list instead.
        if (e.altKey || e.ctrlKey || e.metaKey) return
        if (!/^(Arrow\w+|Home|End|Page\w+|[^ ])$/.test(e.key)) return
        try {
          if (e.currentTarget.matches(':open')) return
          e.currentTarget.showPicker()
          e.preventDefault()
        } catch {
          // This browser cannot open it from code and keeps its own keys.
        }
      }}
      onChange={(e) => switchLook(e.target.value as Look, chapter)}
    >
      {(Object.keys(lookName) as Look[]).map((look) => (
        <option key={look} value={look}>
          {lookName[look][lang]}
        </option>
      ))}
    </select>
  )
}
