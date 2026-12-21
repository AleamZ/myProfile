import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import Education from './Education'

vi.mock('../i18n/LanguageProvider', () => ({ useLang: () => ({ lang: 'vi' }) }))

it('switches between Greenwich, the school trip and the move to frontend', () => {
  render(<Education />)
  expect(screen.getByRole('heading', { name: /Đại học Greenwich/ })).toBeInTheDocument()
  expect(screen.getByText('Công nghệ Thông tin')).toBeInTheDocument()
  const first = screen.getByRole('button', { name: 'Nhập học' })
  expect(first).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(screen.getByRole('button', { name: 'Malaysia' }))
  expect(first).toHaveAttribute('aria-pressed', 'false')
  expect(screen.getByText('Kuala Lumpur')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Đi làm' }))
  expect(screen.getByText('06/2024 · Amazing Tech')).toBeInTheDocument()
  expect(screen.queryByText('Kuala Lumpur')).not.toBeInTheDocument()
})
