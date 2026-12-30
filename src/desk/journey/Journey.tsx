import './journey.css'
import { useState } from 'react'
import { useSection, useText, type AppProps } from '../kit'
import { labels } from '../../v3/places'
import { stops, title } from '../../story/stops'
import Globe from './Globe'
import Years from './Years'

/** The story of the years, and the map of the places in it. */
export default function Journey({ shown, go }: AppProps) {
  const { lang, t } = useText()
  const [view, setView] = useState<'story' | 'map'>('story')
  const [at, turn] = useState(0)
  const [place, visit] = useState<AppProps['go']>()
  useSection(go, (section) => {
    const i = stops.findIndex((stop) => stop.id === section)
    if (i >= 0) turn(i)
    const story = i >= 0 || section === 'story'
    if (!story) visit({ section })
    setView(story ? 'story' : 'map')
  })
  return (
    <div className="jn" data-view={view}>
      <header>
        <h2>{(view === 'story' ? title : labels.title)[lang]}</h2>
        <div className="views" role="group">
          <button aria-pressed={view === 'story'} onClick={() => setView('story')}>
            {t('Câu chuyện', 'Story', '이야기')}
          </button>
          <button aria-pressed={view === 'map'} onClick={() => setView('map')}>
            {t('Bản đồ', 'Map', '지도')}
          </button>
        </div>
      </header>
      {view === 'story' ? (
        <Years
          at={at}
          turn={turn}
          shown={shown}
          map={() => {
            visit({ section: 'seoul' })
            setView('map')
          }}
        />
      ) : (
        <Globe shown={shown} go={place} />
      )}
    </div>
  )
}
