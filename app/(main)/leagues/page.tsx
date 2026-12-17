'use client'

import { useState, useEffect } from 'react'
import styles from './leagues.module.css'
import LeagueCard from '@/components/leagues/LeagueCard'
import { api } from '@/lib/client'
import type { LeagueSummaryDTO } from '@/types'

const AESTHETICS = ['all', 'joined', 'goth', 'dark academia', 'vintage', 'streetwear', 'avant-garde', 'y2k', 'harajuku', 'cottagecore']

export default function LeaguesPage() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [leagues, setLeagues] = useState<LeagueSummaryDTO[]>([])
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [createError, setCreateError] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api<{ leagues: LeagueSummaryDTO[] }>('/api/leagues')
      .then(data => setLeagues(data.leagues))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = leagues.filter(l => {
    const matchesFilter =
      activeFilter === 'all' || (activeFilter === 'joined' ? l.joined : l.name === activeFilter)
    const matchesSearch = l.name.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const toggleJoin = async (league: LeagueSummaryDTO) => {
    try {
      const data = await api<{ joined: boolean; memberCount: number }>(
        `/api/leagues/${league.slug}/membership`,
        { method: league.joined ? 'DELETE' : 'POST' }
      )
      setLeagues(prev =>
        prev.map(l =>
          l.id === league.id
            ? { ...l, joined: data.joined, _count: { ...l._count, members: data.memberCount } }
            : l
        )
      )
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const handleCreate = async () => {
    if (!newName.trim() || !newDesc.trim()) {
      setCreateError('give your league a name and a description.')
      return
    }
    setCreateError('')
    try {
      const data = await api<{ league: LeagueSummaryDTO }>('/api/leagues', {
        method: 'POST',
        json: { name: newName, description: newDesc },
      })
      setLeagues(prev => [...prev, { ...data.league, joined: true, _count: { members: 1, posts: 0 } }])
      setNewName('')
      setNewDesc('')
      setShowCreate(false)
    } catch (err) {
      setCreateError((err as Error).message)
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
        ) : error ? (
          <p className={styles.empty}>{error}</p>
        ) : filtered.length > 0 ? (
          filtered.map(league => (
            <LeagueCard
              key={league.id}
              league={{
                id: league.id,
                name: league.name,
                slug: league.slug,
                description: league.description,
                members: league._count.members,
                joined: league.joined,
              }}
              onToggleJoin={() => toggleJoin(league)}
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
              maxLength={40}
              onChange={e => setNewName(e.target.value)}
            />
            <textarea
              className={styles.modalTextarea}
              placeholder="what belongs here? describe the aesthetic..."
              rows={3}
              value={newDesc}
              maxLength={300}
              onChange={e => setNewDesc(e.target.value)}
            />
            {createError && <p className={styles.modalSub}>{createError}</p>}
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
