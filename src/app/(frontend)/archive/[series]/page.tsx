import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getSeries, getSeriesList } from '@/lib/queries'

import { ArchiveList } from '../ArchiveList'

type Params = { params: Promise<{ series: string }> }

export async function generateStaticParams() {
  const series = await getSeriesList()
  return series.map((sr) => ({ series: String(sr.slug) }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { series } = await params
  const doc = await getSeries(series)
  return doc ? { title: doc.title, description: doc.blurb ?? undefined } : {}
}

export default async function SeriesPage({ params }: Params) {
  const { series } = await params
  const doc = await getSeries(series)
  if (!doc) notFound()
  return <ArchiveList series={doc} />
}
