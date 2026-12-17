'use client'

import { useEffect } from 'react'
import styles from './PostModal.module.css'
import PostCard from '@/components/feed/PostCard'
import type { PostDTO } from '@/types'

export default function PostModal({
  post,
  onClose,
  onDeleted,
}: {
  post: PostDTO
  onClose: () => void
  onDeleted?: (id: string) => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <button className={styles.close} onClick={onClose}>close</button>
        <PostCard
          post={post}
          wide
          onDeleted={id => {
            onDeleted?.(id)
            onClose()
          }}
        />
      </div>
    </div>
  )
}
