import styles from './LeagueCard.module.css'

interface League {
  id: string
  name: string
  description: string
  members: number
  aesthetic: string
}

export default function LeagueCard({ league }: { league: League }) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <span className={styles.name}>#{league.name}</span>
        <span className={styles.members}>{league.members.toLocaleString()} members</span>
      </div>
      <p className={styles.description}>{league.description}</p>
      <button className={styles.joinBtn}>join</button>
    </article>
  )
}