import type { TrackId, Who } from './room'
const files = import.meta.glob('./img/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>
export const picture = (id: TrackId | Who) => files[`./img/${id}.webp`]
