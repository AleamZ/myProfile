/* Reads import lines from plain text. GenFlow itself asks ts-morph for the syntax tree; this small
   reader is enough for the sample project and runs on every key press. */
export type Files = Record<string, string>
export type Import = { path: string; first: number; last: number }
export type Links = Record<string, string[]>

export const short = (path: string) => path.slice(path.lastIndexOf('/') + 1)
const blank = (text: string) => text.replace(/[^\n]/g, ' ')
export function importsOf(code: string): Import[] {
  // Strings stay, so an address with // in it is not taken for a comment.
  const plain = code.replace(
    /\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g,
    (part) => (/^[/`]/.test(part) ? blank(part) : part),
  )
  const line = (at: number) => plain.slice(0, at).split('\n').length - 1
  const found: Import[] = []
  const add = (path: string, from: number, to: number) =>
    found.push({ path, first: line(from), last: line(to) })
  const statement =
    /(^|[;\n])([ \t]*)(import|export)\b((?:(?!\b(?:import|export)\b)[^'"`;])*)(['"])([^'"\n]+)\5/g
  for (const m of plain.matchAll(statement)) {
    const between = m[4].trim(),
      from = /(^|[\s}*])from$/.test(between)
    if (from || (m[3] === 'import' && !between))
      add(m[6], m.index! + m[1].length, m.index! + m[0].length)
  }
  for (const m of plain.matchAll(/\bimport\s*\(\s*(['"])([^'"\n]+)\1\s*\)/g))
    add(m[2], m.index!, m.index! + m[0].length)
  return found.sort((a, b) => a.first - b.first)
}
/** The file an import points to, null when there is none, undefined for a package. */
export function resolve(from: string, path: string, files: Files): string | null | undefined {
  if (!/^\.{1,2}(\/|$)/.test(path)) return undefined
  const parts = from.split('/').slice(0, -1)
  for (const part of path.split('/'))
    if (part === '..') {
      if (!parts.length) return null
      parts.pop()
    } else if (part && part !== '.') parts.push(part)
  const base = parts.join('/'),
    // TypeScript lets an import say .js where the file on disk is .ts.
    bare = base.replace(/\.jsx?$/, '')
  return (
    [base, bare + '.ts', bare + '.tsx', base + '/index.ts', base + '/index.tsx'].find((name) =>
      Object.prototype.hasOwnProperty.call(files, name),
    ) ?? null
  )
}
/** Everything that can be reached by following the links, without the start itself. */
export function reach(links: Links, start: string) {
  const seen = new Set<string>(),
    todo = [start]
  while (todo.length)
    for (const next of links[todo.pop()!] ?? [])
      if (next !== start && !seen.has(next)) {
        seen.add(next)
        todo.push(next)
      }
  return seen
}
/** The shortest way from a file back to itself. */
function loopFrom(uses: Links, start: string) {
  const ways = [[start]]
  const seen = new Set<string>()
  for (const way of ways)
    for (const next of uses[way[way.length - 1]]) {
      if (next === start) return way
      if (seen.has(next)) continue
      seen.add(next)
      ways.push([...way, next])
    }
  return null
}
export type Project = {
  uses: Links
  usedBy: Links
  missing: { file: string; path: string }[]
  loops: string[][]
  unused: string[]
}
export function read(files: Files, entry: string): Project {
  const names = Object.keys(files)
  const uses: Links = {},
    usedBy: Links = {},
    missing: Project['missing'] = []
  for (const name of names) usedBy[name] = []
  for (const name of names) {
    uses[name] = []
    for (const { path } of importsOf(files[name])) {
      const to = resolve(name, path, files)
      if (to === null) missing.push({ file: name, path })
      else if (to && !uses[name].includes(to)) {
        uses[name].push(to)
        usedBy[to].push(name)
      }
    }
  }
  const loops: string[][] = [],
    seen = new Set<string>()
  for (const name of names) {
    const loop = seen.has(name) ? null : loopFrom(uses, name)
    if (!loop) continue
    loop.forEach((one) => seen.add(one))
    loops.push(loop)
  }
  const alive = reach(uses, entry)
  return {
    uses,
    usedBy,
    missing,
    loops,
    unused: names.filter((name) => name !== entry && !alive.has(name)),
  }
}
export const withLine = (code: string, line: string) => line + '\n' + code
/** Takes out every import of `target`, however the visitor has rewritten it. */
export function without(files: Files, file: string, target: string) {
  const gone = importsOf(files[file]).filter((x) => resolve(file, x.path, files) === target)
  return files[file]
    .split('\n')
    .filter((_, i) => !gone.some((x) => i >= x.first && i <= x.last))
    .join('\n')
}
