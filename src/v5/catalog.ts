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
      vi: 'GUILINK giúp người mua tại Việt Nam đặt mua và đấu giá hàng từ các cửa hàng ở Nhật Bản, rồi theo dõi kiện hàng về nhà.',
      en: 'GUILINK lets shoppers in Vietnam order and bid on goods from Japanese stores, then follow the parcel home.',
      ko: 'GUILINK는 베트남 고객이 일본 매장의 상품을 주문하고 입찰한 뒤 배송까지 따라갈 수 있는 서비스입니다.',
    },
    summary: {
      vi: 'Tôi là người làm chính phần frontend cho khách hàng và công cụ tự động mua, đấu giá, đồng thời làm các màn hình kho trong CRM. Backend không thuộc phần tôi.',
      en: 'I am the main developer of the customer frontend and of the automated buying and bidding tool, and built the warehouse screens in the CRM. The backend was outside my scope.',
      ko: '고객용 프론트엔드와 자동 구매·입찰 도구의 주 개발자이며 CRM의 창고 화면을 만들었습니다. 백엔드는 담당하지 않았습니다.',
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
  ...EXPERIENCE.slice(1).map((job) => job.id),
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
  { name: 'Next.js', cluster: 'Frontend', ids: ['music-together', 'guilink'] },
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
