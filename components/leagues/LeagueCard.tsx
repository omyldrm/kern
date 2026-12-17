import Link from 'next/link'
import styles from './LeagueCard.module.css'

interface League {
  id: string
  name: string
  slug: string
  description: string
  members: number
  joined: boolean
}

export default function LeagueCard({
  league,
  onToggleJoin,
}: {
  league: League
  onToggleJoin: () => void
}) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <Link href={`/leagues/${league.slug}`} className={styles.name}>#{league.name}</Link>
        <span className={styles.members}>{league.members.toLocaleString()} {league.members === 1 ? 'member' : 'members'}</span>
      </div>
      <p className={styles.description}>{league.description}</p>
      <button
        className={`${styles.joinBtn} ${league.joined ? styles.joined : ''}`}
        onClick={onToggleJoin}
      >
        {league.joined ? 'joined' : 'join'}
      </button>
    </article>
  )
}
