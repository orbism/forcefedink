'use client'

import { useState } from 'react'

import { EnquiryButton } from '@/components/ui/EnquiryButton'
import { merchAvailability, money } from '@/lib/format'
import type { Merch } from '@/lib/shop'

import { SizePicker } from './SizePicker'
import styles from './EditionCard.module.css'

/** Buying panel for merch: size, price, stock. */
export function MerchCard({ item }: { item: Merch }) {
  const [k, setK] = useState(0)
  const size = item.sizes[k]
  const { label, available } = merchAvailability(size ? { ...item, remaining: size.remaining } : item)
  const price = money(size ? size.price ?? item.price : item.price)

  return (
    <div className={styles.card}>
      <SizePicker sizes={item.sizes} value={k} onChange={setK} />
      <div className={styles.row}>
        <span className={styles.price}>{price ?? 'Price on request'}</span>
        <span className={styles.left}>{label}</span>
      </div>
      <EnquiryButton
        type="merch"
        subject={[item.title, size?.label].filter(Boolean).join(', ')}
        label={price ? `Purchase · ${price}` : 'Enquire to buy'}
        disabled={!available}
        disabledLabel={label}
      />
    </div>
  )
}
