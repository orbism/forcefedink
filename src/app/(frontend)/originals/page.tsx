import type { Metadata } from 'next'

import { CardGrid } from '@/components/ui/CardGrid'
import { StageHead } from '@/components/ui/StageHead'
import { SHOP_TABS } from '@/components/site/nav'
import { Tabs } from '@/components/ui/Tabs'
import { originalCard } from '@/lib/cards'
import { getOriginals } from '@/lib/queries'
import { PageStage } from '@/motion/PageStage'

import styles from '../stage.module.css'

export const metadata: Metadata = {
  title: 'Originals',
  description: 'Original ink drawings by Christopher Edward Wedemire. One of each.',
}

export default async function OriginalsPage() {
  const items = (await getOriginals()).filter((o) => o.artwork?.slug && !o.archived).map(originalCard)

  return (
    <PageStage
      from="left"
      motif="cuenca"
      burst={3}
      head={<StageHead eyebrow="Shop" title={['Originals']} detail={['One of each. Ink on paper, signed.']} />}
    >
      <Tabs label="Shop" items={SHOP_TABS} current="/originals" />
      {items.length === 0 ? <p className={styles.empty}>No originals are listed.</p> : <CardGrid items={items} sizes="(min-width: 900px) 25vw, 50vw" />}
    </PageStage>
  )
}
