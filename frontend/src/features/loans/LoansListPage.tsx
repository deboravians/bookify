import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge/Badge'
import { ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { SearchInput } from '@/components/ui/SearchInput/SearchInput'
import { formatDate, listLoans, today } from './loanService'
import styles from './Loans.module.css'

export function LoansListPage() {
  const [loans] = useState(listLoans)
  const [search, setSearch] = useState('')
  const [onlyLate, setOnlyLate] = useState(false)
  const term = search.trim().toLocaleLowerCase('pt-BR')
  const currentDate = today()
  const shown = loans.filter((loan) =>
    !loan.returnDate && !loan.lossDate &&
    (!onlyLate || loan.dueDate < currentDate) &&
    [loan.book.title, loan.reader.name].some((value) => value.toLocaleLowerCase('pt-BR').includes(term)),
  )

  return (
    <>
      <PageHeader title="Empréstimos" description="Acompanhe os registros e os prazos de devolução."
        action={<ButtonLink to="/emprestimos/novo"><Plus size={16} aria-hidden /> Novo Empréstimo</ButtonLink>}
      />
      <p className={styles.notice}>Modo de teste. Os empréstimos ficam nesta sessão do navegador.</p>
      <section className={styles.listCard}>
        <div className={styles.toolbar}>
          <SearchInput aria-label="Buscar por título ou leitor" placeholder="Buscar por título ou leitor..."
            value={search} onChange={(event) => setSearch(event.target.value)} />
          <label className={styles.checkbox}>
            <input type="checkbox" checked={onlyLate} onChange={(event) => setOnlyLate(event.target.checked)} />
            Apenas atrasados
          </label>
        </div>
        {shown.length ? (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead><tr>
                <th scope="col">Livro</th><th scope="col">Leitor</th><th scope="col">Tipo</th>
                <th scope="col">Data do empréstimo</th><th scope="col">Prazo</th>
                <th scope="col">Status</th><th scope="col">Ações</th>
              </tr></thead>
              <tbody>
                {shown.map((loan) => {
                  const late = loan.dueDate < currentDate
                  return <tr key={loan.id}>
                    <td>{loan.book.title}</td><td>{loan.reader.name}</td><td>{loan.reader.kind}</td>
                    <td>{formatDate(loan.date)}</td><td>{formatDate(loan.dueDate)}</td>
                    <td><Badge tone={late ? 'danger' : 'success'}>{late ? 'Atrasado' : 'Em andamento'}</Badge></td>
                    <td><ButtonLink to={`/emprestimos/${loan.id}`} variant="secondary" size="sm"
                      aria-label={`Ver empréstimo de ${loan.book.title}`}>Ver ficha</ButtonLink></td>
                  </tr>
                })}
              </tbody>
            </table>
          </div>
        ) : <p className={styles.message}>{term || onlyLate ? 'Nenhum empréstimo encontrado.' : 'Nenhum empréstimo ativo nesta sessão.'}</p>}
      </section>
    </>
  )
}
