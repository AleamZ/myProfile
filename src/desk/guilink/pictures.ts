import type { ProductId } from './shop'

const files = import.meta.glob('./img/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>
export const picture = (id: ProductId) => files[`./img/${id}.webp`]
