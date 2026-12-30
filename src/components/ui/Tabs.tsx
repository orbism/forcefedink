import Link from 'next/link'

import styles from './Tabs.module.css'
import { ViewToggle } from './ViewToggle'

/** A grid page's toolbar: links to its sibling lists, and the view toggle. */
export function Tabs({ label, items, current }: { label: string; items: { href: string; label: string }[]; current: string }) {
  return (
    <div className={styles.bar}>
      <nav className={styles.tabs} aria-label={label}>
        {items.map((t) => (
          <Link key={t.href} href={t.href} aria-current={t.href === current ? 'page' : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>
      <ViewToggle />
    </div>
  )
}
