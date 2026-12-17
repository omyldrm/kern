'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './BottomNav.module.css'

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className={styles.nav}>
       <Link href="/post/new" className={styles.tabPost}>
        <span className={styles.postBtn}>+</span>
      </Link>

      
      <Link href="/feed" className={`${styles.tab} ${pathname.startsWith('/feed') ? styles.active : ''}`}>
        <span className={styles.icon}>
          <span className={styles.iconCircle} />
        </span>
        <span className={styles.label}>feed</span>
      </Link>

      <Link href="/leagues" className={`${styles.tab} ${pathname.startsWith('/leagues') ? styles.active : ''}`}>
        <span className={styles.icon}>
          <span className={styles.iconSquare} />
        </span>
        <span className={styles.label}>leagues</span>
      </Link>

      <Link href="/account" className={`${styles.tab} ${pathname.startsWith('/account') ? styles.active : ''}`}>
        <span className={styles.icon}>
          <span className={styles.iconCircleFilled} />
        </span>
        <span className={styles.label}>account</span>
      </Link>
    </nav>
  )
}