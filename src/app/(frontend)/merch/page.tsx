import type { Metadata } from 'next'

import { SHOP_TABS } from '@/components/site/nav'
import { CardGrid } from '@/components/ui/CardGrid'
import { StageHead } from '@/components/ui/StageHead'
import { Tabs } from '@/components/ui/Tabs'
import { merchCard } from '@/lib/cards'
import { getMerch } from '@/lib/queries'
import { PageStage } from '@/motion/PageStage'

import styles from '../stage.module.css'

export const metadata: Metadata = { title: 'Merch', description: 'Merch by Force Fed Ink.' }

export default async function MerchPage() {
  const items = (await getMerch()).map(merchCard)
  return (
    <PageStage from="bottom" motif="rabat" head={<StageHead eyebrow="Shop" title={['Merch']} />}>
      <Tabs label="Shop" items={SHOP_TABS} current="/merch" />
      {items.length === 0 ? <p className={styles.empty}>No merch is listed.</p> : <CardGrid items={items} sizes="(min-width: 900px) 25vw, 50vw" />}
    </PageStage>
  )
}
