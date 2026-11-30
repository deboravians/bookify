import { Link } from 'react-router'
import { formatDate, type Loan } from '../../loanService'
import styles from './LoanInfoCard.module.css'

const bookStatuses: Record<string, string> = {
  DISPONIVEL: 'Disponível',
  EMPRESTADO: 'Emprestado',
  EXTRAVIADO: 'Extraviado',
  INATIVO: 'Inativo',
}

type LoanInfoCardProps = {
  loan: Loan
}

export function LoanInfoCard({ loan }: LoanInfoCardProps) {
  const isStudent = loan.reader.kind === 'Aluno'
  const identifier = isStudent ? loan.reader.identifier : loan.reader.identifier.replace(
    /^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4',
  )
  const rows = [
    ['Número do registro', loan.id],
    ['Livro', loan.book.title],
    ['ISBN', loan.book.isbn || '-'],
    ['Status do livro', bookStatuses[loan.book.status] ?? (loan.book.status || '-')],
    ['Tipo de leitor', loan.reader.kind],
    [isStudent ? 'Matrícula' : 'CPF', identifier],
    ['Data do empréstimo', formatDate(loan.date)],
    ['Prazo de devolução', formatDate(loan.dueDate)],
  ]
  if (loan.returnDate) rows.push(['Data da devolução', formatDate(loan.returnDate)])
  if (loan.lossDate) rows.push(['Data do extravio', formatDate(loan.lossDate)])

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Informações de Registro</h2>
      <dl className={styles.list}>
        <div className={styles.row}>
          <dt>Leitor</dt>
          <dd>
            {loan.reader.id ? (
              <Link to={`/${isStudent ? 'alunos' : 'professores'}/${loan.reader.id}`}>
                {loan.reader.name}
              </Link>
            ) : loan.reader.name}
          </dd>
        </div>
        {rows.map(([label, value]) => (
          <div key={label} className={styles.row}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
