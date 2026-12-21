import { works as base } from '../v5/catalog'
export { words, chapters, mail, cv, isWebsite } from '../v5/catalog'
export const works = base.map((p) => ({ ...p, href: p.href.replace('?from=v5', '') }))
export const jobProject = (name: string) =>
  works.find((p) => p.name === name || (name === 'StreamCargo' && p.id === 'guilink'))
export const modeLink = (brief: boolean) => (brief ? '?mode=recruiter' : './')
