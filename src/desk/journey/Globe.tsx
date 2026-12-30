import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { album, islands, labels, places } from '../../v3/places'
import { still, useSection, useText, type AppProps } from '../kit'

const Earth = lazy(() => import('../../v3/Earth'))

export default function Globe({ shown, go }: Pick<AppProps, 'shown' | 'go'>) {
  const { lang, t } = useText()
  const [index, choose] = useState(0),
    [wide, setWide] = useState(true),
    [frame, setFrame] = useState<number | null>(null)
  const sheet = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null)
  // The two archipelagos follow the places, as they do on the globe.
  const island = islands[index - places.length],
    place = places[index]
  const name = island?.name ?? place.name[lang],
    files = place ? album(place.id) : [],
    file = frame === null ? undefined : files[frame]
  const pick = (i: number) => {
    choose(i)
    setWide(false)
  }
  useSection(go, (section) => {
    const i = places.findIndex((p) => p.id === section)
    if (i >= 0) pick(i)
  })
  useEffect(() => {
    // A place picked on the globe is brought into view in the list, without moving the window.
    const box = sheet.current!,
      now = box.querySelector<HTMLElement>('[aria-current]')!
    const top = now.offsetTop - 60,
      low = now.offsetTop + now.offsetHeight - box.clientHeight + 80
    const to = box.scrollTop > top ? top : box.scrollTop < low ? Math.min(low, top) : null
    if (to !== null) box.scrollTo({ top: to, behavior: still() ? 'auto' : 'smooth' })
  }, [index])
  const last = places.length - 1
  const arrow = (d: string) => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  )
  const back = arrow('M15 5l-7 7 7 7'),
    on = arrow('M9 5l7 7-7 7')
  return (
    <div className="jr">
      <div className="jr-sheet" ref={sheet}>
        <p className="jr-lead">
          {t(
            'Chọn một nơi trên quả địa cầu hoặc trong danh sách.',
            'Pick a place on the globe or in the list.',
            '지구본이나 목록에서 장소를 선택하세요.',
          )}
        </p>
        <ol>
          {places.map((p, i) => (
            <li key={p.id} aria-current={index === i ? 'location' : undefined}>
              <button className="jr-stop" onClick={() => pick(i)}>
                <b>{p.name[lang]}</b>
                <span>{p.tag[lang].replace(' · ', ', ')}</span>
              </button>
              {index === i && (
                <div className="jr-story">
                  <p>{p.story[lang]}</p>
                  {files.length > 0 && (
                    <>
                      <h3>{labels.album[lang]}</h3>
                      <ul>
                        {files.map((one, k) => (
                          <li key={one.url}>
                            <button
                              aria-label={`${name}, ${one.video ? t('video', 'video', '영상') : t('ảnh', 'photo', '사진')} ${k + 1}`}
                              onClick={() => {
                                setFrame(k)
                                dialog.current?.showModal()
                              }}
                            >
                              {one.video ? (
                                <video src={one.url} preload="metadata" muted playsInline />
                              ) : (
                                <img src={one.url} alt="" loading="lazy" />
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
        <h3>{t('Quần đảo của Việt Nam', 'Archipelagos of Vietnam', '베트남의 군도')}</h3>
        <div className="jr-islands">
          {islands.map((one, i) => (
            <button
              key={one.name}
              aria-current={index === places.length + i ? 'location' : undefined}
              onClick={() => pick(places.length + i)}
            >
              {one.name}
            </button>
          ))}
        </div>
        <div className="jr-turn">
          <button onClick={() => pick(index === 0 || index > last ? last : index - 1)}>
            {back}
            {labels.prev[lang]}
          </button>
          <button onClick={() => pick(index >= last ? 0 : index + 1)}>
            {labels.next[lang]}
            {on}
          </button>
        </div>
        <p className="heard" role="status">
          {name}
        </p>
      </div>
      <div className="jr-map">
        <div className="jr-stage">
          <Suspense fallback={null}>
            <Earth index={index} choose={pick} lang={lang} wide={wide} paused={!shown || still()} />
          </Suspense>
        </div>
        <button className="jr-zoom" data-at={place?.id} onClick={() => setWide(!wide)}>
          {wide ? t(`Phóng to ${name}`, `Zoom to ${name}`, `${name} 확대`) : labels.world[lang]}
        </button>
      </div>
      <dialog ref={dialog} aria-label={name} onClose={() => setFrame(null)}>
        {file && (
          <>
            {file.video ? (
              <video key={file.url} src={file.url} controls playsInline />
            ) : (
              <img src={file.url} alt={`${name} ${frame! + 1}`} />
            )}
            <div>
              {files.length > 1 && (
                <>
                  <button
                    aria-label={t('Ảnh trước', 'Previous', '이전')}
                    onClick={() => setFrame((frame! + files.length - 1) % files.length)}
                  >
                    {back}
                  </button>
                  <span>
                    {frame! + 1}/{files.length}
                  </span>
                  <button
                    aria-label={t('Ảnh tiếp theo', 'Next', '다음')}
                    onClick={() => setFrame((frame! + 1) % files.length)}
                  >
                    {on}
                  </button>
                </>
              )}
              <button className="jr-close" onClick={() => dialog.current?.close()}>
                {labels.close[lang]}
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  )
}
