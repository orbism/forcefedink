import type { Size } from '@/lib/shop'

import styles from './EditionCard.module.css'

/** One button per size; nothing when there is only one. */
export function SizePicker({ sizes, value, onChange }: { sizes: Size[]; value: number; onChange: (i: number) => void }) {
  if (sizes.length < 2) return null
  return (
    <div className={styles.sizes} role="group" aria-label="Size">
      {sizes.map((z, i) => (
        <button key={z.label} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>
          {z.label}
        </button>
      ))}
    </div>
  )
}
