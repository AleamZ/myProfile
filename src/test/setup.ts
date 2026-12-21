import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Node 26 may expose its own empty localStorage instead of jsdom's storage.
if (!window.localStorage && 'jsdom' in globalThis) {
  const { jsdom } = globalThis as typeof globalThis & { jsdom: { window: Window } }
  Object.defineProperty(window, 'localStorage', { configurable: true, value: jsdom.window.localStorage })
}

afterEach(() => {
  cleanup()
})
