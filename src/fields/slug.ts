import type { CollectionSlug, Field } from 'payload'

const slugify = (v: string) =>
  v
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** URL slug, auto-derived from `from` on create unless the editor sets one. */
export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  index: true,
  unique: true,
  admin: {
    position: 'sidebar',
    description: 'Leave blank to generate from the title.',
  },
  hooks: {
    beforeValidate: [
      async ({ value, data, collection, originalDoc, req }) => {
        const source = data?.[from]
        if (typeof source !== 'string' || !collection) return value
        // Autosave can catch a title half typed, so a generated slug follows the title until
        // the first publish. One typed by hand, or already public, never changes by itself.
        const wasGenerated =
          typeof originalDoc?.[from] === 'string' &&
          value === originalDoc.slug &&
          String(value).replace(/-\d+$/, '') === slugify(originalDoc[from]).replace(/-\d+$/, '')
        const isLive = async () =>
          (
            await req.payload.count({
              collection: collection.slug as CollectionSlug,
              where: { and: [{ id: { equals: originalDoc.id } }, { _status: { equals: 'published' } }] },
              trash: true,
              req,
            })
          ).totalDocs > 0
        if (typeof value === 'string' && value.length) {
          if (!collection.versions?.drafts || !wasGenerated || source === originalDoc[from] || (await isLive())) return slugify(value)
        }
        // An artwork's edition, original and merch often share a title; number the repeats.
        const base = slugify(source)
        for (let n = 1; ; n++) {
          const slug = n === 1 ? base : `${base}-${n}`
          const { totalDocs } = await req.payload.count({
            collection: collection.slug as CollectionSlug,
            where: { and: [{ slug: { equals: slug } }, ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : [])] },
            trash: true,
            req,
          })
          if (!totalDocs) return slug
        }
      },
    ],
  },
})
