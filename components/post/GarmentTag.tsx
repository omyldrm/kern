import styles from '@/components/feed/PostCard.module.css'
import { formatPrice } from '@/lib/format'
import type { GarmentDTO } from '@/types'

export default function GarmentTag({ garment }: { garment: GarmentDTO }) {
  return (
    <div className={styles.garmentTag}>
      <div>
        <span className={styles.brand}>{garment.brand}</span>
        <span className={styles.item}>{garment.itemName}</span>
      </div>
      <span className={styles.price}>{formatPrice(garment.price, garment.currency)}</span>
    </div>
  )
}
