import { places, islands } from './places'

export type Pin = { x: number; y: number; visible: boolean }
export type Size = { width: number; height: number }

// Offsets in the 600 × 600 SVG viewBox, relative to the projected pins.
const offsets: Record<string, [number, number]> = {
  'an-giang': [-68, 8],
  hcm: [58, 84],
  'ha-noi': [-66, -36],
  'kuala-lumpur': [-40, 57],
  seoul: [52, -42],
  'Hoàng Sa': [76, -22],
  'Trường Sa': [76, 12],
}
const names = [...places.map((p) => p.id), ...islands.map((p) => p.name)]
// Compress the offset near the edge instead of freezing the name against the frame.
function fitX(x: number, width: number, offset: number) {
  const span = 600 - width
  const desired = x + offset - (offset < 0 ? width : 0)
  const margin = 38
  if (desired < margin) return 6 + (margin - 6) * x / (x + margin - desired)
  if (desired > span - margin)
    return span - 6 - (margin - 6) * (600 - x) / (600 - x + desired - span + margin)
  return desired
}

export function placeLabels(pins: Pin[], sizes: Size[]) {
  const boxes = pins.map(({ x, y, visible }, i) => {
    const [dx, dy] = offsets[names[i]]
    const { width, height } = sizes[i]
    const left = fitX(x, width, dx)
    return { left, right: left + width, y: y + dy, height, visible, i }
  })
  // Keep a stable vertical order within each cluster, including near the horizon.
  const rows = boxes.filter((b) => b.visible).sort((a, b) => a.y - b.y)
  for (const row of rows) {
    const half = row.height / 2
    let top = 20 + half
    for (const prev of rows) {
      if (prev === row) break
      if (row.left < prev.right + 6 && row.right > prev.left - 6)
        top = Math.max(top, prev.y + prev.height / 2 + half + 7)
    }
    row.y = Math.max(row.y, top)
  }
  for (let j = rows.length - 1; j >= 0; j--) {
    const row = rows[j]
    let bottom = 580 - row.height / 2
    for (const next of rows.slice(j + 1)) {
      if (row.left < next.right + 6 && row.right > next.left - 6)
        bottom = Math.min(bottom, next.y - (next.height + row.height) / 2 - 7)
    }
    row.y = Math.min(row.y, bottom)
  }
  return boxes
}
