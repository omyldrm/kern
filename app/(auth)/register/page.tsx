'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './register.module.css'

const LEAGUES = ['goth', 'dark academia', 'vintage', 'streetwear', 'avant-garde', 'y2k', 'harajuku', 'cottagecore']

export default function RegisterPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const toggle = (league: string) => {
    setSelected(prev =>
      prev.includes(league) ? prev.filter(l => l !== league) : [...prev, league]
    )
  }

  const handleSubmit = async () => {
    setError('')
    setLoading(true)

    if (!username || !email || !password) {
      setError('please fill in all fields.')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'something went wrong.')
        setLoading(false)
        return
      }

      localStorage.setItem('kern_user', JSON.stringify(data.user))
      router.push('/feed')
    } catch (err) {
      setError('something went wrong. try again.')
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <span className={styles.wordmark}>kern.</span>
        <p className={styles.tagline}>find your people. wear your world.</p>
      </div>

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>username</label>
          <input
            className={styles.input}
            type="text"
            placeholder="how you'll appear"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>email</label>
          <input
            className={styles.input}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>password</label>
          <input
            className={styles.input}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>

        <div className={styles.leagueField}>
          <label className={styles.label}>join some leagues to start</label>
          <p className={styles.leagueHint}>you can always join more later</p>
          <div className={styles.leaguePills}>
            {LEAGUES.map(league => (
              <button
                key={league}
                className={`${styles.pill} ${selected.includes(league) ? styles.pillActive : ''}`}
                onClick={() => toggle(league)}
              >
                {league}
              </button>
            ))}
          </div>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <button
          className={styles.submit}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'creating account...' : 'create account'}
        </button>

        <p className={styles.switch}>
          already on kern.?{' '}
          <Link href="/login" className={styles.link}>sign in</Link>
        </p>
      </div>
    </div>
  )
}