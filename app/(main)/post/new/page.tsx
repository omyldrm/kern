'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './newpost.module.css'
import { api, uploadMedia } from '@/lib/client'
import type { LeagueSummaryDTO } from '@/types'

export default function NewPostPage() {
  const router = useRouter()
  const fileInput = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [caption, setCaption] = useState('')
  const [leagues, setLeagues] = useState<LeagueSummaryDTO[]>([])
  const [selectedLeague, setSelectedLeague] = useState('')
  const [garments, setGarments] = useState([{ brand: '', item: '', price: '' }])
  const [showGarments, setShowGarments] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'idle' | 'uploading' | 'saving'>('idle')

  useEffect(() => {
    // Joined leagues first, since those are where you're competing.
    api<{ leagues: LeagueSummaryDTO[] }>('/api/leagues')
      .then(data => setLeagues([...data.leagues].sort((a, b) => Number(b.joined) - Number(a.joined))))
      .catch(err => setError(err.message))
  }, [])

  // Free the previous preview URL when it changes or the page closes.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const pickFile = (picked: File | undefined) => {
    if (!picked) return
    if (!picked.type.startsWith('image/') && !picked.type.startsWith('video/')) {
      setError('please choose a photo or video.')
      return
    }
    setError('')
    setFile(picked)
    setPreview(URL.createObjectURL(picked))
  }

  const addGarment = () => {
    setGarments(prev => [...prev, { brand: '', item: '', price: '' }])
  }

  const updateGarment = (i: number, field: string, value: string) => {
    setGarments(prev => prev.map((g, idx) => idx === i ? { ...g, [field]: value } : g))
  }

  const removeGarment = (i: number) => {
    setGarments(prev => prev.filter((_, idx) => idx !== i))
  }

  const submit = async () => {
    if (status !== 'idle') return
    if (!file) return setError('add a photo or video first.')
    if (!selectedLeague) return setError('pick a league to post to.')

    setError('')
    try {
      setStatus('uploading')
      const media = await uploadMedia(file, 'post')

      setStatus('saving')
      await api('/api/posts', {
        method: 'POST',
        json: {
          mediaUrl: media.url,
          mediaType: media.mediaType,
          caption,
          league: selectedLeague,
          garments: showGarments ? garments : [],
        },
      })

      router.push(`/leagues/${selectedLeague}`)
    } catch (err) {
      setError((err as Error).message)
      setStatus('idle')
    }
  }

  const isVideo = file?.type.startsWith('video/')

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.cancelBtn} onClick={() => router.back()}>cancel</button>
        <span className={styles.title}>new look</span>
        <button className={styles.postBtn} onClick={submit} disabled={status !== 'idle'}>
          {status === 'uploading' ? 'uploading...' : status === 'saving' ? 'posting...' : 'post'}
        </button>
      </header>

      <input
        ref={fileInput}
        type="file"
        accept="image/*,video/*"
        hidden
        onChange={e => pickFile(e.target.files?.[0])}
      />

      {/* Phones stack photo and form; desktop puts them side by side. */}
      <div className={styles.body}>
        <div className={styles.photoUpload}>
          {preview ? (
            <button className={styles.preview} onClick={() => fileInput.current?.click()} aria-label="change photo or video">
              {isVideo ? (
                <video className={styles.previewMedia} src={preview} muted playsInline loop autoPlay />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not a remote image
                <img className={styles.previewMedia} src={preview} alt="preview of your look" />
              )}
              <span className={styles.previewHint}>tap to change</span>
            </button>
          ) : (
            <div className={styles.photoPlaceholder} onClick={() => fileInput.current?.click()}>
              <span className={styles.uploadIcon}>+</span>
              <span className={styles.uploadLabel}>tap to add photo or video</span>
            </div>
          )}
        </div>

        <div className={styles.form}>
          {error && <p className={styles.error}>{error}</p>}

          <textarea
            className={styles.caption}
            placeholder="say something about this look..."
            value={caption}
            maxLength={2200}
            onChange={e => setCaption(e.target.value)}
            rows={3}
          />

          <div className={styles.field}>
            <label className={styles.label}>post to league</label>
            <div className={styles.leaguePills}>
              {leagues.map(league => (
                <button
                  key={league.id}
                  className={`${styles.pill} ${selectedLeague === league.slug ? styles.pillActive : ''}`}
                  onClick={() => setSelectedLeague(league.slug)}
                >
                  {league.name}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.garmentSection}>
            <button
              className={styles.garmentToggle}
              onClick={() => setShowGarments(s => !s)}
            >
              <span>tag garments</span>
              <span className={styles.toggleArrow}>{showGarments ? '↑' : '↓'}</span>
            </button>

            {showGarments && (
              <div className={styles.garments}>
                {garments.map((g, i) => (
                  <div key={i} className={styles.garmentRow}>
                    <div className={styles.garmentInputs}>
                      <input
                        className={styles.garmentInput}
                        placeholder="brand"
                        value={g.brand}
                        maxLength={60}
                        onChange={e => updateGarment(i, 'brand', e.target.value)}
                      />
                      <input
                        className={styles.garmentInput}
                        placeholder="item name"
                        value={g.item}
                        maxLength={80}
                        onChange={e => updateGarment(i, 'item', e.target.value)}
                      />
                      <input
                        className={styles.garmentInput}
                        placeholder="price"
                        value={g.price}
                        onChange={e => updateGarment(i, 'price', e.target.value)}
                      />
                    </div>
                    {garments.length > 1 && (
                      <button className={styles.removeGarment} onClick={() => removeGarment(i)}>×</button>
                    )}
                  </div>
                ))}
                {garments.length < 10 && (
                  <button className={styles.addGarment} onClick={addGarment}>+ add another</button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
