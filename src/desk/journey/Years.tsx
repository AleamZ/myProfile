import './years.css'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Pascal, Still, Viewer } from '../../story/Media'
import { stops } from '../../story/stops'
import { still, useText } from '../kit'

const angles = [-1.6, 2.2, -2.6, 1.4]

/** The journey as prints on a table: each stop deals its own set. */
export default function Years({
  at,
  turn,
  shown,
  map,
}: {
  at: number
  turn: (i: number) => void
  shown: boolean
  map: () => void
}) {
  const { lang, t } = useText()
  const [open, view] = useState<number | null>(null)
  const opener = useRef<HTMLElement | null>(null),
    page = useRef<HTMLDivElement>(null),
    line = useRef<HTMLDivElement>(null)
  const stop = stops[at]
  useEffect(() => {
    if (page.current) page.current.scrollTop = 0
    // Only the line of years moves here, never the window around it.
    const box = line.current!,
      now = box.querySelector<HTMLElement>('[aria-current]')!
    box.scrollLeft = now.offsetLeft - (box.clientWidth - now.offsetWidth) / 2
  }, [at])
  const put = ([x, y, width]: readonly [number, number, number, number?], i: number) =>
    ({
      '--x': x,
      '--y': y,
      '--w': width,
      '--turn': angles[i % angles.length] + 'deg',
      '--i': i,
    }) as CSSProperties
  const step = (by: number, name: string, d: string) => (
    <button
      className="yr-step"
      aria-label={name}
      disabled={!stops[at + by]}
      onClick={() => turn(at + by)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={d} />
      </svg>
    </button>
  )
  return (
    <div className="yr" style={{ '--glow': stop.glow } as CSSProperties}>
      <div className="yr-page" ref={page}>
        <div className="yr-table" key={stop.id}>
          {stop.shots.map((shot, i) => {
            const look = {
              ...put(shot.at, i),
              '--ratio': shot.size[0] / shot.size[1],
            } as CSSProperties
            const picture = (
              <Still
                shot={shot}
                sizes="(max-width: 700px) 80vw, 560px"
                playing={shown && open === null && !still()}
              />
            )
            return shot.href ? (
              <a key={shot.src} className="yr-print" href={shot.href} style={look}>
                {picture}
              </a>
            ) : (
              <button
                key={shot.src}
                className="yr-print"
                style={look}
                onClick={(e) => {
                  opener.current = e.currentTarget
                  view(i)
                }}
              >
                {picture}
              </button>
            )
          })}
          {stop.id === 'pascal' && (
            <div className="yr-run" style={put([20, 25, 54], 1)}>
              <Pascal />
            </div>
          )}
          {stop.cards?.map((card, i) => (
            <a
              key={card.name.en}
              className="yr-job"
              href={card.href}
              style={put(
                [[-16, -22, 62] as const, [16, 1, 62] as const, [-10, 24, 62] as const][i],
                i,
              )}
            >
              <b>{card.name[lang]}</b>
              <span>{card.text[lang]}</span>
            </a>
          ))}
        </div>
        <div className="yr-text" key={stop.id + '-text'}>
          <div className="yr-year" aria-hidden="true">
            {stop.year}
          </div>
          <p className="yr-when">
            <b>{stop.place[lang]}</b> {stop.date[lang]}
          </p>
          <h3>{stop.title[lang]}</h3>
          <p>{stop.text[lang]}</p>
          {stop.links && (
            <div className="yr-links">
              {stop.links.map((link) =>
                link.href === '#journey' ? (
                  <button key={link.href} onClick={map}>
                    {link.text[lang]}
                  </button>
                ) : (
                  <a key={link.href} href={link.href}>
                    {link.text[lang]}
                  </a>
                ),
              )}
            </div>
          )}
        </div>
      </div>
      <nav className="yr-line" aria-label={t('Các mốc', 'Stops', '주요 시점')}>
        {step(-1, t('Mốc trước', 'Previous stop', '이전 시점'), 'M15 5l-7 7 7 7')}
        <div ref={line}>
          {stops.map((one, i) => (
            <button
              key={one.id}
              aria-current={i === at ? 'step' : undefined}
              data-past={i <= at}
              onClick={() => turn(i)}
            >
              <b>{one.year}</b>
              <span>{one.short[lang]}</span>
            </button>
          ))}
        </div>
        {step(1, t('Mốc sau', 'Next stop', '다음 시점'), 'M9 5l7 7-7 7')}
      </nav>
      <p className="heard" role="status">
        {stop.title[lang]}
      </p>
      {open !== null && (
        <Viewer
          shots={stop.shots}
          index={open}
          go={view}
          close={() => {
            view(null)
            opener.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </div>
  )
}
