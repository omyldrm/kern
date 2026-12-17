'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import styles from './league.module.css'
import Avatar from '@/components/ui/Avatar'
import PostGrid from '@/components/feed/PostGrid'
import PostModal from '@/components/post/PostModal'
import { api } from '@/lib/client'
import type { LeaderboardEntryDTO, LeagueDetailDTO, PostDTO } from '@/types'

const TABS = ['posts', 'leaderboard']
const RANK_MARKS = ['①', '②', '③']

interface LeagueResponse {
  league: LeagueDetailDTO
  leaderboard: LeaderboardEntryDTO[]
  champion: { season: string; username: string } | null
}

export default function LeaguePage() {
  const { slug } = useParams<{ slug: string }>()
  const [activeTab, setActiveTab] = useState('posts')
  const [data, setData] = useState<LeagueResponse | null>(null)
  const [posts, setPosts] = useState<PostDTO[] | null>(null)
  const [openPost, setOpenPost] = useState<PostDTO | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<LeagueResponse>(`/api/leagues/${slug}`)
      .then(setData)
      .catch(err => setError(err.message))
    api<{ posts: PostDTO[] }>(`/api/posts?league=${slug}`)
      .then(d => setPosts(d.posts))
      .catch(err => setError(err.message))
  }, [slug])

  const toggleJoin = async () => {
    if (!data) return
    try {
      const res = await api<{ joined: boolean; memberCount: number }>(
        `/api/leagues/${slug}/membership`,
        { method: data.league.joined ? 'DELETE' : 'POST' }
      )
      setData({ ...data, league: { ...data.league, joined: res.joined, memberCount: res.memberCount } })
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (error && !data) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <Link href="/leagues" className={styles.back}>← leagues</Link>
        </header>
        <p className={styles.emptyText}>{error}</p>
      </div>
    )
  }

  if (!data) return null
  const { league, leaderboard, champion } = data

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/leagues" className={styles.back}>← leagues</Link>
        <button
          className={`${styles.joinBtn} ${league.joined ? styles.joined : ''}`}
          onClick={toggleJoin}
        >
          {league.joined ? 'joined' : 'join'}
        </button>
      </header>

      <div className={styles.hero}>
        <h1 className={styles.name}>#{league.name}</h1>
        <p className={styles.description}>{league.description}</p>
        <span className={styles.members}>{league.memberCount.toLocaleString()} {league.memberCount === 1 ? 'member' : 'members'}</span>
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

      {/* Phones show one tab at a time; desktop shows posts and leaderboard side by side. */}
      <div className={styles.body}>
        <div className={activeTab !== 'posts' ? styles.mobileHidden : undefined}>
          {posts === null ? null : posts.length > 0 ? (
            <PostGrid
              posts={posts}
              gridClassName={styles.grid}
              cellClassName={styles.gridCell}
              onOpen={setOpenPost}
            />
          ) : (
            <p className={styles.emptyText}>no looks here yet. be the first to post.</p>
          )}
        </div>

        <div className={`${styles.leaderboard} ${activeTab !== 'leaderboard' ? styles.mobileHidden : ''}`}>
          {champion && (
            <div className={styles.seasonNote}>
              <span className={styles.seasonDot} />
              <span className={styles.seasonText}>
                {champion.season} champion — <em>{champion.username}</em>
              </span>
            </div>
          )}

          <div className={styles.weeklyLabel}>this week</div>

          {leaderboard.length === 0 && (
            <p className={styles.emptyText}>no points yet this week. likes on your looks earn points.</p>
          )}

          {leaderboard.map((entry, i) => (
            <div key={entry.user.id} className={styles.rankRow}>
              <span className={styles.rank}>{RANK_MARKS[i] ?? i + 1}</span>
              <Avatar url={entry.user.avatarUrl} className={styles.rankAvatar} />
              <div className={styles.rankMeta}>
                <span className={styles.rankName}>{entry.user.username}</span>
                <span className={styles.rankHandle}>@{entry.user.username}</span>
              </div>
              <span className={styles.rankPoints}>{entry.points} pts</span>
            </div>
          ))}
        </div>
      </div>

      {openPost && (
        <PostModal
          post={openPost}
          onClose={() => setOpenPost(null)}
          onDeleted={id => setPosts(prev => prev?.filter(p => p.id !== id) ?? null)}
        />
      )}
    </div>
  )
}
