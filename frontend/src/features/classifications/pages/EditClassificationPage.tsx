import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { ClassificationForm } from '../components/ClassificationForm/ClassificationForm'
import { getClassification, updateClassification } from '../services/classificationService'
import type { Classification, ClassificationInput } from '../types'
import styles from './EditClassificationPage.module.css'

export function EditClassificationPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState<
    { id: string; classification: Classification } | { id: string; error: string } | null
  >(null)

  useEffect(() => {
    const controller = new AbortController()
    getClassification(id, controller.signal)
      .then((item) => {
        if (!controller.signal.aborted) setResult({ id, classification: item })
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) setResult({ id, error: error.message })
      })
    return () => controller.abort()
  }, [id])

  async function handleSubmit(data: ClassificationInput) {
    await updateClassification(id, data)
    navigate('/classificacoes')
  }

  if (result?.id !== id) return <p className={styles.message}>Carregando classificação...</p>

  if ('error' in result) {
    return (
      <div className={styles.message}>
        <p>{result.error}</p>
        <Link to="/classificacoes">Voltar para a lista de classificações</Link>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Editar Classificação"
        description="Altere o código ou o título da classificação"
      />
      <ClassificationForm
        key={id}
        defaultValues={{ code: result.classification.code, title: result.classification.title }}
        onSubmit={handleSubmit}
        submitLabel="Salvar Alterações"
      />
    </>
  )
}
