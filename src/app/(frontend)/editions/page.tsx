import type { Metadata } from 'next'

import { CardGrid } from '@/components/ui/CardGrid'
import { StageHead } from '@/components/ui/StageHead'
import { SHOP_TABS } from '@/components/site/nav'
import { Tabs } from '@/components/ui/Tabs'
import { editionCard } from '@/lib/cards'
import { getEditions } from '@/lib/queries'
import { PageStage } from '@/motion/PageStage'
import type { Edition } from '@/lib/shop'

import styles from '../stage.module.css'

export const metadata: Metadata = {
  title: 'Editions',
  description: 'Limited editions. Signed, numbered, never reprinted.',
}

export default async function EditionsPage() {
  const editions = (await getEditions()).filter((e) => !e.archived)
  const groups: [string, Edition[]][] = [
    ['Open', editions.filter((d) => !d.closed && d.status === 'live')],
    ['Upcoming', editions.filter((d) => !d.closed && d.status === 'upcoming')],
    ['Closed', editions.filter((d) => d.closed)],
  ]

  return (
    <PageStage
      from="bottom"
      motif="tlemcen"
      head={
        <StageHead eyebrow="Shop" title={['Editions']} detail={['Signed, numbered, never reprinted.']} />
      }
    >
      <Tabs label="Shop" items={SHOP_TABS} current="/editions" />
      {editions.length === 0 && <p className={styles.empty}>No editions are announced.</p>}
      {groups.map(([label, items]) =>
        items.length ? (
          <section key={label}>
            <h2 className={styles.groupTitle}>{label}</h2>
            <CardGrid items={items.map(editionCard)} sizes="(min-width: 900px) 25vw, 50vw" />
          </section>
        ) : null,
      )}
    </PageStage>
  )
}
