export const NAV = [
  { href: '/shop', label: 'Shop' },
  { href: '/archive', label: 'Archive' },
  { href: '/commissions', label: 'Commissions' },
  { href: '/about', label: 'About' },
] as const

/** Set apart from the nav as a button. */
export const CONTACT = { href: '/contact', label: 'Contact' } as const

export const SHOP_TABS = [
  { href: '/shop', label: 'All' },
  { href: '/editions', label: 'Editions' },
  { href: '/originals', label: 'Originals' },
  { href: '/merch', label: 'Merch' },
]

/** The nav section a path belongs to; every shop category sits under Shop. */
export const inSection = (pathname: string, href: string) =>
  href === '/shop' ? SHOP_TABS.some((t) => pathname.startsWith(t.href)) : pathname.startsWith(href)
