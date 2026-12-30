import type { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
  Field,
  RelationshipFieldSingleValidation,
  Where,
} from 'payload'

import { slugField } from '../fields/slug'
import { bust } from '../hooks/revalidate'

/**
 * Everything for sale lives here: editions (numbered print runs), originals (one-offs)
 * and merch. The ecommerce plugin supplies price, inventory and size options; this adds
 * what the site needs to present each kind.
 *
 * Inventory is what's left. For an edition that is the unsold prints, so sold = run − inventory.
 * With size options on, each size (variant) carries its own run and inventory.
 */
const kindIs = (k: string) => (data: Record<string, unknown> | undefined) => data?.kind === k

const date = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'date',
  admin: { width: '33%', date: { pickerAppearance: 'dayAndTime' }, description },
})
const release = date('release', 'Release date')

/** When a piece goes on sale, when it stops, and whether it moves to the Archive after. */
const saleWindow: Field = {
  type: 'row',
  fields: [
    release,
    date('closes', 'Close date', 'If it sells out early, it stays in its shop category until this date.'),
    {
      name: 'archive',
      label: 'Move to Archive when finished',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        width: '34%',
        description: 'Finished means sold out or past the close date. Unticked, it stays in its shop category as closed.',
      },
    },
  ],
}

/** An original is the one drawing itself: it needs its artwork, and an artwork has only one. */
const oneOriginal: RelationshipFieldSingleValidation = async (value, { data, id, req }) => {
  if ((data as { kind?: string } | undefined)?.kind !== 'original') return true
  if (!value) return 'Choose the artwork this is the original of.'
  const and: Where[] = [{ kind: { equals: 'original' } }, { artwork: { equals: value } }]
  if (id) and.push({ id: { not_equals: id } })
  const { totalDocs } = await req.payload.count({ collection: 'products', where: { and }, req })
  return totalDocs ? 'This artwork already has an original listed.' : true
}

const fields: Field[] = [
  {
    name: 'kind',
    label: 'Category',
    type: 'radio',
    required: true,
    options: [
      { label: 'Edition', value: 'edition' },
      { label: 'Original', value: 'original' },
      { label: 'Merch', value: 'merch' },
    ],
    admin: { layout: 'horizontal', description: 'Sets which fields appear below.' },
  },
  { name: 'title', type: 'text', required: true },
  slugField(),
  {
    name: 'artwork',
    type: 'relationship',
    relationTo: 'artworks',
    validate: oneOriginal,
    admin: { description: 'The drawing this is, or is made from. Required for originals; optional for editions and merch.' },
  },
  {
    name: 'images',
    type: 'array',
    admin: { description: 'Product shots. Falls back to the artwork’s images.' },
    fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
  },
  { name: 'description', type: 'textarea' },
  {
    name: 'edition',
    type: 'group',
    admin: { condition: kindIs('edition') },
    fields: [
      {
        name: 'status',
        type: 'select',
        defaultValue: 'upcoming',
        options: [
          { label: 'Upcoming', value: 'upcoming' },
          { label: 'Open', value: 'live' },
          { label: 'Sold out', value: 'soldout' },
          { label: 'Archived', value: 'archived' },
        ],
      },
      saleWindow,
      {
        name: 'runSize',
        type: 'number',
        min: 1,
        admin: { description: 'Prints in the run. With size options on, set the run on each size instead.' },
      },
      {
        type: 'row',
        fields: [
          { name: 'paper', type: 'text', admin: { width: '50%', placeholder: 'Hahnemühle Photo Rag 308gsm' } },
          { name: 'size', type: 'text', admin: { width: '50%', placeholder: '16 × 20 in', description: 'Without size options.' } },
        ],
      },
      {
        type: 'row',
        fields: [
          { name: 'signed', type: 'checkbox', defaultValue: true },
          { name: 'numbered', type: 'checkbox', defaultValue: true },
        ],
      },
      { name: 'shipNote', type: 'textarea', admin: { description: 'Falls back to the site-wide shipping note.' } },
    ],
  },
  {
    name: 'original',
    type: 'group',
    admin: { condition: kindIs('original') },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'status',
            type: 'select',
            defaultValue: 'available',
            options: [
              { label: 'Available', value: 'available' },
              { label: 'Reserved', value: 'reserved' },
              { label: 'Sold', value: 'sold' },
            ],
            admin: { width: '50%' },
          },
          { name: 'dimensions', type: 'text', admin: { width: '50%' } },
        ],
      },
      { name: 'framed', type: 'checkbox' },
      saleWindow,
    ],
  },
  {
    name: 'merch',
    type: 'group',
    admin: { condition: kindIs('merch') },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'type', type: 'text', admin: { width: '50%', placeholder: 'T-shirt' } },
          { name: 'material', type: 'text', admin: { width: '50%', placeholder: 'Heavyweight cotton' } },
        ],
      },
      { type: 'row', fields: [release, date('closes', 'Close date')] },
      { name: 'shipNote', type: 'textarea', admin: { description: 'Shown on this item’s page. Leave blank for none.' } },
    ],
  },
]

/** An open, single-size edition with nothing left is sold out — don't rely on the editor to notice. */
const autoSoldOut: CollectionBeforeChangeHook = ({ data }) => {
  if (data?.kind === 'edition' && !data.enableVariants && data.edition?.status === 'live' && data.inventory === 0) {
    return { ...data, edition: { ...data.edition, status: 'soldout' } }
  }
  return data
}

/** Originals are always 1/1: no sizes, and stock follows the status. */
const oneOfOne: CollectionBeforeChangeHook = ({ data }) =>
  data?.kind === 'original'
    ? { ...data, enableVariants: false, inventory: data.original?.status === 'sold' ? 0 : 1 }
    : data

/** Everywhere a product or one of its sizes appears: lists, edition pages, and the artwork
 *  pages that sell the originals. Saving a draft refreshes too, harmlessly. */
const SHOP_PAGES = [
  '/',
  '/shop',
  '/editions',
  '/originals',
  '/merch',
  '/archive',
  '/(frontend)/archive/[series]',
  '/(frontend)/editions/[slug]',
  '/(frontend)/merch/[slug]',
  '/(frontend)/artwork/[slug]',
]
const revalidate: CollectionAfterChangeHook = ({ doc }) => {
  bust(SHOP_PAGES)
  return doc
}
const revalidateDelete: CollectionAfterDeleteHook = ({ doc }) => {
  bust(SHOP_PAGES)
  return doc
}

/** An original's status says whether it's for sale, so stock and size options are hidden. */
const STOCK_FIELDS = ['inventory', 'enableVariants', 'variantTypes', 'variants']
const hideOnOriginals = (f: Field): Field => {
  if (!('name' in f) || !STOCK_FIELDS.includes(f.name)) return f
  const shown = f.admin?.condition
  return {
    ...f,
    admin: { ...f.admin, condition: (data, sibling, ctx) => data?.kind !== 'original' && (shown?.(data, sibling, ctx) ?? true) },
  } as Field
}

export const productsOverride: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  admin: {
    ...defaultCollection.admin,
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'inventory', '_status'],
    group: 'Shop',
  },
  fields: [...fields, ...defaultCollection.fields.map(hideOnOriginals)],
  hooks: {
    ...defaultCollection.hooks,
    beforeChange: [...(defaultCollection.hooks?.beforeChange ?? []), autoSoldOut, oneOfOne],
    afterChange: [...(defaultCollection.hooks?.afterChange ?? []), revalidate],
    afterDelete: [...(defaultCollection.hooks?.afterDelete ?? []), revalidateDelete],
  },
})

/** Each size of an edition is its own numbered run. */
export const variantsOverride: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  hooks: {
    ...defaultCollection.hooks,
    afterChange: [...(defaultCollection.hooks?.afterChange ?? []), revalidate],
    afterDelete: [...(defaultCollection.hooks?.afterDelete ?? []), revalidateDelete],
  },
  fields: [
    ...defaultCollection.fields,
    { name: 'runSize', type: 'number', min: 1, admin: { description: 'Prints in this size’s run.' } },
  ],
})
