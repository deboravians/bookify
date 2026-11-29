import { useState } from 'react'
import { useParams } from 'react-router'
import { CalendarDays } from 'lucide-react'
import { Badge } from '@/components/ui/Badge/Badge'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { TextField } from '@/components/ui/TextField/TextField'
import { extendLoan, formatDate, listLoans, today, type Loan } from './loanService'
import styles from './Loans.module.css'

export function LoanDetailsPage() {
  const { id } = useParams()
  const [updated, setUpdated] = useState<Loan>()
  const [isExtending, setIsExtending] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [error, setError] = useState('')
  const loan = updated?.id === id ? updated : listLoans().find((item) => item.id === id)

  const back = <ButtonLink to="/emprestimos" variant="secondary">Voltar à lista</ButtonLink>

  if (!loan) {
    return <PageHeader title="Empréstimo não encontrado" description="Consulte os registros desta sessão na lista." action={back} />
  }

  const late = loan.dueDate < today()
  const rows = [
    ['Livro', loan.book.title], ['ISBN', loan.book.isbn], ['Leitor', loan.reader.name],
    ['Tipo de leitor', loan.reader.kind], [loan.reader.kind === 'Aluno' ? 'Matrícula' : 'CPF', loan.reader.identifier],
    ['Data do empréstimo', formatDate(loan.date)], ['Prazo de devolução', formatDate(loan.dueDate)],
  ]

  function confirm() {
    if (!loan) return
    try {
      setUpdated(extendLoan(loan.id, newDate))
      setIsExtending(false)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível estender o prazo.')
    }
  }

  return (
    <>
      <PageHeader title="Ficha do Empréstimo" action={back} />
      <p className={styles.notice}>Modo de teste. Alterações ficam nesta sessão do navegador.</p>
      <div className={styles.detailsGrid}>
        <section className={styles.card}>
          <h2>Informações do registro</h2>
          <dl className={styles.details}>
            {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </section>
        <section className={styles.card}>
          <h2>Gerenciamento</h2>
          <div><Badge tone={late ? 'danger' : 'success'}>{late ? 'Atrasado' : 'Em andamento'}</Badge></div>
          <div><Button variant="secondary" onClick={() => {
            setNewDate('')
            setError('')
            setIsExtending(true)
          }}>Estender prazo</Button></div>
        </section>
      </div>
      {isExtending && (
        <ConfirmDialog icon={CalendarDays} title="Estender prazo de devolução"
          description={`Prazo atual de ${loan.book.title}: ${formatDate(loan.dueDate)}.`}
          confirmLabel="Estender prazo" error={error} onConfirm={confirm} onCancel={() => setIsExtending(false)}>
          <TextField label="Novo prazo de devolução" type="date" required value={newDate}
            onChange={(event) => { setNewDate(event.target.value); setError('') }} />
        </ConfirmDialog>
      )}
    </>
  )
}
