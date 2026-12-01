import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, SquarePen } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { LoanHistoryTable } from '@/features/loans/components/LoanHistoryTable/LoanHistoryTable'
import { StudentInfoCard } from '../components/StudentInfoCard/StudentInfoCard'
import { StudentStatusCard } from '../components/StudentStatusCard/StudentStatusCard'
import { getStudent, setStudentActive } from '../services/studentService'
import type { Student } from '../types'
import styles from './StudentProfilePage.module.css'

type ProfileResult = {
  id: string
  student: Student | null
  error: string | null
}

export function StudentProfilePage() {
  const { id = '' } = useParams()
  const [result, setResult] = useState<ProfileResult | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [isSavingStatus, setIsSavingStatus] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getStudent(id, controller.signal)
      .then((student) => {
        if (!controller.signal.aborted) setResult({ id, student, error: null })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            id,
            student: null,
            error: error instanceof Error ? error.message : 'Não foi possível carregar o perfil.',
          })
        }
      })
    return () => controller.abort()
  }, [id])

  function closeConfirm() {
    setConfirmOpen(false)
    setStatusError(null)
  }

  async function handleConfirmStatus() {
    if (result?.id !== id || !result.student || isSavingStatus) return
    const student = result.student
    setIsSavingStatus(true)
    setStatusError(null)
    try {
      const updated = await setStudentActive(student.id, !student.active)
      setResult((current) => current?.id === id ? { ...current, student: updated } : current)
      setConfirmOpen(false)
    } catch {
      setStatusError('Não foi possível alterar o status. Tente novamente.')
    } finally {
      setIsSavingStatus(false)
    }
  }

  if (result?.id !== id) return <p className={styles.message}>Carregando perfil...</p>

  const { student, error } = result
  if (error || !student) {
    return (
      <div className={styles.message}>
        <p>{error ?? 'Não foi possível carregar o perfil.'}</p>
        <Link to="/alunos">Voltar para a lista de alunos</Link>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Perfil do Leitor"
        description="Informações completas e histórico do aluno"
        action={
          <div className={styles.actions}>
            <ButtonLink to="/alunos" variant="secondary" size="sm">
              <ArrowLeft size={14} aria-hidden />
              Voltar à lista
            </ButtonLink>
            <ButtonLink to={`/alunos/${student.id}/editar`} variant="secondary" size="sm">
              <SquarePen size={14} aria-hidden />
              Editar Dados
            </ButtonLink>
          </div>
        }
      />

      <div className={styles.grid}>
        <StudentInfoCard student={student} />
        <StudentStatusCard active={student.active} onToggle={() => setConfirmOpen(true)} />
      </div>

      <LoanHistoryTable readerType="ALUNO" readerId={student.id} />

      {confirmOpen &&
        (student.active ? (
          <ConfirmDialog
            variant="danger"
            title="Inativar cadastro do aluno?"
            description={`${student.name} (matrícula ${student.registration}) não poderá fazer novos empréstimos enquanto o cadastro estiver inativo. O histórico é mantido e o cadastro pode ser reativado a qualquer momento.`}
            confirmLabel="Inativar Aluno"
            isLoading={isSavingStatus}
            error={statusError}
            onConfirm={handleConfirmStatus}
            onCancel={closeConfirm}
          />
        ) : (
          <ConfirmDialog
            title="Reativar cadastro do aluno?"
            description={`${student.name} (matrícula ${student.registration}) voltará a aparecer como ativo e poderá fazer novos empréstimos.`}
            confirmLabel="Reativar Aluno"
            isLoading={isSavingStatus}
            error={statusError}
            onConfirm={handleConfirmStatus}
            onCancel={closeConfirm}
          />
        ))}
    </>
  )
}
