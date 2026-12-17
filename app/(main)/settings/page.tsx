'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import styles from './settings.module.css'
import Avatar from '@/components/ui/Avatar'
import { api, uploadMedia } from '@/lib/client'
import type { MeDTO } from '@/types'

export default function SettingsPage() {
  const router = useRouter()
  const fileInput = useRef<HTMLInputElement>(null)
  const [mounted, setMounted] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    api<{ user: MeDTO }>('/api/auth/me')
      .then(({ user }) => {
        setUsername(user.username)
        setEmail(user.email)
        setBio(user.bio ?? '')
        setAvatarUrl(user.avatarUrl)
        setMounted(true)
      })
      .catch(err => setMessage(err.message))
  }, [])

  const handleSave = async () => {
    if (saving) return
    setSaving(true)
    setMessage('')
    try {
      await api('/api/auth/me', {
        method: 'PATCH',
        json: { username, email, bio, newPassword, currentPassword },
      })
      setCurrentPassword('')
      setNewPassword('')
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setMessage((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const changePhoto = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    setMessage('')
    try {
      const { url } = await uploadMedia(file, 'avatar')
      await api('/api/auth/me', { method: 'PATCH', json: { avatarUrl: url } })
      setAvatarUrl(url)
    } catch (err) {
      setMessage((err as Error).message)
    } finally {
      setUploading(false)
    }
  }

  const signOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  const deleteAccount = async () => {
    if (!currentPassword) {
      setMessage('enter your current password above to delete your account.')
      return
    }
    if (!window.confirm('delete your account? your looks, comments and points will be gone for good.')) return
    try {
      await api('/api/auth/me', { method: 'DELETE', json: { password: currentPassword } })
      router.push('/')
    } catch (err) {
      setMessage((err as Error).message)
    }
  }

  if (!mounted) return message ? <p className={styles.sectionHint}>{message}</p> : null

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.backBtn} onClick={() => router.back()}>← back</button>
        <span className={styles.title}>settings</span>
        <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
          {saved ? 'saved.' : saving ? 'saving...' : 'save'}
        </button>
      </header>

      <div className={styles.sections}>
        {message && <p className={styles.sectionHint}>{message}</p>}

        <div className={styles.section}>
          <span className={styles.sectionLabel}>profile</span>
          <div className={styles.avatarRow}>
            <Avatar url={avatarUrl} className={styles.avatar} />
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              hidden
              onChange={e => changePhoto(e.target.files?.[0])}
            />
            <button className={styles.avatarBtn} onClick={() => fileInput.current?.click()} disabled={uploading}>
              {uploading ? 'uploading...' : 'change photo'}
            </button>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>username</label>
            <input
              className={styles.input}
              value={username}
              maxLength={30}
              onChange={e => setUsername(e.target.value)}
              placeholder="your name"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>bio</label>
            <textarea
              className={styles.textarea}
              value={bio}
              maxLength={300}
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
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="leave blank to keep current"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>current password</label>
            <input
              className={styles.input}
              type="password"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              placeholder="needed to change email or password"
            />
          </div>
          <button className={styles.leaguesLink} onClick={signOut}>sign out →</button>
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
          <button className={styles.dangerBtn} onClick={deleteAccount}>delete account</button>
        </div>

      </div>
    </div>
  )
}
