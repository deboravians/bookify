import { Switch } from '@/components/ui/Switch/Switch'
import { BookStatusBadge } from '../BookStatusBadge/BookStatusBadge'
import type { BookStatus } from '../../types'
import styles from './BookStatusCard.module.css'

type BookStatusCardProps = {
  status: BookStatus
  onToggle: () => void
  disabled?: boolean
}

export function BookStatusCard({ status, onToggle, disabled }: BookStatusCardProps) {
  const canToggle = status === 'DISPONIVEL' || status === 'INATIVO'

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Status do Livro</h2>
      <BookStatusBadge status={status} />
      {canToggle ? (
        <Switch
          label={status === 'DISPONIVEL' ? 'Disponível para empréstimos' : 'Livro inativo'}
          checked={status === 'DISPONIVEL'}
          onChange={onToggle}
          disabled={disabled}
        />
      ) : (
        <p className={styles.message}>
          {status === 'EMPRESTADO'
            ? 'Registre a devolução antes de inativar o livro.'
            : 'Livros extraviados não podem ser inativados ou reativados.'}
        </p>
      )}
    </section>
  )
}
