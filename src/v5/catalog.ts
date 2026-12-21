import { SMEW } from '../data/smew'
import { PROJECTS } from '../data/projects'
import { EXPERIENCE } from '../data/experience'
import type { Lang } from '../i18n/lang'
export const mail = 'datnguyentien.work@gmail.com'
export const cv = '/Nguyen-Tien-Dat-CV.pdf'
const sales = PROJECTS.find((p) => p.id === 'sales-management')!
export const isWebsite = (id: string) => id === 'guilink' || id === 'sales-management'
export const works = [
  ...SMEW.map((p) => ({
    ...p,
    href: '/projects/' + p.id + '/' + (p.id === 'testops' ? '' : 'index.html') + '?from=v5',
    repoUrl: '',
  })),
  ...PROJECTS.filter((p) => ['music-together', 'genflow'].includes(p.id)).map((p) => ({
    ...p,
    tags: p.tech,
    href: p.id === 'genflow' ? 'https://gen-flow-analyzer.vercel.app' : p.demoUrl!,
  })),
  {
    id: 'guilink',
    name: 'GUILINK',
    tags: ['Next.js', 'TypeScript', 'Ant Design', 'Playwright', 'Socket.IO'],
    href: 'https://guilink.vn',
    repoUrl: '',
    blurb: {
      vi: 'GUILINK kết nối người mua tại Việt Nam với các cửa hàng ở Nhật Bản. Tôi xây dựng toàn bộ frontend cho khách hàng, phát triển một phần CRM và phụ trách toàn bộ logic tự động hóa mua hộ, đấu giá.',
      en: 'GUILINK connects shoppers in Vietnam with Japanese stores. I built the entire customer-facing frontend, contributed to the CRM and owned all automation logic for assisted shopping and bidding.',
      ko: 'GUILINK는 베트남 고객과 일본 매장을 연결합니다. 고객용 프런트엔드 전체와 구매 대행 및 입찰 자동화 로직 전체를 개발하고 CRM 일부를 담당했습니다.',
    },
    summary: {
      vi: 'Tôi phụ trách từ giao diện khách hàng đến logic thực thi từng tác vụ tự động. Với CRM, tôi cùng nhóm phát triển các màn hình vận hành. Tôi không phụ trách backend.',
      en: 'I owned the customer frontend and the automation logic. I worked with the CRM team on selected operations screens. Backend development was outside my scope.',
      ko: '고객용 프런트엔드와 자동화 로직 전반을 맡았습니다. CRM 운영 화면 일부는 팀과 함께 개발했고 백엔드는 담당하지 않았습니다.',
    },
  },
  {
    ...sales,
    tags: sales.tech,
    href: sales.demoUrl!,
    summary: {
      vi: 'Tôi xây dựng giao diện quản lý bán hàng và tồn kho bằng React, kết hợp Ant Design với React Query để hiển thị và cập nhật dữ liệu.',
      en: 'I built the sales and inventory interface in React, using Ant Design for the UI and React Query for data updates.',
      ko: 'React와 Ant Design으로 판매 및 재고 관리 화면을 만들고 React Query로 데이터를 관리했습니다.',
    },
  },
]
export const chapters = [
  'home',
  'workspace',
  ...works.map((p) => p.id),
  'experience',
  EXPERIENCE[1].id,
  EXPERIENCE[2].id,
  'education',
  'skills',
  'ai-workflow',
  'contact',
  'journey',
]
export const words = (lang: Lang) => (vi: string, en: string, ko: string) => ({ vi, en, ko })[lang]
export const planets = [
  {
    name: 'React',
    cluster: 'Frontend',
    ids: ['testops', 'music-together', 'genflow', 'guilink', 'sales-management'],
  },
  { name: 'Next.js', cluster: 'Frontend', ids: ['testops', 'music-together', 'guilink'] },
  {
    name: 'TypeScript',
    cluster: 'Frontend',
    ids: ['testops', 'music-together', 'genflow', 'guilink', 'sales-management'],
  },
  { name: 'Three.js', cluster: '3D', ids: ['home'] },
  { name: 'Redux', cluster: 'Frontend', ids: [] },
  { name: 'Unity', cluster: '3D', ids: ['hamlet', 'hoka'] },
  { name: 'Fastify', cluster: 'Backend', ids: ['genflow'] },
  { name: 'Supabase', cluster: 'Database', ids: ['music-together'] },
  { name: 'SQL', cluster: 'Database', ids: ['amazing-tech'] },
  { name: 'Linux VPS', cluster: 'DevOps', ids: ['amazing-tech'] },
  { name: 'NestJS', cluster: 'Backend', ids: ['amazing-tech'] },
]
export const commands = [
  'whoami',
  'skills',
  'projects',
  'experience',
  'download-cv',
  'contact',
  'play',
  'help',
  'clear',
]
export function commandFor(raw: string) {
  const input = raw.trim().toLowerCase()
  return commands.includes(input) ? input : 'unknown'
}
