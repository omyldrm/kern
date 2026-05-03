'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './newpost.module.css'

const LEAGUES = ['goth', 'dark academia', 'vintage', 'streetwear', 'avant-garde', 'y2k', 'harajuku', 'cottagecore']

export default function NewPostPage() {
  const router = useRouter()
  const [caption, setCaption] = useState('')
  const [selectedLeague, setSelectedLeague] = useState('')
  const [garments, setGarments] = useState([{ brand: '', item: '', price: '' }])
  const [showGarments, setShowGarments] = useState(false)

  const addGarment = () => {
    setGarments(prev => [...prev, { brand: '', item: '', price: '' }])
  }

  const updateGarment = (i: number, field: string, value: string) => {
    setGarments(prev => prev.map((g, idx) => idx === i ? { ...g, [field]: value } : g))
  }

  const removeGarment = (i: number) => {
    setGarments(prev => prev.filter((_, idx) => idx !== i))
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.cancelBtn} onClick={() => router.back()}>cancel</button>
        <span className={styles.title}>new look</span>
        <button className={styles.postBtn}>post</button>
      </header>

      <div className={styles.photoUpload}>
        <div className={styles.photoPlaceholder}>
          <span className={styles.uploadIcon}>+</span>
          <span className={styles.uploadLabel}>tap to add photo or video</span>
        </div>
      </div>

      <div className={styles.form}>
        <textarea
          className={styles.caption}
          placeholder="say something about this look..."
          value={caption}
          onChange={e => setCaption(e.target.value)}
          rows={3}
        />

        <div className={styles.field}>
          <label className={styles.label}>post to league</label>
          <div className={styles.leaguePills}>
            {LEAGUES.map(league => (
              <button
                key={league}
                className={`${styles.pill} ${selectedLeague === league ? styles.pillActive : ''}`}
                onClick={() => setSelectedLeague(league)}
              >
                {league}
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
                      onChange={e => updateGarment(i, 'brand', e.target.value)}
                    />
                    <input
                      className={styles.garmentInput}
                      placeholder="item name"
                      value={g.item}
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
              <button className={styles.addGarment} onClick={addGarment}>+ add another</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}