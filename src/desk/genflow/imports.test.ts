import { describe, expect, it } from 'vitest'
import { importsOf, reach, read, resolve, withLine, without } from './imports'
import { edits, ENTRY, sample } from './project'

const paths = (code: string) => importsOf(code).map((x) => x.path)

describe('reading import lines', () => {
  it('finds every kind of import and knows its lines', () => {
    const code = [
      `import a from './a'`,
      `import './b.css'`,
      `export const x = 1`,
      `import {`,
      `  c,`,
      `} from "./c"`,
      `export * from './d'`,
      `const e = import('./e')`,
    ].join('\n')
    expect(paths(code)).toEqual(['./a', './b.css', './c', './d', './e'])
    expect(importsOf(code)[2]).toEqual({ path: './c', first: 3, last: 5 })
  })
  it('skips comments and ordinary strings', () => {
    const code = [
      `// import a from './a'`,
      `/* import b from './b'`,
      `*/`,
      `const url = 'https://example.com' // import c from './c'`,
      `export const text = './d'`,
      `import e from './e'`,
    ].join('\n')
    expect(paths(code)).toEqual(['./e'])
  })
  it('survives a line that is still being typed', () => {
    expect(paths(`import { a } from './`)).toEqual([])
    expect(paths(`import { a } fro\nimport b from './b'`)).toEqual(['./b'])
  })
})
describe('finding the file', () => {
  const files = { 'src/a.ts': '', 'src/ui/index.tsx': '', 'src/ui/b.tsx': '' }
  it('follows folders, endings and index files', () => {
    expect(resolve('src/ui/b.tsx', '../a', files)).toBe('src/a.ts')
    expect(resolve('src/a.ts', './ui', files)).toBe('src/ui/index.tsx')
    expect(resolve('src/a.ts', './ui/b.js', files)).toBe('src/ui/b.tsx')
  })
  it('tells a package from a missing file', () => {
    expect(resolve('src/a.ts', 'react', files)).toBeUndefined()
    expect(resolve('src/a.ts', './nope', files)).toBeNull()
    expect(resolve('src/a.ts', '../../../x', files)).toBeNull()
  })
})
describe('the sample project', () => {
  it('starts with one unused file, no loop and nothing missing', () => {
    const p = read(sample, ENTRY)
    expect(p.unused).toEqual(['src/lib/oldSort.ts'])
    expect(p.loops).toEqual([])
    expect(p.missing).toEqual([])
    expect(reach(p.usedBy, 'src/lib/config.ts').size).toBe(12)
  })
  it('shows the loop after one line is added, and drops it when the line goes', () => {
    const { file, line, target } = edits.loop
    const looped = { ...sample, [file]: withLine(sample[file], line) }
    const [loop] = read(looped, ENTRY).loops
    expect([...loop].sort()).toEqual(['src/hooks/useRecipes.ts', 'src/lib/api.ts'])
    expect(without(looped, file, target)).toBe(sample[file])
    const edited = { ...looped, [file]: looped[file].replace(line, line + ';') }
    expect(without(edited, file, target)).toBe(sample[file])
  })
  it('counts a file as used once something reachable imports it', () => {
    const { file, line } = edits.unused
    expect(read({ ...sample, [file]: withLine(sample[file], line) }, ENTRY).unused).toEqual([])
  })
})
