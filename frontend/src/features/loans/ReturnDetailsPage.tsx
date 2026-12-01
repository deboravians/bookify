import { useParams } from 'react-router'
import { Badge } from '@/components/ui/Badge/Badge'
import { ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { formatDate, listLoans } from './loanService'
import styles from './Loans.module.css'

export function ReturnDetailsPage() {
  const { id } = useParams()
  const loan = listLoans().find((record) => record.id === id && record.returnDate)
  const back = <ButtonLink to="/devolucoes" variant="secondary">Voltar ao histórico</ButtonLink>

  if (!loan?.returnDate) {
    return <PageHeader title="Devolução não encontrada" description="Consulte as devoluções registradas nesta sessão." action={back} />
  }

  const rows = [
    ['Livro', loan.book.title],
    ['ISBN', loan.book.isbn],
    ['Leitor', loan.reader.name],
    ['Tipo de leitor', loan.reader.kind],
    [loan.reader.kind === 'Aluno' ? 'Matrícula' : 'CPF', loan.reader.identifier],
    ['Data do empréstimo', formatDate(loan.date)],
    ['Prazo de devolução', formatDate(loan.dueDate)],
    ['Data da devolução', formatDate(loan.returnDate)],
  ]

  return (
    <>
      <PageHeader title="Ficha de Devolução" action={back} />
      <p className={styles.notice}>Modo de teste. Registro desta sessão do navegador.</p>
      <div className={styles.detailsGrid}>
        <section className={styles.card}>
          <h2>Dados da devolução</h2>
          <dl className={styles.details}>
            {rows.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </section>
        <section className={styles.card}>
          <h2>Situação do empréstimo</h2>
          <div><Badge tone="success">Devolvido</Badge></div>
        </section>
      </div>
    </>
  )
}
