import { BookStatusBadge } from '../BookStatusBadge/BookStatusBadge'
import type { BookStatus } from '../../types'
import styles from './BookStatusCard.module.css'

export function BookStatusCard({ status }: { status: BookStatus }) {
  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Status do Livro</h2>
      <BookStatusBadge status={status} />
    </section>
  )
}
