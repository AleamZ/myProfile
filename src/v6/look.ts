import type { Localized } from '../i18n/lang'

export type Look = 'universe' | 'desk'
export const lookName: Record<Look, Localized> = {
  universe: { vi: 'Universe', en: 'Universe', ko: 'Universe' },
  desk: { vi: 'Máy tính', en: 'Desktop', ko: '데스크톱' },
}
// Remembers the visitor's pick and opens the other style at the same chapter. index.html reads the
// address before the first paint and cleans it, so this also works when storage is blocked.
export function switchLook(
  to: Look,
  chapter: string,
  go: (url: string) => void = (url) => location.replace(url),
) {
  try {
    localStorage.setItem('pp-style', to)
  } catch {
    /* the address carries it */
  }
  const query = new URLSearchParams(location.search)
  query.set('style', to)
  go(location.pathname + '?' + query + '#' + chapter)
}
