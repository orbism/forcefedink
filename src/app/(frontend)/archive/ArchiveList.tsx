import { CardGrid } from '@/components/ui/CardGrid'
import { StageHead } from '@/components/ui/StageHead'
import { Tabs } from '@/components/ui/Tabs'
import { artworkCard, editionCard, originalCard } from '@/lib/cards'
import { asDoc } from '@/lib/format'
import { getArtworks, getEditions, getOriginals, getSeriesList } from '@/lib/queries'
import { PageStage } from '@/motion/PageStage'
import type { Artwork, Series } from '@/payload-types'

import styles from '../stage.module.css'

const seriesId = (a: Artwork | null) => asDoc<Series>(a?.series)?.id ?? null

/**
 * Finished editions and originals marked for the Archive, plus artwork never listed as
 * either. Merch is never archived. With `series`, only that series.
 */
export async function ArchiveList({ series }: { series?: Series }) {
  const [editions, originals, artworks, allSeries] = await Promise.all([getEditions(), getOriginals(), getArtworks(), getSeriesList()])
  const listed = new Set([...editions, ...originals].map((p) => p.artwork?.id))

  const works = [
    ...editions
      .filter((e) => e.archived)
      .map((e) => ({ artwork: e.artwork, item: { ...editionCard(e), sub: e.run ? `Edition of ${e.run}` : 'Edition' } })),
    ...originals
      .filter((o) => o.archived && o.artwork?.slug)
      .map((o) => ({ artwork: o.artwork, item: { ...originalCard(o), sub: 'Original' } })),
    ...artworks.filter((a) => !listed.has(a.id)).map((a) => ({ artwork: a, item: artworkCard(a) })),
  ].sort((a, b) => (b.artwork?.year ?? 0) - (a.artwork?.year ?? 0))

  const used = new Set(works.map((w) => seriesId(w.artwork)))
  const tabs = [
    { href: '/archive', label: 'All' },
    ...allSeries.filter((s) => used.has(s.id)).map((s) => ({ href: `/archive/${s.slug}`, label: s.title })),
  ]
  const items = works.filter((w) => !series || seriesId(w.artwork) === series.id).map((w) => w.item)

  return (
    <PageStage
      from="bottom"
      motif="meknes"
      head={
        series ? (
          <StageHead eyebrow="Archive" title={[series.title]} detail={series.blurb ? [series.blurb] : undefined} />
        ) : (
          <StageHead title={['Archive']} detail={['Past editions, originals and earlier work.']} />
        )
      }
    >
      <Tabs label="Series" items={tabs} current={series ? `/archive/${series.slug}` : '/archive'} />
      {items.length === 0 ? <p className={styles.empty}>Nothing is archived here yet.</p> : <CardGrid items={items} sizes="(min-width: 900px) 25vw, 50vw" />}
    </PageStage>
  )
}
