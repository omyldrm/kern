import Link from 'next/link'
import styles from './page.module.css'

export default function Home() {
  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <span className={styles.wordmark}>kern.</span>
      </div>

      <div className={styles.hero}>
        <h1 className={styles.headline}>
          find your people.<br />wear your world.
        </h1>
        <p className={styles.sub}>
          kern. is a fashion community built for the underground. 
          niche aesthetics, real looks, no noise.
        </p>
      </div>

      <div className={styles.features}>
        <div className={styles.feature}>
          <span className={styles.featureIcon}>◎</span>
          <div>
            <span className={styles.featureTitle}>leagues</span>
            <p className={styles.featureDesc}>join communities built around aesthetics you actually care about. goth, vintage, avant-garde, and more.</p>
          </div>
        </div>
        <div className={styles.feature}>
          <span className={styles.featureIcon}>◈</span>
          <div>
            <span className={styles.featureTitle}>rank up</span>
            <p className={styles.featureDesc}>earn points within your leagues. climb the weekly board. become a seasonal champion.</p>
          </div>
        </div>
        <div className={styles.feature}>
          <span className={styles.featureIcon}>◻</span>
          <div>
            <span className={styles.featureTitle}>no noise</span>
            <p className={styles.featureDesc}>no follower counts. no DMs. no algorithm. just fashion, and the people who get it.</p>
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <Link href="/register" className={styles.primaryBtn}>join kern.</Link>
        <Link href="/login" className={styles.secondaryBtn}>sign in</Link>
      </div>

      <p className={styles.footer}>fashion is personal. kern. keeps it that way.</p>
    </div>
  )
}