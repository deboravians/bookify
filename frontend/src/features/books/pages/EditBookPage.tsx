import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { listClassifications } from '@/features/classifications/services/classificationService'
import type { Classification } from '@/features/classifications/types'
import { BookForm } from '../components/BookForm/BookForm'
import { getBook, updateBook } from '../services/bookService'
import type { Book, BookInput } from '../types'
import styles from './EditBookPage.module.css'

type BookResult = {
  id: string
  book: Book | null
  classifications: Classification[]
  error: string | null
}

export function EditBookPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState<BookResult | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([getBook(id, controller.signal), listClassifications('', controller.signal)])
      .then(([book, classifications]) => {
        if (!controller.signal.aborted) setResult({ id, book, classifications, error: null })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            id,
            book: null,
            classifications: [],
            error: error instanceof Error ? error.message : 'Não foi possível carregar os dados do livro.',
          })
        }
      })
    return () => controller.abort()
  }, [id])

  async function handleSubmit(data: BookInput) {
    await updateBook(id, data)
    navigate(`/livros/${id}`)
  }

  if (result?.id !== id) {
    return <p className={styles.message} role="status">Carregando dados do livro...</p>
  }

  const { book, classifications, error } = result
  if (error || !book) {
    return (
      <div className={styles.message}>
        <p role="alert">{error ?? 'Não foi possível carregar os dados do livro.'}</p>
        <ButtonLink to="/livros" variant="secondary">Voltar à lista</ButtonLink>
      </div>
    )
  }

  if (classifications.length === 0) {
    return (
      <div className={styles.message}>
        <p>Cadastre uma classificação antes de atualizar os dados do livro.</p>
        <ButtonLink to="/classificacoes/nova">Cadastrar classificação</ButtonLink>
        <ButtonLink to={`/livros/${book.id}`} variant="secondary">Voltar à ficha</ButtonLink>
      </div>
    )
  }

  return (
    <>
      <PageHeader title="Editar Livro" description="Atualize os dados cadastrais do livro." />
      <BookForm
        key={book.id}
        defaultValues={{
          isbn: book.isbn,
          title: book.title,
          author: book.author,
          publicationYear: book.publicationYear,
          classification: book.classification,
        }}
        classifications={classifications}
        onSubmit={handleSubmit}
        cancelTo={`/livros/${book.id}`}
        submitLabel="Salvar Alterações"
      />
    </>
  )
}
