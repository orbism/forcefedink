import type { Metadata } from 'next'

import { ArchiveList } from './ArchiveList'

export const metadata: Metadata = {
  title: 'Archive',
  description: 'Past editions, originals and earlier work.',
}

export default function ArchivePage() {
  return <ArchiveList />
}
