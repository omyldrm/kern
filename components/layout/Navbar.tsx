'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './Navbar.module.css'

// Desktop sidebar. Hidden on phones, where BottomNav is used instead.
const LINKS = [
  { href: '/feed', label: 'feed', icon: 'circle' },
  { href: '/leagues', label: 'leagues', icon: 'square' },
  { href: '/account', label: 'account', icon: 'filled' },
  { href: '/settings', label: 'settings', icon: 'lines' },
] as const

export default function Navbar() {
  const pathname = usePathname()

  return (
    <aside className={styles.sidebar}>
      <Link href="/feed" className={styles.wordmark}>kern.</Link>

      <nav className={styles.links}>
        {LINKS.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className={`${styles.link} ${pathname.startsWith(link.href) ? styles.active : ''}`}
          >
            <span className={`${styles.icon} ${styles[link.icon]}`} />
            {link.label}
          </Link>
        ))}
      </nav>

      <Link href="/post/new" className={styles.postBtn}>+ new look</Link>

      <p className={styles.footer}>fashion is personal.<br />kern. keeps it that way.</p>
    </aside>
  )
}
