'use client'

import { useEffect, useState } from 'react'
import styles from './CommentSection.module.css'
import { api } from '@/lib/client'
import { timeAgo } from '@/lib/format'
import type { CommentDTO } from '@/types'

export default function CommentSection({
  postId,
  onCountChange,
}: {
  postId: string
  onCountChange: (delta: number) => void
}) {
  const [comments, setComments] = useState<CommentDTO[] | null>(null)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    api<{ comments: CommentDTO[] }>(`/api/comments?postId=${postId}`)
      .then(data => setComments(data.comments))
      .catch(err => setError(err.message))
  }, [postId])

  const send = async () => {
    if (!text.trim() || sending) return
    setSending(true)
    setError('')
    try {
      const { comment } = await api<{ comment: CommentDTO }>('/api/comments', {
        method: 'POST',
        json: { postId, body: text },
      })
      setComments(prev => [...(prev ?? []), comment])
      setText('')
      onCountChange(1)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSending(false)
    }
  }

  const remove = async (id: string) => {
    try {
      await api(`/api/comments?id=${id}`, { method: 'DELETE' })
      setComments(prev => prev?.filter(c => c.id !== id) ?? null)
      onCountChange(-1)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className={styles.section}>
      {comments === null && !error && <p className={styles.hint}>loading...</p>}
      {comments?.length === 0 && <p className={styles.hint}>no comments yet.</p>}

      {comments?.map(c => (
        <div key={c.id} className={styles.comment}>
          <p className={styles.body}>
            <span className={styles.author}>{c.author.username} </span>
            {c.body}
          </p>
          <div className={styles.meta}>
            <span>{timeAgo(c.createdAt)}</span>
            {c.canDelete && (
              <button className={styles.delete} onClick={() => remove(c.id)}>delete</button>
            )}
          </div>
        </div>
      ))}

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.inputRow}>
        <input
          className={styles.input}
          placeholder="add a comment..."
          value={text}
          maxLength={500}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
        />
        <button className={styles.send} onClick={send} disabled={sending || !text.trim()}>
          post
        </button>
      </div>
    </div>
  )
}
