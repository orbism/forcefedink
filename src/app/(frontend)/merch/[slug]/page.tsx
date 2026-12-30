import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { MerchCard } from '@/components/shop/MerchCard'
import { BackLink } from '@/components/ui/BackLink'
import { Carousel } from '@/components/ui/Carousel'
import { StageHead } from '@/components/ui/StageHead'
import { pic } from '@/lib/format'
import { getMerch, getMerchItem } from '@/lib/queries'
import { PageStage } from '@/motion/PageStage'

import stage from '../../stage.module.css'

type Params = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getMerch()).map((m) => ({ slug: m.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const item = await getMerchItem((await params).slug)
  return item ? { title: item.title, description: item.description ?? undefined } : {}
}

export default async function MerchItemPage({ params }: Params) {
  const { slug } = await params
  const item = await getMerchItem(slug)
  if (!item) notFound()

  // Its own photos if it has any; otherwise the drawing it carries.
  const slides = (item.images?.length ? item.images : item.artwork?.images ?? [])
    .map((i) => pic('full', i.image))
    .filter((p) => p !== null)
    .map((p) => ({ ...p, alt: item.title }))

  const details = [
    ['Item', item.type],
    ['Material', item.material],
    ['Artwork', item.artwork?.title],
  ].filter(([, v]) => Boolean(v))

  return (
    <PageStage from="left" showcase={<Carousel slides={slides} label={`${item.title} images`} />}>
      <BackLink fallback="/merch" />
      <StageHead eyebrow="Merch" title={[item.title]} splash={false} />
      {item.description && <p className={stage.lead}>{item.description}</p>}

      <MerchCard item={item} />

      {details.length > 0 && (
        <>
          <h2 className={`${stage.groupTitle} ${stage.tight}`}>Details</h2>
          <dl className={stage.specs}>
            {details.map(([k, v]) => (
              <div key={k}>
                <dt className="label">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </>
      )}

      {item.shipNote && <p className={stage.note}>{item.shipNote}</p>}
    </PageStage>
  )
}
