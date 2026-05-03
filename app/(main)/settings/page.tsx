'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import styles from './settings.module.css'

export default function SettingsPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('kern_user')
    if (!stored) {
      router.push('/login')
      return
    }
    const parsed = JSON.parse(stored)
    setTimeout(() => {
      setUsername(parsed.username || '')
      setEmail(parsed.email || '')
      setMounted(true)
    }, 0)
  }, [router])

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!mounted) return null

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.backBtn} onClick={() => router.back()}>← back</button>
        <span className={styles.title}>settings</span>
        <button className={styles.saveBtn} onClick={handleSave}>
          {saved ? 'saved.' : 'save'}
        </button>
      </header>

      <div className={styles.sections}>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>profile</span>
          <div className={styles.avatarRow}>
            <div className={styles.avatar} />
            <button className={styles.avatarBtn}>change photo</button>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>username</label>
            <input
              className={styles.input}
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="your name"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>bio</label>
            <textarea
              className={styles.textarea}
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="say something about yourself"
              rows={3}
            />
          </div>
        </div>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>account</span>
          <div className={styles.field}>
            <label className={styles.label}>email</label>
            <input
              className={styles.input}
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your email"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>new password</label>
            <input
              className={styles.input}
              type="password"
              placeholder="leave blank to keep current"
            />
          </div>
        </div>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>leagues</span>
          <p className={styles.sectionHint}>manage the leagues you&apos;re enrolled in from the leagues page.</p>
          <button className={styles.leaguesLink} onClick={() => router.push('/leagues')}>
            go to leagues →
          </button>
        </div>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>danger zone</span>
          <button className={styles.dangerBtn}>delete account</button>
        </div>

      </div>
    </div>
  )
}