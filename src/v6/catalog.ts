import { chapters as stages, works as base } from '../v5/catalog'
export { words, mail, cv, isWebsite } from '../v5/catalog'
// The journey is told between the projects and the companies.
export const chapters = stages.flatMap((id) => (id === 'experience' ? ['story', id] : [id]))
// Projects with no hosted frontend right now. GenFlow's Vercel deploy serves only its API
// (GET / is a 404) and its Render instance is hibernated, so V6 shows the case study and the
// repository instead of a dead "Live demo" link. Remove the id once a demo is back online.
const offline = new Set(['genflow'])
export const works = base.map((p) => ({
  ...p,
  href: offline.has(p.id) ? '' : p.href.replace('?from=v5', ''),
}))
export const jobProject = (name: string) =>
  works.find((p) => p.name === name || (name === 'StreamCargo' && p.id === 'guilink'))
export const modeLink = (brief: boolean) => (brief ? '?mode=recruiter' : './')
