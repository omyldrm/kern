'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './login.module.css'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    setError('')
    setLoading(true)

    if (!email || !password) {
      setError('please fill in all fields.')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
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

        {error && <p className={styles.error}>{error}</p>}

        <button
          className={styles.submit}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'signing in...' : 'sign in'}
        </button>

        <p className={styles.switch}>
          no account yet?{' '}
          <Link href="/register" className={styles.link}>join kern.</Link>
        </p>
      </div>
    </div>
  )
}