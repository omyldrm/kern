'use client'

import { useState, useEffect } from 'react'
import styles from './leagues.module.css'
import LeagueCard from '@/components/leagues/LeagueCard'

const AESTHETICS = ['all', 'goth', 'dark academia', 'vintage', 'streetwear', 'avant-garde', 'y2k', 'harajuku', 'cottagecore']

interface League {
  id: string
  name: string
  slug: string
  description: string
  _count: { members: number, posts: number }
}

export default function LeaguesPage() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [leagues, setLeagues] = useState<League[]>([])
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/leagues')
      .then(res => res.json())
      .then(data => {
        setLeagues(data.leagues || [])
        setLoading(false)
      })
  }, [])

  const filtered = leagues.filter(l => {
    const matchesFilter = activeFilter === 'all' || l.name === activeFilter
    const matchesSearch = l.name.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const handleCreate = async () => {
    if (!newName || !newDesc) return
    const res = await fetch('/api/leagues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, description: newDesc }),
    })
    const data = await res.json()
    if (res.ok) {
      setLeagues(prev => [...prev, { ...data.league, _count: { members: 0, posts: 0 } }])
      setNewName('')
      setNewDesc('')
      setShowCreate(false)
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.wordmark}>kern.</span>
        <button className={styles.createBtn} onClick={() => setShowCreate(true)}>
          + new league
        </button>
      </header>

      <div className={styles.searchRow}>
        <input
          className={styles.search}
          placeholder="search leagues..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className={styles.filters}>
        {AESTHETICS.map(a => (
          <button
            key={a}
            className={`${styles.filter} ${activeFilter === a ? styles.activeFilter : ''}`}
            onClick={() => setActiveFilter(a)}
          >
            {a}
          </button>
        ))}
      </div>

      <div className={styles.leagues}>
        {loading ? (
          <p className={styles.empty}>loading...</p>
        ) : filtered.length > 0 ? (
          filtered.map(league => (
            <LeagueCard
              key={league.id}
              league={{
                id: league.id,
                name: league.name,
                description: league.description,
                members: league._count.members,
                aesthetic: league.name,
              }}
            />
          ))
        ) : (
          <p className={styles.empty}>no leagues found.</p>
        )}
      </div>

      {showCreate && (
        <div className={styles.overlay} onClick={() => setShowCreate(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>new league</h2>
            <p className={styles.modalSub}>once created, it belongs to the community.</p>
            <input
              className={styles.modalInput}
              placeholder="league name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
            />
            <textarea
              className={styles.modalTextarea}
              placeholder="what belongs here? describe the aesthetic..."
              rows={3}
              value={newDesc}
              onChange={e => setNewDesc(e.target.value)}
            />
            <div className={styles.modalActions}>
              <button className={styles.modalCancel} onClick={() => setShowCreate(false)}>cancel</button>
              <button className={styles.modalSubmit} onClick={handleCreate}>create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}