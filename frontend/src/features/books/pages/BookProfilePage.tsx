import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { ArrowLeft, SquarePen } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { LoanHistoryTable } from '@/features/loans/components/LoanHistoryTable/LoanHistoryTable'
import { BookInfoCard } from '../components/BookInfoCard/BookInfoCard'
import { BookStatusCard } from '../components/BookStatusCard/BookStatusCard'
import { getBook } from '../services/bookService'
import type { Book } from '../types'
import styles from './BookProfilePage.module.css'

type ProfileResult = {
  id: string
  book: Book | null
  error: string | null
}

export function BookProfilePage() {
  const { id = '' } = useParams()
  const [result, setResult] = useState<ProfileResult | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getBook(id, controller.signal)
      .then((book) => {
        if (!controller.signal.aborted) setResult({ id, book, error: null })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            id,
            book: null,
            error: error instanceof Error ? error.message : 'Não foi possível carregar a ficha do livro.',
          })
        }
      })
    return () => controller.abort()
  }, [id])

  const back = (
    <ButtonLink to="/livros" variant="secondary" size="sm">
      <ArrowLeft size={14} aria-hidden />
      Voltar à lista
    </ButtonLink>
  )

  if (result?.id !== id) {
    return <p className={styles.message} role="status">Carregando ficha do livro...</p>
  }

  const { book, error } = result
  if (error || !book) {
    return (
      <div className={styles.message}>
        <p role="alert">{error ?? 'Não foi possível carregar a ficha do livro.'}</p>
        {back}
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Ficha do Livro"
        description="Informações cadastrais e histórico de empréstimos e devoluções"
        action={
          <div className={styles.actions}>
            {back}
            <ButtonLink to={`/livros/${book.id}/editar`} variant="secondary" size="sm">
              <SquarePen size={14} aria-hidden />
              Editar Dados
            </ButtonLink>
          </div>
        }
      />
      <div className={styles.grid}>
        <BookInfoCard book={book} />
        <BookStatusCard status={book.status} />
      </div>
      <LoanHistoryTable bookId={book.id} />
    </>
  )
}
