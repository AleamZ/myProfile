import './genflow.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { About, ProjectTabs, useSection, useText, type AppProps } from '../kit'
import Code from './Code'
import Graph from './Graph'
import { reach, read, short, withLine, without } from './imports'
import { edits, ENTRY, sample } from './project'

const names = Object.keys(sample)
const folder = (path: string) => path.slice(0, path.lastIndexOf('/'))
const folders = [...new Set(names.map(folder))]

export default function GenFlow({ shown, go }: AppProps) {
  const { t } = useText()
  const [view, show] = useState<'use' | 'about'>('use')
  const [files, set] = useState(sample),
    [chosen, choose] = useState('src/hooks/useRecipes.ts')
  const project = useMemo(() => read(files, ENTRY), [files])
  const touched = useMemo(() => reach(project.usedBy, chosen), [project, chosen])
  const title = useRef<HTMLHeadingElement>(null),
    list = useRef<HTMLElement>(null)
  useEffect(() => {
    // Picking a dot brings its name into view in the list, without moving anything else.
    const box = list.current,
      row = box?.querySelector<HTMLElement>('[aria-current]')
    if (!box || !row || box.scrollHeight <= box.clientHeight) return
    const gap = row.getBoundingClientRect().top - box.getBoundingClientRect().top
    if (gap < 0 || gap > box.clientHeight - 48) box.scrollTop += gap - box.clientHeight / 2
  }, [chosen])
  useSection(go, (section) => show(section === 'about' ? 'about' : 'use'))

  const uses = project.uses[chosen],
    usedBy = project.usedBy[chosen],
    lost = project.missing.filter((x) => x.file === chosen),
    changed = names.some((name) => files[name] !== sample[name])
  const pick = (id: string) => {
    choose(id)
    // The details scroll beside the graph, or together with it on a phone.
    title.current?.closest('.gf-side')?.scrollTo(0, 0)
    title.current?.closest('.gf-work')?.scrollTo(0, 0)
  }
  const has = (edit: keyof typeof edits) =>
    project.uses[edits[edit].file].includes(edits[edit].target)
  const flip = (edit: keyof typeof edits) => {
    const { file, line, target } = edits[edit]
    set({
      ...files,
      [file]: has(edit) ? without(files, file, target) : withLine(files[file], line),
    })
    pick(file)
  }
  const file = (id: string) => (
    <button
      onClick={() => {
        pick(id)
        title.current?.focus({ preventScroll: true })
      }}
    >
      {short(id)}
    </button>
  )
  return (
    <div className="gf">
      <header>
        <ProjectTabs view={view} show={show} />
        {view === 'use' && (
          <p>
            {t(
              'Dự án mẫu gồm 14 file. Chọn một file để xem nó dùng gì và ai dùng nó, hoặc kéo các chấm.',
              'A sample project of 14 files. Pick one to see what it uses and what uses it, or drag the dots.',
              '파일 14개로 된 예시 프로젝트입니다. 파일을 골라 연결을 보거나 점을 끌어 보세요.',
            )}
          </p>
        )}
      </header>
      {view === 'about' ? (
        <div className="gf-about">
          <About id="genflow">
            <p className="gf-note">
              {t(
                'Bản dùng thử ở đây chỉ đọc các dòng import ngay trong trình duyệt. GenFlow thật dùng ts-morph để đọc cây cú pháp của mã.',
                'The demo here only reads import lines in your browser. GenFlow itself uses ts-morph to read the syntax tree of the code.',
                '이 체험판은 브라우저에서 import 줄만 읽습니다. 실제 GenFlow는 ts-morph로 코드의 구문 트리를 읽습니다.',
              )}
            </p>
          </About>
        </div>
      ) : (
        <div className="gf-work">
          <section className="gf-map">
            <Graph
              {...{ project, chosen, touched, shown }}
              choose={pick}
              label={t(
                `Đồ thị 14 file, đang chọn ${short(chosen)}. Danh sách file có cùng nội dung.`,
                `Graph of 14 files, ${short(chosen)} selected. The file list has the same content.`,
                `파일 14개의 그래프, ${short(chosen)} 선택됨. 파일 목록에서 같은 내용을 볼 수 있습니다.`,
              )}
            />
            <div className="gf-check">
              <div role="status">
                {project.loops.map((loop) => (
                  <p key={loop.join()} className="bad">
                    {loop.length === 1
                      ? t(
                          `${short(loop[0])} tự dùng chính nó.`,
                          `${short(loop[0])} uses itself.`,
                          `${short(loop[0])} 파일이 자신을 사용합니다.`,
                        )
                      : t(
                          `Vòng lặp: ${loop.map(short).join(', ')} dùng lẫn nhau.`,
                          `Import cycle: ${loop.map(short).join(', ')} depend on each other.`,
                          `순환 발견: ${loop.map(short).join(', ')} 파일이 서로를 사용합니다.`,
                        )}
                  </p>
                ))}
                {project.unused.length > 0 && (
                  <p>
                    {t(
                      `Chưa được dùng: ${project.unused.map(short).join(', ')}`,
                      `Not used: ${project.unused.map(short).join(', ')}`,
                      `사용되지 않음: ${project.unused.map(short).join(', ')}`,
                    )}
                  </p>
                )}
                {!project.loops.length && !project.unused.length && (
                  <p className="good">
                    {t(
                      'Không có vòng lặp, file nào cũng được dùng.',
                      'No cycles, and every file is used.',
                      '순환이 없고 모든 파일이 사용됩니다.',
                    )}
                  </p>
                )}
              </div>
              <div className="gf-try">
                <button aria-pressed={has('loop')} onClick={() => flip('loop')}>
                  {has('loop')
                    ? t('Gỡ vòng lặp', 'Remove the cycle', '순환 없애기')
                    : t('Thử tạo vòng lặp', 'Make a cycle', '순환 만들어 보기')}
                </button>
                <button aria-pressed={has('unused')} onClick={() => flip('unused')}>
                  {has('unused')
                    ? t('Bỏ dùng oldSort.ts', 'Stop using oldSort.ts', 'oldSort.ts 빼기')
                    : t('Dùng oldSort.ts', 'Use oldSort.ts', 'oldSort.ts 사용하기')}
                </button>
              </div>
            </div>
          </section>
          <div className="gf-side">
            <section className="gf-file">
              <h2 ref={title} tabIndex={-1}>
                {short(chosen)}
              </h2>
              <p className="gf-where">{folder(chosen)}</p>
              <p className="gf-touch" role="status">
                {touched.size
                  ? t(
                      `Sửa file này có thể ảnh hưởng ${touched.size} file khác, đang có màu hoặc viền vàng.`,
                      `A change here can affect ${touched.size} other file${touched.size > 1 ? 's' : ''}, shown in amber or ringed.`,
                      `이 파일을 고치면 노란색이나 노란 테두리의 파일 ${touched.size}개에 영향이 갈 수 있습니다.`,
                    )
                  : t(
                      'Sửa file này không ảnh hưởng file nào khác.',
                      'A change here affects no other file.',
                      '이 파일을 고쳐도 다른 파일에는 영향이 없습니다.',
                    )}
              </p>
              <h3 className="uses">
                {uses.length
                  ? t('File này dùng', 'This file uses', '이 파일이 사용하는 파일')
                  : t('Không dùng file nào', 'Uses no other file', '사용하는 파일 없음')}
              </h3>
              {uses.length > 0 && (
                <ul>
                  {uses.map((id) => (
                    <li key={id}>{file(id)}</li>
                  ))}
                </ul>
              )}
              <h3 className="users">
                {usedBy.length
                  ? t('Đang dùng file này', 'Files that use it', '이 파일을 사용하는 파일')
                  : t('Chưa file nào dùng', 'No file uses it', '이 파일을 쓰는 곳 없음')}
              </h3>
              {usedBy.length > 0 && (
                <ul>
                  {usedBy.map((id) => (
                    <li key={id}>{file(id)}</li>
                  ))}
                </ul>
              )}
              <div className="gf-head">
                <h3>{t('Mã của file', 'The code', '파일 코드')}</h3>
                <button
                  disabled={!changed}
                  onClick={() => {
                    set(sample)
                    title.current?.focus({ preventScroll: true })
                  }}
                >
                  {t('Khôi phục tất cả', 'Restore all', '모두 되돌리기')}
                </button>
              </div>
              <p className="gf-tip" role="status">
                {lost.length > 0 ? (
                  <b>
                    {t(
                      `Không tìm thấy file ${lost[0].path}`,
                      `No file found for ${lost[0].path}`,
                      `${lost[0].path} 파일을 찾을 수 없습니다`,
                    )}
                  </b>
                ) : (
                  t(
                    'Thêm hoặc xóa một dòng import, đồ thị sẽ vẽ lại ngay.',
                    'Add or delete an import line and the graph redraws at once.',
                    'import 줄을 추가하거나 지우면 그래프가 바로 바뀝니다.',
                  )
                )}
              </p>
              <Code
                name={chosen}
                files={files}
                write={(code) => set({ ...files, [chosen]: code })}
              />
            </section>
            <nav
              className="gf-list"
              ref={list}
              aria-label={t('Danh sách file', 'All files', '파일 목록')}
            >
              {folders.map((one) => (
                <section key={one}>
                  <h3>{one}</h3>
                  <ul>
                    {names
                      .filter((name) => folder(name) === one)
                      .map((name) => (
                        <li key={name}>
                          <button
                            aria-current={name === chosen ? 'true' : undefined}
                            data-link={
                              uses.includes(name)
                                ? 'uses'
                                : usedBy.includes(name)
                                  ? 'users'
                                  : undefined
                            }
                            onClick={() => pick(name)}
                          >
                            {short(name)}
                          </button>
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  )
}
