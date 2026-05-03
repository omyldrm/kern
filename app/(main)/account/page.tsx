'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import styles from './account.module.css'

interface User {
  id: string
  username: string
  email: string
}

export default function AccountPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [showFollowers, setShowFollowers] = useState(false)

useEffect(() => {
    const stored = localStorage.getItem('kern_user')
    if (!stored) {
      router.push('/login')
      return
    }
    const parsed = JSON.parse(stored)
    setTimeout(() => {
      setUser(parsed)
      setMounted(true)
    }, 0)
  }, [router])
  if (!mounted) return null

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.wordmark}>kern.</span>
        <button
          className={styles.settingsBtn}
          onClick={() => router.push('/settings')}
        >
          settings
        </button>
      </header>

      <div className={styles.profile}>
        <div className={styles.avatarRow}>
          <div className={styles.avatar} />
          <div className={styles.nameBlock}>
            <span className={styles.name}>{user?.username}</span>
            <span className={styles.handle}>@{user?.username}</span>
            <button
              className={styles.followersBtn}
              onClick={() => setShowFollowers(true)}
            >
              0 followers
            </button>
          </div>
        </div>

        <p className={styles.bio}>no bio yet.</p>

        <div className={styles.leagues}>
          <div className={styles.leagueBadge}>
            <span className={styles.leagueName}>no leagues yet</span>
          </div>
        </div>
      </div>

      <div className={styles.gridSection}>
        <span className={styles.gridLabel}>looks</span>
        <div className={styles.grid}>
          <p className={styles.emptyGrid}>no posts yet.</p>
        </div>
      </div>

      {showFollowers && (
        <div className={styles.overlay} onClick={() => setShowFollowers(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>followers</h2>
            <p className={styles.emptyFollowers}>no followers yet.</p>
          </div>
        </div>
      )}
    </div>
  )
}