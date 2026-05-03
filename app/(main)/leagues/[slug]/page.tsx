'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import styles from './league.module.css'

const MOCK_LEAGUE = {
  name: 'dark academia',
  description: 'wool, books, candles, and melancholy.',
  members: 893,
  weeklyTop: [
    { rank: 1, username: 'velvet dusk', handle: '@velvetdusk', points: 312 },
    { rank: 2, username: 'moth hour', handle: '@mothhour', points: 280 },
    { rank: 3, username: 'pale form', handle: '@paleform', points: 241 },
  ],
  seasonChampion: { season: 'spring 2026', username: 'velvet dusk', handle: '@velvetdusk' },
  posts: Array(9).fill(null),
}

const TABS = ['posts', 'leaderboard']

export default function LeaguePage() {
  const { slug } = useParams()
  const [activeTab, setActiveTab] = useState('posts')
  const [joined, setJoined] = useState(false)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/leagues" className={styles.back}>← leagues</Link>
        <button
          className={`${styles.joinBtn} ${joined ? styles.joined : ''}`}
          onClick={() => setJoined(j => !j)}
        >
          {joined ? 'joined' : 'join'}
        </button>
      </header>

      <div className={styles.hero}>
        <h1 className={styles.name}>#{MOCK_LEAGUE.name}</h1>
        <p className={styles.description}>{MOCK_LEAGUE.description}</p>
        <span className={styles.members}>{MOCK_LEAGUE.members.toLocaleString()} members</span>
      </div>

      <div className={styles.tabs}>
        {TABS.map(tab => (
          <button
            key={tab}
            className={`${styles.tab} ${activeTab === tab ? styles.activeTab : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'posts' && (
        <div className={styles.grid}>
          {MOCK_LEAGUE.posts.map((_, i) => (
            <div key={i} className={styles.gridCell} />
          ))}
        </div>
      )}

      {activeTab === 'leaderboard' && (
        <div className={styles.leaderboard}>
          <div className={styles.seasonNote}>
            <span className={styles.seasonDot} />
            <span className={styles.seasonText}>
              {MOCK_LEAGUE.seasonChampion.season} champion —{' '}
              <em>{MOCK_LEAGUE.seasonChampion.username}</em>
            </span>
          </div>

          <div className={styles.weeklyLabel}>this week</div>

          {MOCK_LEAGUE.weeklyTop.map(entry => (
            <div key={entry.rank} className={styles.rankRow}>
              <span className={styles.rank}>
                {entry.rank === 1 ? '①' : entry.rank === 2 ? '②' : '③'}
              </span>
              <div className={styles.rankAvatar} />
              <div className={styles.rankMeta}>
                <span className={styles.rankName}>{entry.username}</span>
                <span className={styles.rankHandle}>{entry.handle}</span>
              </div>
              <span className={styles.rankPoints}>{entry.points} pts</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
