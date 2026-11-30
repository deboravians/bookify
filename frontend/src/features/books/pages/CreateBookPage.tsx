import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { listClassifications } from '@/features/classifications/services/classificationService'
import type { Classification } from '@/features/classifications/types'
import { BookForm } from '../components/BookForm/BookForm'
import { createBook } from '../services/bookService'
import type { BookInput } from '../types'
import styles from './CreateBookPage.module.css'

type ClassificationsResult = {
  items: Classification[]
  error: string | null
}

export function CreateBookPage() {
  const navigate = useNavigate()
  const [result, setResult] = useState<ClassificationsResult | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    listClassifications('', controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setResult({ items, error: null })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            items: [],
            error: error instanceof Error ? error.message : 'Não foi possível carregar as classificações.',
          })
        }
      })
    return () => controller.abort()
  }, [])

  async function handleSubmit(data: BookInput) {
    await createBook(data)
    navigate('/livros')
  }

  function renderContent() {
    if (!result) {
      return <p className={styles.message} role="status">Carregando classificações...</p>
    }
    if (result.error) {
      return (
        <div className={styles.message}>
          <p role="alert">{result.error}</p>
          <ButtonLink to="/livros" variant="secondary">Voltar à lista</ButtonLink>
        </div>
      )
    }
    if (result.items.length === 0) {
      return (
        <div className={styles.message}>
          <p>Cadastre uma classificação antes de cadastrar um livro.</p>
          <ButtonLink to="/classificacoes/nova">Cadastrar classificação</ButtonLink>
          <ButtonLink to="/livros" variant="secondary">Voltar à lista</ButtonLink>
        </div>
      )
    }
    return <BookForm classifications={result.items} onSubmit={handleSubmit} cancelTo="/livros" />
  }

  return (
    <>
      <PageHeader
        title="Cadastrar Novo Livro"
        description="Preencha os dados do livro e selecione sua classificação."
      />
      {renderContent()}
    </>
  )
}
