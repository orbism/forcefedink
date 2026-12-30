import type { Where } from 'payload'
import { cache } from 'react'

import { getPayloadClient } from './payload'
import type { Product } from '@/payload-types'

import { toEdition, toMerch, toOriginal } from './shop'

/** Products are drafted in the admin; the site only ever shows published ones. */
const PUBLISHED: Where = { _status: { equals: 'published' } }

/** Deduped per-request so the shell and the page don't fetch settings twice. */
export const getSiteSettings = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 1 })
})

export const getCommissions = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'commissions', depth: 0 })
})

/** Published products of one kind, with artwork, images and size options populated. */
const products = async (kind: Product['kind'], where: Where[] = [], sort = '-createdAt', limit = 200) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'products',
    where: { and: [PUBLISHED, { kind: { equals: kind } }, ...where] },
    sort,
    depth: 2,
    limit,
  })
  return docs
}
const bySlug = (slug: string): Where[] => [{ slug: { equals: slug } }]

/** Every published edition, newest release first. */
export const getEditions = cache(async () => (await products('edition', [], '-edition.release')).map(toEdition))
export const getEdition = cache(async (slug: string) => (await products('edition', bySlug(slug))).map(toEdition)[0] ?? null)

export const getMerch = cache(async () => (await products('merch')).map(toMerch))
export const getMerchItem = cache(async (slug: string) => (await products('merch', bySlug(slug))).map(toMerch)[0] ?? null)

/** Every published original, with its artwork for the image and link. */
export const getOriginals = cache(async () => (await products('original')).map(toOriginal))

/** The original for an artwork, if one is listed for sale. */
export const getOriginalFor = cache(
  async (artworkId: number) => (await products('original', [{ artwork: { equals: artworkId } }])).map(toOriginal)[0] ?? null,
)

export const getSeriesList = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'series', depth: 1, limit: 100, sort: 'order' })
  return docs
})

export const getSeries = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'series',
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
})

export const getArtworks = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'artworks', depth: 2, limit: 200, sort: '-year', joins: false })
  return docs
})

export const getArtwork = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'artworks',
    where: { slug: { equals: slug } },
    depth: 2,
    limit: 1,
    joins: false,
  })
  return docs[0] ?? null
})

export const getFaqs = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'faqs', limit: 100, sort: 'order' })
  return docs
})

/** The next edition worth counting down to: soonest upcoming release. */
export const getNextEdition = cache(
  async () =>
    (await getEditions()).filter((e) => e.status === 'upcoming' && e.release && !e.closed).at(-1) ?? null,
)

/** Closed runs, newest first — the track record under the countdown. */
export const getPastEditions = cache(async (limit = 6) => (await getEditions()).filter((e) => e.closed).slice(0, limit))
