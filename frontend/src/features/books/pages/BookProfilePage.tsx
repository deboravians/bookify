import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { ArrowLeft, SquarePen } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { LoanHistoryTable } from '@/features/loans/components/LoanHistoryTable/LoanHistoryTable'
import { BookInfoCard } from '../components/BookInfoCard/BookInfoCard'
import { BookStatusCard } from '../components/BookStatusCard/BookStatusCard'
import { getBook, setBookActive } from '../services/bookService'
import type { Book } from '../types'
import styles from './BookProfilePage.module.css'

type ProfileResult = {
  id: string
  book: Book | null
  error: string | null
}

type StatusChange = {
  bookId: string
  active: boolean
}

export function BookProfilePage() {
  const { id = '' } = useParams()
  const [result, setResult] = useState<ProfileResult | null>(null)
  const [statusChange, setStatusChange] = useState<StatusChange | null>(null)
  const [isSavingStatus, setIsSavingStatus] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)
  const savingStatus = useRef(false)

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

  function closeConfirm() {
    if (savingStatus.current) return
    setStatusChange(null)
    setStatusError(null)
  }

  async function handleConfirmStatus() {
    if (savingStatus.current || result?.id !== id || !result.book ||
      statusChange?.bookId !== result.book.id) return

    savingStatus.current = true
    setIsSavingStatus(true)
    setStatusError(null)
    try {
      const updated = await setBookActive(result.book.id, statusChange.active)
      setResult((current) => current?.id === id ? { ...current, book: updated } : current)
      setStatusChange(null)
    } catch (error) {
      setStatusError(error instanceof Error ? error.message : 'Não foi possível alterar o status do livro.')
    } finally {
      savingStatus.current = false
      setIsSavingStatus(false)
    }
  }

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
        <BookStatusCard
          status={book.status}
          disabled={isSavingStatus || statusChange?.bookId === book.id}
          onToggle={() => {
            if (savingStatus.current || (book.status !== 'DISPONIVEL' && book.status !== 'INATIVO')) return
            setStatusError(null)
            setStatusChange({ bookId: book.id, active: book.status === 'INATIVO' })
          }}
        />
      </div>
      <LoanHistoryTable bookId={book.id} />

      {statusChange?.bookId === book.id && (
        <ConfirmDialog
          variant={statusChange.active ? 'primary' : 'danger'}
          title={statusChange.active ? 'Reativar o livro?' : 'Inativar o livro?'}
          description={statusChange.active
            ? `${book.title} voltará a ficar disponível para novos empréstimos. Os dados e o histórico serão mantidos.`
            : `${book.title} deixará de ficar disponível para novos empréstimos. Os dados e o histórico serão mantidos.`}
          confirmLabel={statusChange.active ? 'Reativar Livro' : 'Inativar Livro'}
          isLoading={isSavingStatus}
          error={statusError}
          onConfirm={handleConfirmStatus}
          onCancel={closeConfirm}
        />
      )}
    </>
  )
}
