import { Badge } from '@/components/ui/Badge/Badge'
import { today, type Loan } from '../../loanService'
import styles from './LoanStatusCard.module.css'

type LoanStatusCardProps = {
  loan: Loan
}

export function LoanStatusCard({ loan }: LoanStatusCardProps) {
  const returned = loan.status === 'DEVOLVIDO' || Boolean(loan.returnDate)
  const lost = loan.status === 'EXTRAVIADO' || Boolean(loan.lossDate)
  const late = !returned && !lost && loan.dueDate < today()

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Status do Empréstimo</h2>
      <Badge tone={lost || late ? 'danger' : returned ? 'neutral' : 'success'}>
        {returned ? 'Devolvido' : lost ? 'Extraviado' : late ? 'Atrasado' : 'Em andamento'}
      </Badge>
    </section>
  )
}
