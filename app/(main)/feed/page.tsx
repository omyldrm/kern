'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import styles from './feed.module.css'
import PostCard from '@/components/feed/PostCard'
import PostModal from '@/components/post/PostModal'
import { api } from '@/lib/client'
import { thumbnailUrl } from '@/lib/media'
import type { PostDTO } from '@/types'

const TABS = ['following', 'explore'] as const
type Tab = (typeof TABS)[number]

function MosaicCell({ post, large, onOpen }: { post: PostDTO; large?: boolean; onOpen: (p: PostDTO) => void }) {
  return (
    <button
      className={`${styles.mosaicCell} ${large ? styles.mosaicLarge : ''}`}
      style={{ padding: 0, border: 'none', textAlign: 'left' }}
      onClick={() => onOpen(post)}
      aria-label={`open post by ${post.author.username}`}
    >
      <Image
        src={thumbnailUrl(post.mediaUrl, post.mediaType, large ? 800 : 400)}
        alt=""
        fill
        sizes={large ? '66vw' : '33vw'}
        unoptimized
        style={{ objectFit: 'cover' }}
      />
      <div className={styles.mosaicMeta}>
        <span className={styles.mosaicLeague}>#{post.league.name}</span>
        <span className={styles.mosaicLikes}>{post.likeCount} likes</span>
      </div>
    </button>
  )
}

// Alternates a row of one large + two stacked tiles with a row of three tiles.
function Mosaic({ posts, onOpen }: { posts: PostDTO[]; onOpen: (p: PostDTO) => void }) {
  const rows: PostDTO[][] = []
  for (let i = 0; i < posts.length; i += 3) rows.push(posts.slice(i, i + 3))

  return (
    <div className={styles.exploreMosaic}>
      {rows.map((row, i) =>
        i % 2 === 0 ? (
          <div key={i} className={styles.mosaicRow}>
            <MosaicCell post={row[0]} large onOpen={onOpen} />
            {row.length > 1 && (
              <div className={styles.mosaicSmallCol}>
                {row.slice(1).map(p => <MosaicCell key={p.id} post={p} onOpen={onOpen} />)}
              </div>
            )}
          </div>
        ) : (
          <div key={i} className={styles.mosaicRowThree}>
            {row.map(p => <MosaicCell key={p.id} post={p} onOpen={onOpen} />)}
          </div>
        )
      )}
    </div>
  )
}

export default function FeedPage() {
  const [activeTab, setActiveTab] = useState<Tab>('following')
  const [posts, setPosts] = useState<Record<Tab, PostDTO[] | null>>({ following: null, explore: null })
  const [openPost, setOpenPost] = useState<PostDTO | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (posts[activeTab] !== null) return
    api<{ posts: PostDTO[] }>(`/api/posts?feed=${activeTab}`)
      .then(data => setPosts(prev => ({ ...prev, [activeTab]: data.posts })))
      .catch(err => setError(err.message))
  }, [activeTab, posts])

  const removePost = (id: string) =>
    setPosts(prev => ({
      following: prev.following?.filter(p => p.id !== id) ?? null,
      explore: prev.explore?.filter(p => p.id !== id) ?? null,
    }))

  const current = posts[activeTab]

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.wordmark}>kern.</span>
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
      </header>

      {error && (
        <div className={styles.empty}>
          <p className={styles.emptyText}>{error}</p>
        </div>
      )}

      {!error && activeTab === 'following' && current && (
        current.length > 0 ? (
          <div className={styles.posts}>
            {current.map(post => (
              <PostCard key={post.id} post={post} onDeleted={removePost} />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <p className={styles.emptyText}>nothing to see here... for now.</p>
            <p className={styles.emptyHint}>follow people or join leagues to fill your feed.</p>
          </div>
        )
      )}

      {!error && activeTab === 'explore' && current && (
        <>
          <div className={styles.exploreHeader}>
            <span className={styles.exploreLabel}>top posts this week</span>
          </div>
          {current.length > 0 ? (
            <Mosaic posts={current} onOpen={setOpenPost} />
          ) : (
            <div className={styles.exploreMosaic}>
              <div className={styles.emptyMosaic}>
                <p className={styles.emptyText}>nothing to see here... for now.</p>
                <p className={styles.emptyHint}>be the first to post in a league.</p>
              </div>
            </div>
          )}
        </>
      )}

      {openPost && (
        <PostModal post={openPost} onClose={() => setOpenPost(null)} onDeleted={removePost} />
      )}
    </div>
  )
}
