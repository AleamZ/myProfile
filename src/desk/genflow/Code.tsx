import { useText } from '../kit'
import { importsOf, resolve, type Files } from './imports'

/** A plain text box over a coloured copy of the same text, which marks the import lines. */
export default function Code({
  name,
  files,
  write,
}: {
  name: string
  files: Files
  write: (code: string) => void
}) {
  const { t } = useText()
  const code = files[name],
    marks: Record<number, string> = {}
  for (const { path, first, last } of importsOf(code)) {
    const to = resolve(name, path, files)
    for (let i = first; i <= last; i++) marks[i] = to ? 'on' : to === null ? 'off' : 'pack'
  }
  return (
    <div className="gf-code">
      <div>
        <pre aria-hidden="true">
          {code.split('\n').map((line, i) => (
            <span key={i} className={marks[i]}>
              {line + '\n'}
            </span>
          ))}
        </pre>
        <textarea
          aria-label={t(`Mã của ${name}`, `Code of ${name}`, `${name} 코드`)}
          value={code}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          onChange={(e) => write(e.target.value)}
        />
      </div>
    </div>
  )
}
