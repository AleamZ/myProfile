import type { Files } from './imports'

export const ENTRY = 'src/main.tsx'
/** A made-up recipe site, small enough to read in a few minutes. */
export const sample: Files = {
  'src/main.tsx': `import { createRoot } from 'react-dom/client'
import App from './App'

const root = document.getElementById('root')!
createRoot(root).render(<App />)
`,
  'src/App.tsx': `import { useState } from 'react'
import Header from './components/Header'
import RecipeList from './pages/RecipeList'
import RecipePage from './pages/RecipePage'

export default function App() {
  const [id, open] = useState('')
  return (
    <>
      <Header open={open} />
      {id ? <RecipePage id={id} /> : <RecipeList open={open} />}
    </>
  )
}
`,
  'src/components/Header.tsx': `import SearchBox from './SearchBox'

export default function Header({ open }) {
  return (
    <header>
      <SearchBox pick={open} />
    </header>
  )
}
`,
  'src/components/SearchBox.tsx': `import { useSearch } from '../hooks/useSearch'

export default function SearchBox({ pick }) {
  const { word, type, found } = useSearch()
  return <Combo value={word} onType={type} items={found} />
}
`,
  'src/components/RecipeCard.tsx': `import { minutes } from '../lib/format'

export default function RecipeCard({ recipe }) {
  return (
    <button>
      {recipe.name}, {minutes(recipe.time)}
    </button>
  )
}
`,
  'src/components/Timer.tsx': `import { useEffect, useState } from 'react'
import { minutes } from '../lib/format'

export default function Timer({ time }) {
  const [left, tick] = useState(time)
  return <output>{minutes(left)}</output>
}
`,
  'src/pages/RecipeList.tsx': `import RecipeCard from '../components/RecipeCard'
import { useRecipes } from '../hooks/useRecipes'

export default function RecipeList() {
  const recipes = useRecipes()
  return recipes.map((r) => <RecipeCard recipe={r} />)
}
`,
  'src/pages/RecipePage.tsx': `import Timer from '../components/Timer'
import { useRecipes } from '../hooks/useRecipes'

export default function RecipePage({ id }) {
  const recipe = useRecipes().find((r) => r.id === id)
  return <Timer time={recipe.time} />
}
`,
  'src/hooks/useRecipes.ts': `import { useEffect, useState } from 'react'
import { get } from '../lib/api'

export function useRecipes() {
  const [list, set] = useState([])
  useEffect(() => void get('/recipes').then(set), [])
  return list
}
`,
  'src/hooks/useSearch.ts': `import { useState } from 'react'
import { useRecipes } from './useRecipes'

export function useSearch() {
  const [word, type] = useState('')
  const found = useRecipes().filter((r) => r.name.includes(word))
  return { word, type, found }
}
`,
  'src/lib/api.ts': `import { API_URL } from './config'

export async function get(path) {
  const answer = await fetch(API_URL + path)
  return answer.json()
}
`,
  'src/lib/config.ts': `export const API_URL = '/api'
export const LANGUAGE = 'vi'
`,
  'src/lib/format.ts': `import { LANGUAGE } from './config'

const number = new Intl.NumberFormat(LANGUAGE)
export const minutes = (n) => number.format(n) + ' min'
`,
  'src/lib/oldSort.ts': `// Nobody imports this file any more.
export const byName = (a, b) => a.name.localeCompare(b.name)
`,
}
/** Two one-line edits anyone can try without knowing the code. */
export const edits = {
  loop: {
    file: 'src/lib/api.ts',
    line: `import { useRecipes } from '../hooks/useRecipes'`,
    target: 'src/hooks/useRecipes.ts',
  },
  unused: {
    file: 'src/pages/RecipeList.tsx',
    line: `import { byName } from '../lib/oldSort'`,
    target: 'src/lib/oldSort.ts',
  },
}
