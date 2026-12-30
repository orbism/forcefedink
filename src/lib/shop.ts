import type { Artwork, Product, Variant } from '@/payload-types'

import { asDoc } from './format'

/**
 * Products as the site presents them. The ecommerce plugin stores prices in cents and
 * stock as "inventory" (what's left); pages work in dollars, run size, remaining and sold.
 */
export type Size = { label: string; run: number; remaining: number; price: number | null }

export type Edition = {
  id: number
  slug: string
  title: string
  description: string | null
  artwork: Artwork | null
  images: Product['images']
  status: 'upcoming' | 'live' | 'soldout' | 'archived'
  release: string | null
  run: number
  remaining: number
  sold: number
  /** Lowest price across sizes, in dollars. */
  price: number | null
  paper: string | null
  size: string | null
  signed: boolean
  numbered: boolean
  shipNote: string | null
  sizes: Size[]
} & Phase

/** Where a listing is in its sale. Finished pieces leave the shop only if marked for the Archive. */
type Phase = { closed: boolean; archived: boolean }

export type OriginalListing = {
  id: number
  title: string
  description: string | null
  artwork: Artwork | null
  status: 'available' | 'reserved' | 'sold'
  price: number | null
  release: string | null
  upcoming: boolean
  dimensions: string | null
  framed: boolean
} & Phase

export type Merch = {
  id: number
  slug: string
  title: string
  description: string | null
  artwork: Artwork | null
  images: Product['images']
  type: string | null
  material: string | null
  shipNote: string | null
  release: string | null
  upcoming: boolean
  closed: boolean
  remaining: number
  price: number | null
  sizes: Size[]
}

const past = (iso?: string | null) => Boolean(iso) && new Date(iso!).getTime() <= Date.now()
const future = (iso?: string | null) => Boolean(iso) && !past(iso)

/** Sold out early, a piece keeps its place in the shop until its close date. */
const phase = (soldOut: boolean, w?: { closes?: string | null; archive?: boolean | null }): Phase => {
  const closed = soldOut || past(w?.closes)
  return { closed, archived: closed && Boolean(w?.archive) && !future(w?.closes) }
}

const dollars = (cents?: number | null, enabled?: boolean | null) =>
  enabled && typeof cents === 'number' ? cents / 100 : null

/** Size options with their own run, stock and price; empty when the product has one size. */
function sizesOf(p: Product): Size[] {
  const variants = (p.enableVariants ? p.variants?.docs ?? [] : [])
    .map((v) => asDoc<Variant>(v))
    .filter((v): v is Variant => Boolean(v))
  const sizes = variants.map((v) => ({
    // The plugin titles a variant "Product — Option"; the page only needs the option.
    label: (v.title ?? '').replace(`${p.title} — `, ''),
    run: v.runSize ?? 0,
    remaining: v.inventory ?? 0,
    price: dollars(v.priceInUSD, v.priceInUSDEnabled),
  }))
  return sizes.sort((a, b) => (a.price ?? 0) - (b.price ?? 0))
}

/** Stock and lowest price across sizes. */
function totals(p: Product, sizes: Size[]) {
  const prices = sizes.map((s) => s.price).filter((n): n is number => n !== null)
  return {
    remaining: sizes.length ? sizes.reduce((n, s) => n + s.remaining, 0) : p.inventory ?? 0,
    price: prices.length ? Math.min(...prices) : dollars(p.priceInUSD, p.priceInUSDEnabled),
  }
}

export function toEdition(p: Product): Edition {
  const sizes = sizesOf(p)
  const { remaining, price } = totals(p, sizes)
  const run = sizes.length ? sizes.reduce((n, s) => n + s.run, 0) : p.edition?.runSize ?? 0
  const status = p.edition?.status ?? 'upcoming'
  const soldOut = status === 'soldout' || status === 'archived' || (status === 'live' && remaining === 0)
  return {
    ...phase(soldOut, p.edition),
    id: p.id,
    slug: p.slug ?? String(p.id),
    title: p.title,
    description: p.description ?? null,
    artwork: asDoc<Artwork>(p.artwork),
    images: p.images,
    status,
    release: p.edition?.release ?? null,
    run,
    remaining,
    sold: Math.max(0, run - remaining),
    price,
    paper: p.edition?.paper ?? null,
    size: p.edition?.size ?? null,
    signed: p.edition?.signed ?? false,
    numbered: p.edition?.numbered ?? false,
    shipNote: p.edition?.shipNote ?? null,
    sizes,
  }
}

export function toOriginal(p: Product): OriginalListing {
  return {
    ...phase(p.original?.status === 'sold', p.original),
    id: p.id,
    release: p.original?.release ?? null,
    upcoming: future(p.original?.release),
    title: p.title,
    description: p.description ?? null,
    artwork: asDoc<Artwork>(p.artwork),
    status: p.original?.status ?? 'available',
    price: dollars(p.priceInUSD, p.priceInUSDEnabled),
    dimensions: p.original?.dimensions ?? null,
    framed: Boolean(p.original?.framed),
  }
}

export function toMerch(p: Product): Merch {
  const sizes = sizesOf(p)
  const { remaining, price } = totals(p, sizes)
  return {
    id: p.id,
    slug: p.slug ?? String(p.id),
    title: p.title,
    description: p.description ?? null,
    artwork: asDoc<Artwork>(p.artwork),
    images: p.images,
    type: p.merch?.type ?? null,
    material: p.merch?.material ?? null,
    shipNote: p.merch?.shipNote ?? null,
    release: p.merch?.release ?? null,
    upcoming: future(p.merch?.release),
    closed: past(p.merch?.closes),
    remaining,
    price,
    sizes,
  }
}
