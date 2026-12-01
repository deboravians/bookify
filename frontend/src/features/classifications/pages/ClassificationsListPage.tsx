import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { Pagination } from '@/components/ui/Pagination/Pagination'
import { SearchInput } from '@/components/ui/SearchInput/SearchInput'
import { usePagination } from '@/hooks/usePagination'
import { ClassificationsTable } from '../components/ClassificationsTable/ClassificationsTable'
import { deleteClassification, listClassifications } from '../services/classificationService'
import type { Classification } from '../types'
import styles from './ClassificationsListPage.module.css'

export function ClassificationsListPage() {
  const [classifications, setClassifications] = useState<Classification[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadedTerm, setLoadedTerm] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)
  const [search, setSearch] = useState('')

  const [toDelete, setToDelete] = useState<Classification | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const term = search.trim()
  const pagination = usePagination(loadedTerm === term ? classifications : [], term)

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      setLoadError(null)
      listClassifications(term, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted) setClassifications(items)
        })
        .catch((error: Error) => {
          if (!controller.signal.aborted) setLoadError(error.message)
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
  }, [term, revision])

  function closeDeleteDialog() {
    setToDelete(null)
    setDeleteError(null)
  }

  async function handleDelete() {
    if (!toDelete) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteClassification(toDelete.id)
      setRevision((current) => current + 1)
      setToDelete(null)
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Não foi possível excluir.')
    } finally {
      setIsDeleting(false)
    }
  }

  function renderContent() {
    if (isLoading || loadedTerm !== term) return <p className={styles.message}>Carregando classificações...</p>
    if (loadError) return <p className={styles.message} role="alert">{loadError}</p>
    if (classifications.length === 0) {
      return (
        <p className={styles.message}>
          {term
            ? `Nenhuma classificação encontrada para "${search}".`
            : 'Nenhuma classificação cadastrada.'}
        </p>
      )
    }
    return (
      <>
        <ClassificationsTable classifications={pagination.pageItems} onDelete={setToDelete} />
        <Pagination pagination={pagination} label="Paginação de classificações" />
      </>
    )
  }

  function renderDetails(classification: Classification) {
    return (
      <dl className={styles.details}>
        <div>
          <dt>Código</dt>
          <dd>{classification.code}</dd>
        </div>
        <div>
          <dt>Título</dt>
          <dd>{classification.title}</dd>
        </div>
      </dl>
    )
  }

  return (
    <>
      <PageHeader
        title="Classificações Literárias"
        description="Código e denominação dos gêneros literários ativos na biblioteca"
        action={
          <ButtonLink to="/classificacoes/nova">
            <Plus size={16} aria-hidden />
            Nova Classificação
          </ButtonLink>
        }
      />

      <section className={styles.card}>
        <div className={styles.toolbar}>
          <SearchInput
            className={styles.search}
            placeholder="Filtrar por código ou título..."
            aria-label="Filtrar classificações por código ou título"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {renderContent()}
      </section>

      {toDelete && (
        <ConfirmDialog
          variant="danger"
          icon={Trash2}
          title="Excluir classificação?"
          description="A classificação abaixo será removida permanentemente."
          confirmLabel="Excluir Classificação"
          isLoading={isDeleting}
          error={deleteError}
          onConfirm={handleDelete}
          onCancel={closeDeleteDialog}
        >
          {renderDetails(toDelete)}
        </ConfirmDialog>
      )}
    </>
  )
}
