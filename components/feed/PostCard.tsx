import styles from './PostCard.module.css'

interface Garment {
  brand: string
  item: string
  price: string
}

interface Post {
  id: string
  username: string
  handle: string
  league: string
  timeAgo: string
  caption: string
  likes: number
  comments: number
  garments: Garment[]
}

export default function PostCard({ post }: { post: Post }) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <div className={styles.avatar} />
        <div className={styles.meta}>
          <span className={styles.username}>{post.username}</span>
          <span className={styles.league}>#{post.league}</span>
        </div>
        <span className={styles.time}>{post.timeAgo}</span>
      </div>

      <div className={styles.photo}>
        <div className={styles.photoPlaceholder} />
      </div>

      <div className={styles.actions}>
        <button className={styles.actionBtn}>
          <span className={styles.heartIcon} />
          <span>{post.likes}</span>
        </button>
        <button className={styles.actionBtn}>
          <span className={styles.commentIcon} />
          <span>{post.comments}</span>
        </button>
      </div>

      <div className={styles.caption}>
        <span className={styles.handle}>{post.handle} </span>
        {post.caption}
      </div>

      {post.garments.length > 0 && (
        <div className={styles.garments}>
          {post.garments.map((g, i) => (
            <div key={i} className={styles.garmentTag}>
              <div>
                <span className={styles.brand}>{g.brand}</span>
                <span className={styles.item}>{g.item}</span>
              </div>
              <span className={styles.price}>{g.price}</span>
            </div>
          ))}
        </div>
      )}
    </article>
  )
}