import type { ReactNode } from 'react'
import { Logo } from '@/components/Logo/Logo'
import { BrandPanel } from '../BrandPanel/BrandPanel'
import SwarmCursor from '../SwarmCursor/SwarmCursor'
import styles from './AuthLayout.module.css'

type AuthLayoutProps = {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.brand}>
        <BrandPanel />
      </div>

      <main className={styles.main}>
        <SwarmCursor
          className={styles.cursor}
          color="#2d4e35"
          accentColor="#aa573e"
          count={450}
          size={2}
          spread={65}
          targets="a, button, input"
          idle="hide"
          intro={false}
          clickEffect="pulse"
          lightMode
          dpr={1}
        >
          <div className={styles.loginContent}>
            <header className={styles.topbar}>
              <div className={styles.mobileLogo}>
                <Logo variant="dark" />
              </div>
            </header>
            <div className={styles.formContainer}>{children}</div>
          </div>
        </SwarmCursor>
      </main>
    </div>
  )
}
