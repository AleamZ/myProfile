import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { render, fireEvent, screen, within } from '@testing-library/react'
import { LanguageProvider } from '../i18n/LanguageProvider'
import Experience from './Experience'
import { chapters, works, planets, cv } from './catalog'
vi.mock('./motion', () => ({ motion: () => () => {} }))
beforeEach(() => {
  window.localStorage.setItem('pp-lang', 'en')
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLElement.prototype.scrollIntoView = () => {}
  HTMLElement.prototype.scrollTo = () => {}
})
afterEach(() => {
  vi.unstubAllGlobals()
  history.replaceState(null, '', '/')
  window.localStorage.clear()
})
function mount() {
  return render(
    <LanguageProvider>
      <Experience />
    </LanguageProvider>,
  )
}
it('matches 18 chapters, links and keyboard navigation with the V4 comparison', () => {
  mount()
  expect(Array.from(document.querySelectorAll('main > section'), (s) => s.id)).toEqual(chapters)
  expect(document.querySelector('.brand img')).toHaveAttribute('src', '/aleamz.png')
  expect(chapters).toHaveLength(18)
  expect(document.querySelector('footer [data-explore]')).toHaveAttribute('href', '#workspace')
  expect(document.querySelector('footer a:last-child')).toHaveAttribute('href', '/v4/#home')
  expect(document.querySelector('#home a[download]')).toHaveAttribute('href', cv)
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
  expect(document.querySelectorAll('.jump-list a')).toHaveLength(18)
  fireEvent.change(document.querySelector('.jump-list select')!, { target: { value: '0' } })
  expect(window.localStorage.getItem('universe-quality')).toBe('0')
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(document.querySelector('.jump-list')).toBeNull()
  for (const planet of planets) {
    fireEvent.click(within(document.querySelector<HTMLElement>('.orbit')!).getByText(planet.name))
    expect(document.querySelector('.skill-links strong')).toHaveTextContent(planet.name)
    for (const id of planet.ids) expect(chapters).toContain(id)
  }
})
it('runs scoped terminal commands, the robot game and clear', () => {
  mount()
  fireEvent.click(screen.getByText('Terminal'))
  const scope = within(screen.getByRole('dialog'))
  const input = scope.getByLabelText('Command')
  fireEvent.change(input, { target: { value: ' PROJECTS ' } })
  fireEvent.submit(input.closest('form')!)
  for (const p of works) expect(scope.getByText(p.name)).toHaveAttribute('href', '#' + p.id)
  fireEvent.click(scope.getByText('play'))
  for (let i = 0; i < 6; i++) fireEvent.click(scope.getByLabelText('Robot'))
  expect(scope.getByText(/6\/6/)).toBeInTheDocument()
  fireEvent.click(scope.getByText('clear'))
  expect(scope.queryByText(/6\/6/)).toBeNull()
  fireEvent.click(scope.getByLabelText('Close'))
  expect(screen.queryByRole('dialog')).toBeNull()
})
it.each(works)('opens $id directly and returns from a study', (p) => {
  history.replaceState(null, '', '#case/' + p.id)
  mount()
  const scope = within(screen.getByRole('dialog', { name: p.name }))
  expect(document.querySelectorAll('.case-steps li')).toHaveLength(5)
  expect(scope.getByText('Outcome')).toBeInTheDocument()
  expect(scope.getByText(/Explore product|Visit website|Live demo/)).toHaveAttribute('href', p.href)
  fireEvent.click(scope.getByLabelText('Close'))
  expect(screen.queryByRole('dialog')).toBeNull()
})

it.each([
  ['guilink', 'https://guilink.vn'],
  ['sales-management', 'https://sales-management-henna.vercel.app'],
])('links directly to %s from both project and case study', (id, url) => {
  history.replaceState(null, '', '#case/' + id)
  mount()
  const links = [
    within(document.getElementById(id)!).getByRole('link', { name: /Visit website/ }),
    within(screen.getByRole('dialog')).getByRole('link', { name: /Visit website/ }),
  ]
  for (const link of links) {
    expect(link).toHaveAttribute('href', url)
    expect(link).toHaveAttribute('target', '_blank')
  }
})

it.each([
  [
    'vi',
    'Trang khách hàng: tôi là người làm chính',
    'Công cụ tự động: tôi tiếp nhận từ 04/2026',
    'Backend không thuộc phần tôi phụ trách',
  ],
  [
    'en',
    'Customer site: I am the main developer',
    'Automation tool: I took it over in April 2026',
    'The backend was outside my scope',
  ],
  [
    'ko',
    '고객 사이트: 주 개발자로서',
    '자동화 도구: 2026년 4월에 이어받아',
    '백엔드는 담당하지 않았습니다',
  ],
])('describes the GUILINK scope in %s', (lang, client, automation, backend) => {
  window.localStorage.setItem('pp-lang', lang)
  history.replaceState(null, '', '#case/guilink')
  mount()
  const dialog = screen.getByRole('dialog', { name: 'GUILINK' })
  for (const phrase of [client, 'CRM', automation, backend])
    expect(dialog).toHaveTextContent(phrase)
  expect(within(dialog).getAllByRole('heading', { level: 4 })).toHaveLength(4)
})
