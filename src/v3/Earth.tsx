import { useEffect, useRef, useState } from 'react'
import { globe } from './globe'
import FlatEarth from './FlatEarth'
import { places, islands } from './places'
import type { Lang } from '../i18n/lang'
type Props = {
  index: number
  choose: (i: number) => void
  lang: Lang
  wide: boolean
  paused: boolean
}
export default function Earth(props: Props) {
  const { index, choose, lang, wide, paused } = props
  const canvas = useRef<HTMLCanvasElement>(null),
    model = useRef<ReturnType<typeof globe> | null>(null)
  const handler = useRef(choose)
  const [failed, fail] = useState(false)
  useEffect(() => {
    handler.current = choose
  }, [choose])
  useEffect(() => {
    const el = canvas.current!
    const fallback = () => fail(true)
    el.addEventListener('webglcontextlost', fallback)
    try {
      model.current = globe(el, (i) => handler.current(i))
    } catch {
      queueMicrotask(fallback)
    }
    return () => {
      el.removeEventListener('webglcontextlost', fallback)
      model.current?.dispose()
      model.current = null
    }
  }, [])
  useEffect(() => {
    model.current?.focus(index, wide, paused)
  }, [index, wide, paused])
  if (failed) return <FlatEarth {...props} />
  return (
    <div className="earth sphere">
      <canvas ref={canvas} />
      <span className="drag-info">
        {{ vi: 'Kéo để xoay', en: 'Drag to rotate', ko: '드래그하여 회전' }[lang]}
      </span>
      <svg viewBox="0 0 600 600" aria-hidden="true">
        <circle
          cx="300"
          cy="300"
          r="284"
          fill="none"
          stroke="#92efe763"
          strokeDasharray="1 9"
          strokeWidth="4"
        />
        {[...places, ...islands].map((p, i) => {
          const [x, y] = p.label,
            island = i >= places.length
          const color = island ? '#79ffcd' : i === index ? '#ffcf77' : '#e0fffc'
          return (
            <g key={i} fill={color} style={{ visibility: 'hidden' }}>
              <line x2={x} y2={y} stroke={color} opacity=".68" />
              <circle
                className={i === index ? 'ping' : ''}
                r={i === index ? 12 : 5}
                stroke={color}
                fill="none"
              />
              {island && (
                <text
                  x={x}
                  y={y + 6}
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="700"
                  stroke="#06242b"
                  strokeWidth="6"
                  paintOrder="stroke"
                >
                  {islands[i - places.length].name}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      {places.map((p, i) => (
        <button
          key={p.id}
          aria-pressed={i === index}
          onClick={() => {
            model.current?.focus(i, false, paused)
            choose(i)
          }}
          style={{ left: p.label[0] / 6 + '%', top: p.label[1] / 6 + '%' }}
        >
          {p.name[lang]}
        </button>
      ))}
    </div>
  )
}
