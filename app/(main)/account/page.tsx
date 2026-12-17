'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import styles from './account.module.css'
import Avatar from '@/components/ui/Avatar'
import PostGrid from '@/components/feed/PostGrid'
import PostModal from '@/components/post/PostModal'
import { api } from '@/lib/client'
import type { AuthorDTO, MeDTO, PostDTO } from '@/types'

export default function AccountPage() {
  const router = useRouter()
  const [user, setUser] = useState<MeDTO | null>(null)
  const [posts, setPosts] = useState<PostDTO[]>([])
  const [followers, setFollowers] = useState<AuthorDTO[]>([])
  const [showFollowers, setShowFollowers] = useState(false)
  const [openPost, setOpenPost] = useState<PostDTO | null>(null)

  useEffect(() => {
    Promise.all([
      api<{ user: MeDTO }>('/api/auth/me'),
      api<{ posts: PostDTO[] }>('/api/posts?user=me'),
      api<{ followers: AuthorDTO[] }>('/api/follows'),
    ])
      .then(([me, mine, f]) => {
        setUser(me.user)
        setPosts(mine.posts)
        setFollowers(f.followers)
      })
      .catch(() => {})
  }, [])

  if (!user) return null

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
          <Avatar url={user.avatarUrl} className={styles.avatar} />
          <div className={styles.nameBlock}>
            <span className={styles.name}>{user.username}</span>
            <span className={styles.handle}>@{user.username}</span>
            {/* Only you can see your followers. */}
            <button
              className={styles.followersBtn}
              onClick={() => setShowFollowers(true)}
            >
              {followers.length} {followers.length === 1 ? 'follower' : 'followers'}
            </button>
          </div>
        </div>

        <p className={styles.bio}>{user.bio || 'no bio yet.'}</p>

        {user.championships.map((c, i) => (
          <div key={i} className={styles.championNote}>
            <span className={styles.championDot} />
            <span className={styles.championText}>
              {c.season} champion — <em>#{c.league}</em>
            </span>
          </div>
        ))}

        <div className={styles.leagues}>
          {user.leagues.length === 0 ? (
            <div className={styles.leagueBadge}>
              <span className={styles.leagueName}>no leagues yet</span>
            </div>
          ) : (
            user.leagues.map(l => (
              <Link key={l.slug} href={`/leagues/${l.slug}`} className={styles.leagueBadge}>
                <span className={styles.leagueName}>#{l.name}</span>
                <span className={styles.leagueRank}>{l.points} pts</span>
              </Link>
            ))
          )}
        </div>
      </div>

      <div className={styles.gridSection}>
        <span className={styles.gridLabel}>looks</span>
        {posts.length > 0 ? (
          <PostGrid
            posts={posts}
            gridClassName={styles.grid}
            cellClassName={styles.gridCell}
            onOpen={setOpenPost}
          />
        ) : (
          <div className={styles.grid}>
            <p className={styles.emptyGrid}>no posts yet.</p>
          </div>
        )}
      </div>

      {showFollowers && (
        <div className={styles.overlay} onClick={() => setShowFollowers(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>followers</h2>
            {followers.length === 0 ? (
              <p className={styles.emptyFollowers}>no followers yet.</p>
            ) : (
              <div className={styles.followerList}>
                {followers.map(f => (
                  <div key={f.id} className={styles.followerRow}>
                    <Avatar url={f.avatarUrl} className={styles.followerAvatar} />
                    <span className={styles.followerHandle}>@{f.username}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {openPost && (
        <PostModal
          post={openPost}
          onClose={() => setOpenPost(null)}
          onDeleted={id => setPosts(prev => prev.filter(p => p.id !== id))}
        />
      )}
    </div>
  )
}
