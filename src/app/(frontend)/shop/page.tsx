import type { Metadata } from 'next'

import { SHOP_TABS } from '@/components/site/nav'
import { CardGrid, type CardItem } from '@/components/ui/CardGrid'
import { StageHead } from '@/components/ui/StageHead'
import { Tabs } from '@/components/ui/Tabs'
import { editionCard, merchCard, originalCard } from '@/lib/cards'
import { getEditions, getMerch, getOriginals } from '@/lib/queries'
import { PageStage } from '@/motion/PageStage'

import styles from '../stage.module.css'

export const metadata: Metadata = { title: 'Shop', description: 'Editions, originals and merch by Force Fed Ink.' }

/** What's on sale or coming up. Closed pieces stay on their category page. */
export default async function ShopPage() {
  const [editions, originals, merch] = await Promise.all([getEditions(), getOriginals(), getMerch()])
  const groups: [string, CardItem[]][] = [
    ['Editions', editions.filter((e) => !e.closed).map(editionCard)],
    ['Originals', originals.filter((o) => !o.closed && o.artwork?.slug).map(originalCard)],
    ['Merch', merch.filter((m) => !m.closed).map(merchCard)],
  ]

  return (
    <PageStage from="bottom" motif="tlemcen" head={<StageHead title={['Shop']} detail={['Editions, originals and merch.']} />}>
      <Tabs label="Shop" items={SHOP_TABS} current="/shop" />
      {groups.every(([, items]) => !items.length) && <p className={styles.empty}>Nothing is for sale right now.</p>}
      {groups.map(([label, items]) =>
        items.length ? (
          <section key={label}>
            <h2 className={styles.groupTitle}>{label}</h2>
            <CardGrid items={items} sizes="(min-width: 900px) 25vw, 50vw" />
          </section>
        ) : null,
      )}
    </PageStage>
  )
}
