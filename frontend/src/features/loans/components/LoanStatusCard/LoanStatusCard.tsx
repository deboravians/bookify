import { CalendarDays, RotateCcw, TriangleAlert } from 'lucide-react'
import { Badge } from '@/components/ui/Badge/Badge'
import { Button } from '@/components/ui/Button/Button'
import { today, type Loan } from '../../loanService'
import styles from './LoanStatusCard.module.css'

type LoanStatusCardProps = {
  loan: Loan
  onExtend?: () => void
  onReturn?: () => void
  onLoss?: () => void
  disabled?: boolean
}

export function LoanStatusCard({ loan, onExtend, onReturn, onLoss, disabled }: LoanStatusCardProps) {
  const returned = loan.status === 'DEVOLVIDO' || Boolean(loan.returnDate)
  const lost = loan.status === 'EXTRAVIADO' || Boolean(loan.lossDate)
  const late = !returned && !lost && loan.dueDate < today()

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Status do Empréstimo</h2>
      <Badge tone={lost || late ? 'danger' : returned ? 'neutral' : 'success'}>
        {returned ? 'Devolvido' : lost ? 'Extraviado' : late ? 'Atrasado' : 'Em andamento'}
      </Badge>
      {onReturn && (
        <Button size="sm" fullWidth onClick={onReturn} disabled={disabled}>
          <RotateCcw size={14} aria-hidden />
          Registrar devolução
        </Button>
      )}
      {onExtend && (
        <Button variant="secondary" size="sm" fullWidth onClick={onExtend} disabled={disabled}>
          <CalendarDays size={14} aria-hidden />
          Estender prazo
        </Button>
      )}
      {onLoss && (
        <Button variant="danger" size="sm" fullWidth onClick={onLoss} disabled={disabled}>
          <TriangleAlert size={14} aria-hidden />
          Registrar extravio
        </Button>
      )}
    </section>
  )
}
