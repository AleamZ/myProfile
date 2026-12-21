import { SMEW } from '../data/smew'
import { PROJECTS } from '../data/projects'
import { EXPERIENCE } from '../data/experience'
import type { Lang } from '../i18n/lang'
export const mail = 'datnguyentien.work@gmail.com'
export const cv = '/Nguyen-Tien-Dat-CV.pdf'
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
  { name: 'React', cluster: 'Frontend', ids: ['testops', 'music-together', 'genflow'] },
  { name: 'Next.js', cluster: 'Frontend', ids: ['testops', 'music-together'] },
  { name: 'TypeScript', cluster: 'Frontend', ids: ['testops', 'music-together', 'genflow'] },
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
