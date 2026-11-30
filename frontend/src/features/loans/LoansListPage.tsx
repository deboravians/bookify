import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge/Badge'
import { ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { Pagination } from '@/components/ui/Pagination/Pagination'
import { SearchInput } from '@/components/ui/SearchInput/SearchInput'
import { usePagination } from '@/hooks/usePagination'
import { formatDate, listRegisteredLoans, today, type Loan } from './loanService'
import styles from './Loans.module.css'

function isClosed(loan: Loan) {
  return loan.status === 'DEVOLVIDO' || loan.status === 'EXTRAVIADO' ||
    Boolean(loan.returnDate || loan.lossDate)
}

export function LoansListPage() {
  const [loans, setLoans] = useState<Loan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadedTerm, setLoadedTerm] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [onlyLate, setOnlyLate] = useState(false)
  const term = search.trim()

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      setError('')
      listRegisteredLoans(term, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted) setLoans(items)
        })
        .catch((failure: unknown) => {
          if (!controller.signal.aborted) {
            setError(failure instanceof Error ? failure.message : 'Não foi possível carregar os empréstimos.')
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoadedTerm(term)
            setIsLoading(false)
          }
        })
    }, term ? 250 : 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [term])

  const currentDate = today()
  const shown = loans.filter((loan) =>
    !onlyLate || (!isClosed(loan) && loan.dueDate < currentDate),
  )
  const pagination = usePagination(loadedTerm === term ? shown : [], JSON.stringify([term, onlyLate]))

  return (
    <>
      <PageHeader title="Empréstimos" description="Acompanhe os registros e os prazos de devolução."
        action={<ButtonLink to="/emprestimos/novo"><Plus size={16} aria-hidden /> Novo Empréstimo</ButtonLink>}
      />
      <section className={styles.listCard}>
        <div className={styles.toolbar}>
          <SearchInput className={styles.search} aria-label="Buscar por título do livro ou nome do aluno ou professor"
            placeholder="Buscar por título ou nome do leitor..."
            value={search} onChange={(event) => setSearch(event.target.value)} />
          <label className={styles.checkbox}>
            <input type="checkbox" checked={onlyLate} onChange={(event) => setOnlyLate(event.target.checked)} />
            Apenas atrasados
          </label>
        </div>
        {isLoading || loadedTerm !== term ? (
          <p className={styles.message} role="status">Carregando empréstimos...</p>
        ) : error ? (
          <p className={styles.message} role="alert">{error}</p>
        ) : shown.length ? (
          <>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead><tr>
                  <th scope="col">Livro</th><th scope="col">Leitor</th><th scope="col">Tipo</th>
                  <th scope="col">Data do empréstimo</th><th scope="col">Prazo</th>
                  <th scope="col">Status</th><th scope="col" className={styles.tableActions}>Ações</th>
                </tr></thead>
                <tbody>
                  {pagination.pageItems.map((loan) => {
                    const returned = loan.status === 'DEVOLVIDO' || Boolean(loan.returnDate)
                    const lost = loan.status === 'EXTRAVIADO' || Boolean(loan.lossDate)
                    const late = !isClosed(loan) && loan.dueDate < currentDate
                    return <tr key={loan.id}>
                      <td>{loan.book.title}</td><td>{loan.reader.name}</td><td>{loan.reader.kind}</td>
                      <td>{formatDate(loan.date)}</td><td>{formatDate(loan.dueDate)}</td>
                      <td>
                        <Badge tone={lost || late ? 'danger' : returned ? 'neutral' : 'success'}>
                          {returned ? 'Devolvido' : lost ? 'Extraviado' : late ? 'Atrasado' : 'Em andamento'}
                        </Badge>
                      </td>
                      <td className={styles.tableActions}>
                        <ButtonLink to={`/emprestimos/${loan.id}`} variant="secondary" size="sm"
                          aria-label={`Ver empréstimo de ${loan.book.title}`}>
                          Ver ficha
                        </ButtonLink>
                      </td>
                    </tr>
                  })}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} label="Paginação de empréstimos" />
          </>
        ) : <p className={styles.message}>{term || onlyLate ? 'Nenhum empréstimo encontrado.' : 'Nenhum empréstimo cadastrado.'}</p>}
      </section>
    </>
  )
}
