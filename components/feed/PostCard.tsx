'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import styles from './PostCard.module.css'
import Avatar from '@/components/ui/Avatar'
import GarmentTag from '@/components/post/GarmentTag'
import CommentSection from '@/components/post/CommentSection'
import { api } from '@/lib/client'
import { timeAgo } from '@/lib/format'
import { postMediaUrl, thumbnailUrl } from '@/lib/media'
import type { PostDTO } from '@/types'

export default function PostCard({
  post,
  onDeleted,
  wide = false,
}: {
  post: PostDTO
  onDeleted?: (id: string) => void
  /** On desktop, show the media beside the details (used in the post dialog). */
  wide?: boolean
}) {
  const [liked, setLiked] = useState(post.likedByMe)
  const [likeCount, setLikeCount] = useState(post.likeCount)
  const [commentCount, setCommentCount] = useState(post.commentCount)
  const [following, setFollowing] = useState(post.followingAuthor)
  const [showComments, setShowComments] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [notice, setNotice] = useState('')

  const toggleLike = async () => {
    const next = !liked
    setLiked(next)
    setLikeCount(c => c + (next ? 1 : -1))
    try {
      const data = await api<{ liked: boolean; likeCount: number }>(
        next ? '/api/likes' : `/api/likes?postId=${post.id}`,
        next ? { method: 'POST', json: { postId: post.id } } : { method: 'DELETE' }
      )
      setLiked(data.liked)
      setLikeCount(data.likeCount)
    } catch (err) {
      setLiked(!next)
      setLikeCount(c => c + (next ? -1 : 1))
      setNotice((err as Error).message)
    }
  }

  const toggleFollow = async () => {
    const next = !following
    setFollowing(next)
    try {
      await api(
        next ? '/api/follows' : `/api/follows?userId=${post.author.id}`,
        next ? { method: 'POST', json: { userId: post.author.id } } : { method: 'DELETE' }
      )
    } catch (err) {
      setFollowing(!next)
      setNotice((err as Error).message)
    }
  }

  const report = async () => {
    setShowMenu(false)
    const reason = window.prompt('why are you reporting this post?')
    if (!reason?.trim()) return
    try {
      await api('/api/reports', { method: 'POST', json: { postId: post.id, reason } })
      setNotice('thanks. we will take a look.')
    } catch (err) {
      setNotice((err as Error).message)
    }
  }

  const remove = async () => {
    setShowMenu(false)
    if (!window.confirm('delete this post? this cannot be undone.')) return
    try {
      await api(`/api/posts?id=${post.id}`, { method: 'DELETE' })
      onDeleted?.(post.id)
    } catch (err) {
      setNotice((err as Error).message)
    }
  }

  return (
    <article className={`${styles.card} ${wide ? styles.wide : ''}`}>
      <div className={styles.top}>
        <Avatar url={post.author.avatarUrl} className={styles.avatar} />
        <div className={styles.meta}>
          <span className={styles.username}>{post.author.username}</span>
          <Link href={`/leagues/${post.league.slug}`} className={styles.league}>#{post.league.name}</Link>
        </div>
        {!post.isMine && (
          <button className={styles.followBtn} onClick={toggleFollow}>
            {following ? 'following' : 'follow'}
          </button>
        )}
        <span className={styles.time}>{timeAgo(post.createdAt)}</span>
        <button className={styles.moreBtn} onClick={() => setShowMenu(s => !s)} aria-label="more options">
          ⋯
        </button>
      </div>

      {showMenu && (
        <div className={styles.menu}>
          {post.isMine ? (
            <button className={styles.menuItem} onClick={remove}>delete post</button>
          ) : (
            <button className={styles.menuItem} onClick={report}>report</button>
          )}
        </div>
      )}

      <div className={styles.photo}>
        {post.mediaType === 'video' ? (
          <video
            className={styles.video}
            src={postMediaUrl(post.mediaUrl, 'video')}
            poster={thumbnailUrl(post.mediaUrl, 'video', 1080)}
            controls
            playsInline
            loop
            preload="metadata"
          />
        ) : (
          <Image
            src={postMediaUrl(post.mediaUrl, 'image')}
            alt={post.caption ?? `a look by ${post.author.username}`}
            fill
            sizes="(max-width: 600px) 100vw, 600px"
            unoptimized
            style={{ objectFit: 'cover' }}
          />
        )}
      </div>

      <div className={styles.actions}>
        <button className={`${styles.actionBtn} ${liked ? styles.liked : ''}`} onClick={toggleLike}>
          <span className={styles.heartIcon} />
          <span>{likeCount}</span>
        </button>
        <button className={styles.actionBtn} onClick={() => setShowComments(s => !s)}>
          <span className={styles.commentIcon} />
          <span>{commentCount}</span>
        </button>
      </div>

      {notice && <p className={styles.notice}>{notice}</p>}

      {post.caption && (
        <div className={styles.caption}>
          <span className={styles.handle}>@{post.author.username} </span>
          {post.caption}
        </div>
      )}

      {post.garments.length > 0 && (
        <div className={styles.garments}>
          {post.garments.map((g, i) => (
            <GarmentTag key={i} garment={g} />
          ))}
        </div>
      )}

      {showComments && (
        <CommentSection postId={post.id} onCountChange={d => setCommentCount(c => c + d)} />
      )}
    </article>
  )
}
