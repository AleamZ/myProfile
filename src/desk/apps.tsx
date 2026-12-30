import { lazy, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react'
import type { Localized } from '../i18n/lang'
import type { AppProps } from './kit'
import type { AppId } from './route'

const all = (vi: string, en: string, ko: string): Localized => ({ vi, en, ko })
const same = (name: string) => all(name, name, name)
const glyph = (id: string, from: string, to: string, d: string) => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id={'desk-' + id} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
    </defs>
    <path fill={`url(#desk-${id})`} d="M0 0h64v64H0z" />
    <path
      fill="none"
      stroke="#fff"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      d={d}
    />
  </svg>
)
const photo = (id: string) => <img src={`/work/${id}-icon.webp`} alt="" />
type Load = () => Promise<{ default: ComponentType<AppProps> }>
export type App = {
  id: AppId
  name: Localized
  short: Localized
  icon: ReactNode
  /** The largest size a window opens at. */
  size: [number, number]
  load: Load
  Body: LazyExoticComponent<ComponentType<AppProps>>
}
const app = (
  id: AppId,
  name: Localized,
  short: Localized,
  icon: ReactNode,
  size: [number, number],
  load: Load,
): App => ({ id, name, short, icon, size, load, Body: lazy(load) })

export const APPS: App[] = [
  app(
    'guilink',
    same('GUILINK'),
    same('GUILINK'),
    glyph('a', '#ffb340', '#ea6f0d', 'M14 24l18-9 18 9v18l-18 9-18-9zM14 24l18 9 18-9M32 33v18'),
    [1120, 720],
    () => import('./guilink/Guilink'),
  ),
  app(
    'sales-management',
    same('Sales Management'),
    same('Sales'),
    glyph('b', '#35c783', '#0e7a4c', 'M18 46V34M32 46V18M46 46V27'),
    [1040, 680],
    () => import('./sales/Sales'),
  ),
  app(
    'testops',
    same('SMEW TestOps'),
    same('TestOps'),
    glyph('c', '#5b9dff', '#1f55e0', 'M17 33l10 10 20-22'),
    [1080, 690],
    () => import('./testops/TestOps'),
  ),
  app(
    'music-together',
    same('Music Together'),
    same('Music'),
    glyph(
      'd',
      '#c77bff',
      '#7a35de',
      'M24 44V20l20-5v24M24 44a5 5 0 1 1-10 0 5 5 0 0 1 10 0zM44 39a5 5 0 1 1-10 0 5 5 0 0 1 10 0z',
    ),
    [1000, 680],
    () => import('./music/Music'),
  ),
  app(
    'genflow',
    same('GenFlow'),
    same('GenFlow'),
    glyph(
      'e',
      '#5b6679',
      '#1c2433',
      'M23 30l18-10M23 34l18 10M23 32a5 5 0 1 1-10 0 5 5 0 0 1 10 0zM51 18a5 5 0 1 1-10 0 5 5 0 0 1 10 0zM51 46a5 5 0 1 1-10 0 5 5 0 0 1 10 0z',
    ),
    [1100, 700],
    () => import('./genflow/GenFlow'),
  ),
  app(
    'hamlet',
    same('Hamlet Together'),
    same('Hamlet'),
    photo('hamlet'),
    [1080, 720],
    () => import('./hamlet/Hamlet'),
  ),
  app(
    'hoka',
    same('HOKA: Bloodfin Saga'),
    same('HOKA'),
    photo('hoka'),
    [1100, 720],
    () => import('./hoka/Hoka'),
  ),
  app(
    'profile',
    all('Hồ sơ', 'Profile', '프로필'),
    all('Hồ sơ', 'Profile', '프로필'),
    glyph(
      'f',
      '#ff8a7a',
      '#d9394f',
      'M40 23a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM16 50c2-10 8-14 16-14s14 4 16 14',
    ),
    [940, 700],
    () => import('./profile/Profile'),
  ),
  app(
    'ai-workflow',
    all('Làm việc với AI', 'Working with AI', 'AI 활용'),
    all('Cùng AI', 'AI', 'AI'),
    glyph('g', '#3fd0c4', '#0b7f86', 'M32 14l5 13 13 5-13 5-5 13-5-13-13-5 13-5zM49 13v8M45 17h8'),
    [1000, 680],
    () => import('./agents/Agents'),
  ),
  app(
    'journey',
    all('Hành trình', 'Journey', '여정'),
    all('Hành trình', 'Journey', '여정'),
    glyph(
      'h',
      '#8edb6b',
      '#3c9a3a',
      'M32 51S16 38 16 27a16 16 0 0 1 32 0c0 11-16 24-16 24zM37 27a5 5 0 1 1-10 0 5 5 0 0 1 10 0z',
    ),
    [1060, 700],
    () => import('./journey/Journey'),
  ),
  app(
    'contact',
    all('Liên hệ', 'Contact', '연락처'),
    all('Liên hệ', 'Contact', '연락처'),
    glyph('i', '#6fd0ff', '#1592e6', 'M14 20h36v25H14zM14 21l18 14 18-14'),
    [860, 600],
    () => import('./contact/Contact'),
  ),
]
export const cvIcon = (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path fill="#f4f7f3" d="M0 0h64v64H0z" />
    <path fill="#fff" stroke="#b9c6bc" strokeWidth="2" d="M17 11h20l11 11v31H17z" />
    <path fill="#d7e2da" d="M37 11v11h11z" />
    <path
      fill="none"
      stroke="#12734a"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M32 27v16M25 37l7 7 7-7"
    />
  </svg>
)
