import BottomNav from '@/components/layout/BottomNav'
import Navbar from '@/components/layout/Navbar'
import styles from './layout.module.css'

// Phones: a single 480px column with a bottom tab bar.
// Desktop (900px and wider): a fixed sidebar with wider page layouts.
export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={styles.wrapper}>
      <Navbar />
      <div className={styles.content}>
        {children}
      </div>
      <BottomNav />
    </div>
  )
}
