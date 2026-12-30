import { EXPERIENCE } from '../data/experience'

export const PROJECT_IDS = [
  'guilink',
  'sales-management',
  'testops',
  'music-together',
  'genflow',
  'hamlet',
  'hoka',
] as const
export type ProjectId = (typeof PROJECT_IDS)[number]
export type AppId = ProjectId | 'me' | 'profile' | 'ai-workflow' | 'journey' | 'contact'
export type Place = { app: AppId; section?: string }

const isProject = (id: string): id is ProjectId => PROJECT_IDS.some((one) => one === id)

/** Both styles share their addresses, so a link opens the same thing in either of them. */
export function placeOf(hash: string): Place | null {
  const id = hash.replace(/^#/, '')
  const study = id.replace(/^case\//, '')
  if (study !== id) return isProject(study) ? { app: study, section: 'about' } : null
  if (isProject(id) || id === 'ai-workflow' || id === 'journey' || id === 'contact')
    return { app: id }
  if (id === 'story') return { app: 'journey', section: id }
  // A company's own address opens the profile at that job.
  if (['experience', 'skills', 'education', ...EXPERIENCE.map((job) => job.id)].includes(id))
    return { app: 'profile', section: id }
  return null
}
/** The chapter that stands for an app. The introduction and an empty desktop are the home page. */
export const chapterOf = (app?: AppId | null) =>
  !app || app === 'me' ? 'home' : app === 'profile' ? 'experience' : app
