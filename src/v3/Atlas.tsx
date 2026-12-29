import { lazy, Suspense, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Images, Globe2, X } from 'lucide-react'
import { useLang } from '../i18n/LanguageProvider'
import { places, labels, album, islands } from './places'
import './atlas.css'
const Earth = lazy(() => import('./Earth'))
export default function Atlas({ visible, paused }: { visible: boolean; paused: boolean }) {
  const { lang } = useLang()
  const [index, choose] = useState(0),
    [wide, setWide] = useState(true),
    [frame, setFrame] = useState(0),
    [open, setOpen] = useState(false)
  // Building the globe holds up the page, so it is kept once shown. It stops drawing off screen.
  const [built, build] = useState(visible)
  if (visible && !built) build(true)
  const dialog = useRef<HTMLDialogElement>(null)
  const island = islands[index - places.length]
  const place = places[index] ?? places[0],
    files = island ? [] : album(place.id),
    file = files[frame]
  const [lon, lat] = (island ?? place).point
  function pick(i: number) {
    choose(i)
    setWide(false)
  }
  const controls = (pos: number, count: number, go: (i: number) => void) => (
    <div className="atlas-controls">
      <button aria-label={labels.prev[lang]} onClick={() => go((pos + count - 1) % count)}>
        <ArrowLeft />
      </button>
      <span>
        0{pos + 1} / 0{count}
      </span>
      <button aria-label={labels.next[lang]} onClick={() => go((pos + 1) % count)}>
        <ArrowRight />
      </button>
    </div>
  )
  return (
    <section id="journey" data-still={paused} aria-label={labels.title[lang]}>
      <div className="atlas-stage">
        {built && (
          <Suspense fallback={null}>
            <Earth index={index} choose={pick} lang={lang} wide={wide} paused={paused} />
          </Suspense>
        )}
        <button className="atlas-zoom" onClick={() => setWide(!wide)}>
          <Globe2 size={17} />
          {wide ? labels.zoom[lang] : labels.world[lang]}
        </button>
      </div>
      <div className="copy">
        <div className="kicker">
          {labels.title[lang]} <i /> {lat.toFixed(2)}°N · {lon.toFixed(2)}°E
        </div>
        <div aria-live="polite" key={island?.name ?? place.id} className="atlas-story">
          <h2>{island?.name ?? place.name[lang]}</h2>
          <strong>
            {island
              ? { vi: 'Quần đảo · Việt Nam', en: 'Archipelago · Vietnam', ko: '군도 · 베트남' }[
                  lang
                ]
              : place.tag[lang]}
          </strong>
          {!island && <p>{place.story[lang]}</p>}
        </div>
        {island ? (
          <button className="album-link" onClick={() => pick(0)}>
            <ArrowLeft />
            {labels.title[lang]}
          </button>
        ) : (
          controls(index, places.length, pick)
        )}
        {files.length > 0 && (
          <button
            className="album-link"
            onClick={() => {
              setFrame(0)
              setOpen(true)
              dialog.current?.showModal()
            }}
          >
            <Images size={18} />
            {labels.album[lang]} ({files.length})
          </button>
        )}
      </div>
      <dialog
        ref={dialog}
        data-lenis-prevent
        aria-label={place.name[lang]}
        onClose={() => setOpen(false)}
      >
        {open && file && (
          <>
            <button aria-label={labels.close[lang]} onClick={() => dialog.current?.close()}>
              <X />
            </button>
            {file.video ? (
              <video key={file.url} controls playsInline src={file.url} />
            ) : (
              <img alt={place.name[lang] + ' ' + (frame + 1)} src={file.url} />
            )}
            {files.length > 1 && controls(frame, files.length, setFrame)}
          </>
        )}
      </dialog>
    </section>
  )
}
