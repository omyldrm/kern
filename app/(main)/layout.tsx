import BottomNav from '@/components/layout/BottomNav'
import styles from './layout.module.css'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.content}>
        {children}
      </div>
      <BottomNav />
    </div>
  )
}