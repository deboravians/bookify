import { CalendarDays } from 'lucide-react'
import { Badge } from '@/components/ui/Badge/Badge'
import { Button } from '@/components/ui/Button/Button'
import { today, type Loan } from '../../loanService'
import styles from './LoanStatusCard.module.css'

type LoanStatusCardProps = {
  loan: Loan
  onExtend?: () => void
  disabled?: boolean
}

export function LoanStatusCard({ loan, onExtend, disabled }: LoanStatusCardProps) {
  const returned = loan.status === 'DEVOLVIDO' || Boolean(loan.returnDate)
  const lost = loan.status === 'EXTRAVIADO' || Boolean(loan.lossDate)
  const late = !returned && !lost && loan.dueDate < today()

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Status do Empréstimo</h2>
      <Badge tone={lost || late ? 'danger' : returned ? 'neutral' : 'success'}>
        {returned ? 'Devolvido' : lost ? 'Extraviado' : late ? 'Atrasado' : 'Em andamento'}
      </Badge>
      {onExtend && (
        <Button variant="secondary" size="sm" onClick={onExtend} disabled={disabled}>
          <CalendarDays size={14} aria-hidden />
          Estender prazo
        </Button>
      )}
    </section>
  )
}
