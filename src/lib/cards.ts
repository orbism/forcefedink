import { card, type CardItem } from '@/components/ui/CardGrid'
import type { Artwork } from '@/payload-types'

import { editionAvailability, merchAvailability, money, originalAvailability, pic } from './format'
import type { Edition, Merch, OriginalListing } from './shop'

/** Shop listings and artworks as grid cards. */
const cover = (images: Edition['images'], artwork: Artwork | null) =>
  card(pic('card', images?.[0]?.image, artwork?.images?.[0]?.image))
const from = (sizes: unknown[], price: number | null) =>
  sizes.length > 1 && price !== null ? `From ${money(price)}` : money(price)

export function editionCard(e: Edition): CardItem {
  const a = editionAvailability(e)
  return {
    href: `/editions/${e.slug}`,
    title: e.title,
    ...cover(e.images, e.artwork),
    alt: e.artwork?.title ?? e.title,
    sub: from(e.sizes, e.price),
    badge: { label: a.label, tone: a.soldOut ? 'sold' : a.available ? 'live' : undefined },
  }
}

export function merchCard(m: Merch): CardItem {
  const a = merchAvailability(m)
  return {
    href: `/merch/${m.slug}`,
    title: m.title,
    ...cover(m.images, m.artwork),
    alt: m.title,
    sub: from(m.sizes, m.price),
    badge: { label: a.label, tone: a.available ? 'live' : m.upcoming ? undefined : 'sold' },
  }
}

/** Originals live on their artwork's page. */
export function originalCard(o: OriginalListing): CardItem {
  const a = originalAvailability(o)!
  return {
    href: `/artwork/${o.artwork?.slug}`,
    title: o.artwork?.title ?? o.title,
    ...cover(null, o.artwork),
    alt: o.artwork?.title ?? o.title,
    sub: o.dimensions,
    badge: { label: a.label, tone: a.available ? 'live' : o.closed || o.status === 'reserved' ? 'sold' : undefined },
  }
}

export const artworkCard = (a: Artwork): CardItem => ({
  href: `/artwork/${a.slug}`,
  title: a.title,
  ...cover(null, a),
  alt: a.title,
  sub: [a.year, a.medium].filter(Boolean).join(' · ') || null,
})
