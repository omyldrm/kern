'use client'

import { useState } from 'react'
import styles from './feed.module.css'

const TABS = ['following', 'explore']

export default function FeedPage() {
  const [activeTab, setActiveTab] = useState('following')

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

      {activeTab === 'following' && (
        <div className={styles.empty}>
          <p className={styles.emptyText}>nothing to see here... for now.</p>
          <p className={styles.emptyHint}>follow people or join leagues to fill your feed.</p>
        </div>
      )}

      {activeTab === 'explore' && (
        <>
          <div className={styles.exploreHeader}>
            <span className={styles.exploreLabel}>top posts this week</span>
          </div>
          <div className={styles.exploreMosaic}>
            <div className={styles.emptyMosaic}>
              <p className={styles.emptyText}>nothing to see here... for now.</p>
              <p className={styles.emptyHint}>be the first to post in a league.</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}