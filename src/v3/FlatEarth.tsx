import { useEffect, useRef } from 'react'
import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import atlas from 'world-atlas/countries-110m.json'
import { places, islands, landmarks } from './places'
import type { Lang } from '../i18n/lang'

const map = atlas as unknown as Topology<{ countries: GeometryCollection }>
const countries = feature(map, map.objects.countries)
const vietnam = countries.features.find((country) => country.id === '704')!
const projection = geoOrthographic().rotate([-112, -19]).translate([300, 300]).scale(274)
const project = (p: number[]) => projection([p[0], p[1]])!
function draw(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')
  if (!c) return
  c.setTransform(3, 0, 0, 3, 0, 0)
  c.clearRect(0, 0, 600, 600)
  const path = geoPath(projection, c)
  c.beginPath()
  path(countries)
  c.fillStyle = '#144857'
  c.fill()
  c.lineWidth = 0.5
  c.strokeStyle = '#44808d'
  c.stroke()
  c.beginPath()
  path(geoGraticule10())
  c.strokeStyle = '#96ede831'
  c.lineWidth = 0.45
  c.stroke()
  c.beginPath()
  path(vietnam)
  c.fillStyle = '#45e5b3'
  c.fill()
  c.strokeStyle = '#b4ffe1'
  c.lineWidth = 0.85
  c.shadowColor = '#47ffc3'
  c.shadowBlur = 16
  c.stroke()
  c.shadowBlur = 0
}
export default function Earth({
  index,
  choose,
  lang,
  wide,
}: {
  index: number
  choose: (i: number) => void
  lang: Lang
  wide: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => draw(canvas.current!), [])
  const scale = wide ? 1 : 2.05
  const [x, y] = project(landmarks[index].point)
  const dx = wide ? 0 : (300 - x) * 0.34,
    dy = wide ? 0 : (300 - y) * 0.34
  const locate = (point: number[]) => {
    const [a, b] = project(point)
    return [300 + (a - 300) * scale + dx, 300 + (b - 300) * scale + dy]
  }
  const [sx, sy] = locate(places[1].point)
  return (
    <div className="earth">
      <div className="ocean">
        <canvas
          ref={canvas}
          width="1800"
          height="1800"
          style={{ transform: 'translate(' + dx / 6 + '%,' + dy / 6 + '%) scale(' + scale + ')' }}
        />
      </div>
      <svg viewBox="0 0 600 600" aria-hidden="true">
        <circle
          cx="300"
          cy="300"
          r="289"
          fill="none"
          stroke="#92efe763"
          strokeDasharray="1 9"
          strokeWidth="4"
        />
        {places.slice(3).map((p) => {
          const [a, b] = locate(p.point)
          return (
            <path
              key={p.id}
              className="flight"
              d={`M${sx} ${sy} Q${(sx + a) / 2 - 68} ${(sy + b) / 2 - 46} ${a} ${b}`}
            />
          )
        })}
        {[...places, ...islands].map((p, i) => {
          const [a, b] = locate(p.point),
            [tx, ty] = p.label
          const island = i >= places.length
          const color = island ? '#79ffcd' : i === index ? '#ffcf77' : '#e0fffc'
          return (
            <g key={i} fill={color}>
              <path d={`M${a} ${b} L${tx} ${ty}`} stroke={color} opacity=".65" fill="none" />
              {i === index && (
                <circle className="ping" cx={a} cy={b} r="13" stroke={color} fill="none" />
              )}
              <circle
                cx={a}
                cy={b}
                r={island ? 4 : i === index ? 6 : 3.5}
                stroke="#063238"
                strokeWidth="1.6"
              />
              {island && (
                <text
                  x={tx}
                  y={ty + 6}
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
          onClick={() => choose(i)}
          style={{ left: p.label[0] / 6 + '%', top: p.label[1] / 6 + '%' }}
        >
          {p.name[lang]}
        </button>
      ))}
    </div>
  )
}
