import { useEffect, useState } from 'react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { SearchInput } from '@/components/ui/SearchInput/SearchInput'
import { Badge } from '@/components/ui/Badge/Badge'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { Pagination } from '@/components/ui/Pagination/Pagination'
import { usePagination } from '@/hooks/usePagination'
import { formatDate, listRegisteredReturns, type ClosedLoan } from './loanService'
import styles from './Loans.module.css'

type ReturnsResult = {
  term: string
  items: ClosedLoan[]
  error: string | null
}

export function ReturnsHistoryPage() {
  const [search, setSearch] = useState('')
  const [result, setResult] = useState<ReturnsResult | null>(null)
  const term = search.trim()

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      listRegisteredReturns(term, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted) setResult({ term, items, error: null })
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setResult({
              term,
              items: [],
              error: error instanceof Error ? error.message : 'Não foi possível carregar o histórico de devoluções.',
            })
          }
        })
    }, term ? 250 : 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [term])

  const isLoading = result?.term !== term
  const returns = result?.term === term ? result.items : []
  const error = result?.term === term ? result.error : null
  const pagination = usePagination(returns, term)

  return (
    <>
      <PageHeader
        title="Histórico de Devoluções"
        description="Consulte as devoluções e os extravios registrados."
      />
      <section className={styles.listCard} aria-label="Devoluções e extravios registrados" aria-busy={isLoading}>
        <div className={styles.toolbar}>
          <SearchInput
            className={styles.historySearch}
            aria-label="Buscar por nome do leitor, título, ISBN ou data de devolução ou extravio"
            placeholder="Nome, título, ISBN ou data (DD/MM/AAAA)..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {isLoading ? (
          <p className={styles.message} role="status">Carregando devoluções...</p>
        ) : error ? (
          <p className={styles.message} role="alert">{error}</p>
        ) : returns.length > 0 ? (
          <>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Livro</th>
                    <th scope="col">ISBN</th>
                    <th scope="col">Leitor</th>
                    <th scope="col">Data do empréstimo</th>
                    <th scope="col">Data de devolução/extravio</th>
                    <th scope="col">Status</th>
                    <th scope="col" className={styles.tableActions}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.pageItems.map((loan) => (
                    <tr key={loan.id}>
                      <td>{loan.book.title}</td>
                      <td>{loan.book.isbn || '-'}</td>
                      <td>{loan.reader.name}</td>
                      <td>{formatDate(loan.date)}</td>
                      <td>{loan.closedDate ? formatDate(loan.closedDate) : '-'}</td>
                      <td>
                        <Badge tone={loan.status === 'EXTRAVIADO' ? 'danger' : 'success'}>
                          {loan.status === 'EXTRAVIADO' ? 'Extraviado' : 'Devolvido'}
                        </Badge>
                      </td>
                      <td className={styles.tableActions}>
                        <ButtonLink to={`/emprestimos/${loan.id}`} variant="secondary" size="sm"
                          aria-label={`Ver ${loan.status === 'EXTRAVIADO' ? 'extravio' : 'devolução'} de ${loan.book.title}`}>
                          Ver ficha
                        </ButtonLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} label="Paginação de devoluções e extravios" />
          </>
        ) : (
          <p className={styles.message}>
            {term ? 'Nenhum registro encontrado para a busca.' : 'Nenhum registro de devolução ou extravio.'}
          </p>
        )}
      </section>
    </>
  )
}
