import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { Pagination } from '@/components/ui/Pagination/Pagination'
import { SearchInput } from '@/components/ui/SearchInput/SearchInput'
import { usePagination } from '@/hooks/usePagination'
import { BooksTable } from '../components/BooksTable/BooksTable'
import { listBooks } from '../services/bookService'
import type { Book } from '../types'
import styles from './BooksListPage.module.css'

type BooksResult = {
  term: string
  books: Book[]
  error: string | null
}

export function BooksListPage() {
  const [search, setSearch] = useState('')
  const [result, setResult] = useState<BooksResult | null>(null)
  const term = search.trim()
  const pagination = usePagination(result?.term === term ? result.books : [], term)

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      listBooks(term, controller.signal)
        .then((books) => {
          if (!controller.signal.aborted) setResult({ term, books, error: null })
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setResult({
              term,
              books: [],
              error: error instanceof Error ? error.message : 'Não foi possível carregar os livros.',
            })
          }
        })
    }, term ? 250 : 0)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [term])

  function renderContent() {
    if (result?.term !== term) {
      return <p className={styles.message} role="status">Carregando livros...</p>
    }
    if (result.error) {
      return <p className={styles.message} role="alert">{result.error}</p>
    }
    if (result.books.length === 0) {
      return (
        <p className={styles.message}>
          {term ? `Nenhum livro encontrado para "${search}".` : 'Nenhum livro cadastrado.'}
        </p>
      )
    }
    return (
      <>
        <BooksTable books={pagination.pageItems} />
        <Pagination pagination={pagination} label="Paginação de livros" />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Livros Cadastrados"
        description="Consulte o acervo da biblioteca e pesquise por título ou ISBN."
        action={
          <ButtonLink to="/livros/novo">
            <Plus size={16} aria-hidden />
            Cadastrar Livro
          </ButtonLink>
        }
      />

      <section className={styles.card} aria-label="Livros cadastrados" aria-busy={result?.term !== term}>
        <div className={styles.toolbar}>
          <SearchInput
            className={styles.search}
            placeholder="Pesquisar por título ou ISBN..."
            aria-label="Pesquisar livros por título ou ISBN"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {renderContent()}
      </section>
    </>
  )
}
