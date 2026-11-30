import { useEffect, useState } from 'react'
import { getClassification } from '@/features/classifications/services/classificationService'
import type { Classification } from '@/features/classifications/types'
import type { Book } from '../../types'
import styles from './BookInfoCard.module.css'

type ClassificationResult = {
  id: string
  classification: Classification | null
  error: string | null
}

export function BookInfoCard({ book }: { book: Book }) {
  const [result, setResult] = useState<ClassificationResult | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getClassification(book.classification, controller.signal)
      .then((classification) => {
        if (!controller.signal.aborted) setResult({ id: book.classification, classification, error: null })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            id: book.classification,
            classification: null,
            error: error instanceof Error ? error.message : 'Não foi possível carregar a classificação.',
          })
        }
      })
    return () => controller.abort()
  }, [book.classification])

  const rows = [
    ['ISBN', book.isbn],
    ['Título', book.title],
    ['Autor', book.author],
    ['Ano de publicação', book.publicationYear],
  ]

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Informações de Registro</h2>
      <dl className={styles.list}>
        {rows.map(([label, value]) => (
          <div key={label} className={styles.row}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className={styles.row}>
          <dt>Classificação</dt>
          <dd>
            {result?.id !== book.classification ? (
              <span role="status">Carregando classificação...</span>
            ) : result.error || !result.classification ? (
              <span role="alert">{result.error ?? 'Classificação não encontrada.'}</span>
            ) : `${result.classification.code} — ${result.classification.title}`}
          </dd>
        </div>
      </dl>
    </section>
  )
}
