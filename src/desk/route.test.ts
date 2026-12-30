import { expect, it } from 'vitest'
import { chapters } from '../v6/catalog'
import { APPS } from './apps'
import { chapterOf, placeOf, PROJECT_IDS } from './route'
import { works } from '../v6/catalog'

it('opens an app for every Universe chapter except the ones that are the desktop itself', () => {
  const none = chapters.filter((id) => !placeOf('#' + id))
  expect(none).toEqual(['home', 'workspace'])
  for (const id of chapters) {
    const place = placeOf('#' + id)
    if (place) expect(APPS.map((app) => app.id)).toContain(place.app)
  }
})
it('has an app for each of the seven projects and leads back to a real chapter', () => {
  expect([...PROJECT_IDS].sort()).toEqual(works.map((p) => p.id).sort())
  for (const app of APPS) expect(chapters).toContain(chapterOf(app.id))
  expect(chapterOf('me')).toBe('home')
  expect(chapterOf(null)).toBe('home')
})
it('sends case study links to the story behind the project', () => {
  expect(placeOf('#case/guilink')).toEqual({ app: 'guilink', section: 'about' })
  expect(placeOf('#case/nothing')).toBeNull()
  expect(placeOf('#smew-tech')).toEqual({ app: 'profile', section: 'smew-tech' })
  expect(placeOf('')).toBeNull()
})
