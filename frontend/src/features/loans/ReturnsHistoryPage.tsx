import { useState } from 'react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { SearchInput } from '@/components/ui/SearchInput/SearchInput'
import { Badge } from '@/components/ui/Badge/Badge'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { formatDate, listLoans } from './loanService'
import styles from './Loans.module.css'

function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')
}

export function ReturnsHistoryPage() {
  const [search, setSearch] = useState('')
  const term = normalizeSearch(search.trim())
  const isbnTerm = term.replace(/[\s-]/g, '')
  const returns = listLoans()
    .flatMap((loan) => loan.returnDate ? [{ ...loan, returnDate: loan.returnDate }] : [])
    .filter(({ book, reader, returnDate }) =>
      [reader.name, book.title, returnDate, formatDate(returnDate)]
        .some((value) => normalizeSearch(value).includes(term)) ||
      (/^[\dx]+$/.test(isbnTerm) && book.isbn.replace(/[\s-]/g, '').toLowerCase().includes(isbnTerm)),
    )
    .sort((first, second) => second.returnDate.localeCompare(first.returnDate))

  return (
    <>
      <PageHeader
        title="Histórico de Devoluções"
        description="Consulte os livros devolvidos e as datas de entrega."
      />
      <p className={styles.notice}>Modo de teste. O histórico mostra as devoluções desta sessão do navegador.</p>
      <section className={styles.listCard} aria-label="Devoluções registradas">
        <div className={styles.toolbar}>
          <SearchInput
            aria-label="Buscar por leitor, edição ou data da devolução"
            placeholder="Buscar por leitor, edição ou data..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {returns.length > 0 ? (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Livro</th>
                  <th scope="col">Leitor</th>
                  <th scope="col">Data do empréstimo</th>
                  <th scope="col">Data da devolução</th>
                  <th scope="col">Status</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {returns.map((loan) => (
                  <tr key={loan.id}>
                    <td>{loan.book.title}</td>
                    <td>{loan.reader.name}</td>
                    <td>{formatDate(loan.date)}</td>
                    <td>{formatDate(loan.returnDate)}</td>
                    <td><Badge tone="success">Devolvido</Badge></td>
                    <td>
                      <ButtonLink to={`/devolucoes/${loan.id}`} variant="secondary" size="sm"
                        aria-label={`Ver devolução de ${loan.book.title}`}>
                        Detalhes
                      </ButtonLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.message}>
            {term ? 'Nenhuma devolução encontrada para a busca.' : 'Nenhuma devolução registrada nesta sessão.'}
          </p>
        )}
      </section>
    </>
  )
}
