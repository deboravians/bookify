import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/Badge/Badge'
import { ButtonLink } from '@/components/ui/Button/Button'
import { Pagination } from '@/components/ui/Pagination/Pagination'
import { usePagination } from '@/hooks/usePagination'
import { formatDate, getBookLoans, getReaderLoans, today, type Loan } from '../../loanService'
import styles from './LoanHistoryTable.module.css'

type LoanHistoryTableProps = {
  readerType: 'ALUNO' | 'PROFESSOR'
  readerId: string
  bookId?: never
} | {
  bookId: string
  readerType?: never
  readerId?: never
}

type HistoryResult = {
  key: string
  loans: Loan[]
  error: string | null
}

export function LoanHistoryTable(props: LoanHistoryTableProps) {
  const [result, setResult] = useState<HistoryResult | null>(null)
  const isBook = props.bookId !== undefined
  const key = isBook ? `LIVRO:${props.bookId}` : `${props.readerType}:${props.readerId}`

  useEffect(() => {
    const controller = new AbortController()
    const request = props.bookId !== undefined
      ? getBookLoans(props.bookId, controller.signal)
      : getReaderLoans(props.readerType, props.readerId, controller.signal)
    request
      .then((loans) => {
        if (!controller.signal.aborted) setResult({ key, loans, error: null })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            key,
            loans: [],
            error: error instanceof Error ? error.message : 'Não foi possível carregar o histórico.',
          })
        }
      })
    return () => controller.abort()
  }, [props.bookId, props.readerType, props.readerId, key])

  const isLoading = result?.key !== key
  const loans = result?.key === key ? result.loans : []
  const error = result?.key === key ? result.error : null
  const currentDate = today()
  const pagination = usePagination(loans, key)

  return (
    <section className={styles.card} aria-label="Histórico de empréstimos e devoluções" aria-busy={isLoading}>
      <h2 className={styles.title}>Histórico de Empréstimos e Devoluções</h2>

      {isLoading ? (
        <p className={styles.message} role="status">Carregando histórico...</p>
      ) : error ? (
        <p className={styles.message} role="alert">{error}</p>
      ) : loans.length === 0 ? (
        <p className={styles.message}>
          Nenhum empréstimo registrado para este {isBook ? 'livro' : props.readerType === 'ALUNO' ? 'aluno' : 'professor'}.
        </p>
      ) : (
        <>
          <div className={styles.wrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{isBook ? 'Leitor' : 'Livro'}</th>
                  {isBook && <th scope="col">Tipo de leitor</th>}
                  <th scope="col">Data do empréstimo</th>
                  <th scope="col">Prazo de devolução</th>
                  <th scope="col">Data da devolução</th>
                  <th scope="col">Data do extravio</th>
                  <th scope="col">Status</th>
                  <th scope="col" className={styles.actions}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pagination.pageItems.map((loan) => {
                  const returned = loan.status === 'DEVOLVIDO' || Boolean(loan.returnDate)
                  const lost = loan.status === 'EXTRAVIADO' || Boolean(loan.lossDate)
                  const late = !returned && !lost && loan.dueDate < currentDate
                  return (
                    <tr key={loan.id}>
                      <td className={styles.book}>
                        {isBook ? loan.reader.id ? (
                          <Link to={`/${loan.reader.kind === 'Aluno' ? 'alunos' : 'professores'}/${loan.reader.id}`}>
                            {loan.reader.name}
                          </Link>
                        ) : loan.reader.name : loan.book.title}
                      </td>
                      {isBook && <td>{loan.reader.kind}</td>}
                      <td className={styles.muted}>{formatDate(loan.date)}</td>
                      <td className={styles.muted}>{formatDate(loan.dueDate)}</td>
                      <td className={styles.muted}>{loan.returnDate ? formatDate(loan.returnDate) : '-'}</td>
                      <td className={styles.muted}>{loan.lossDate ? formatDate(loan.lossDate) : '-'}</td>
                      <td>
                        <Badge tone={lost || late ? 'danger' : returned ? 'success' : 'neutral'}>
                          {returned ? 'Devolvido' : lost ? 'Extraviado' : late ? 'Atrasado' : 'Em andamento'}
                        </Badge>
                      </td>
                      <td className={styles.actions}>
                        <ButtonLink to={`/emprestimos/${loan.id}`} variant="secondary" size="sm"
                          aria-label={`Ver empréstimo de ${loan.book.title} para ${loan.reader.name}`}>
                          Ver ficha
                        </ButtonLink>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} label="Paginação do histórico de empréstimos e devoluções" />
        </>
      )}
    </section>
  )
}
