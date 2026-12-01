import { Logo } from '@/components/Logo/Logo'
import styles from './BrandPanel.module.css'

export function BrandPanel() {
  return (
    <aside className={styles.panel}>
      <div className={styles.brand}>
        <Logo />
      </div>
    </aside>
  )
}
