import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { ArrowLeft, CalendarDays, RotateCcw, TriangleAlert } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { TextField } from '@/components/ui/TextField/TextField'
import { LoanInfoCard } from './components/LoanInfoCard/LoanInfoCard'
import { LoanStatusCard } from './components/LoanStatusCard/LoanStatusCard'
import { extendLoan, formatDate, getLoan, registerLoss, registerReturn, type Loan } from './loanService'
import styles from './LoanDetailsPage.module.css'

type LoanResult = {
  id: string
  loan: Loan | null
  error: string | null
}

type ClosingAction = {
  loanId: string
  type: 'return' | 'loss'
}

export function LoanDetailsPage() {
  const { id = '' } = useParams()
  const [result, setResult] = useState<LoanResult | null>(null)
  const [extendingLoanId, setExtendingLoanId] = useState<string | null>(null)
  const [newDueDate, setNewDueDate] = useState('')
  const [dateError, setDateError] = useState<string | null>(null)
  const [extensionError, setExtensionError] = useState<string | null>(null)
  const [isSavingDueDate, setIsSavingDueDate] = useState(false)
  const [closingAction, setClosingAction] = useState<ClosingAction | null>(null)
  const [closureError, setClosureError] = useState<string | null>(null)
  const [isClosing, setIsClosing] = useState(false)
  const saving = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    getLoan(id, controller.signal)
      .then((loan) => {
        if (!controller.signal.aborted) setResult({ id, loan, error: null })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            id,
            loan: null,
            error: error instanceof Error ? error.message : 'Não foi possível carregar o empréstimo.',
          })
        }
      })
    return () => controller.abort()
  }, [id])

  function closeExtension() {
    if (saving.current) return
    setExtendingLoanId(null)
    setDateError(null)
    setExtensionError(null)
  }

  async function handleExtend() {
    if (saving.current || result?.id !== id || !result.loan ||
      extendingLoanId !== result.loan.id) return
    const loan = result.loan
    const date = new Date(newDueDate + 'T00:00:00.000Z')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDueDate) || !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== newDueDate || newDueDate <= loan.dueDate) {
      setDateError('Informe uma data válida posterior ao prazo atual.')
      return
    }

    saving.current = true
    setIsSavingDueDate(true)
    setDateError(null)
    setExtensionError(null)
    try {
      const updated = await extendLoan(loan.id, newDueDate)
      setResult((current) => current?.id === id ? { ...current, loan: updated } : current)
      setExtendingLoanId(null)
    } catch (error) {
      setExtensionError(error instanceof Error ? error.message : 'Não foi possível estender o prazo.')
    } finally {
      saving.current = false
      setIsSavingDueDate(false)
    }
  }

  function closeConfirmation() {
    if (saving.current) return
    setClosingAction(null)
    setClosureError(null)
  }

  async function handleCloseLoan() {
    if (saving.current || result?.id !== id || !result.loan ||
      closingAction?.loanId !== result.loan.id) return

    saving.current = true
    setIsClosing(true)
    setClosureError(null)
    try {
      const register = closingAction.type === 'return' ? registerReturn : registerLoss
      const updated = await register(result.loan.id)
      setResult((current) => current?.id === id ? { ...current, loan: updated } : current)
      setClosingAction(null)
    } catch (error) {
      setClosureError(error instanceof Error ? error.message : 'Não foi possível concluir o registro.')
    } finally {
      saving.current = false
      setIsClosing(false)
    }
  }

  if (result?.id !== id) {
    return <p className={styles.message} role="status">Carregando ficha do empréstimo...</p>
  }

  const { loan, error } = result
  if (error || !loan) {
    return (
      <div className={styles.message}>
        <p role="alert">{error ?? 'Não foi possível carregar o empréstimo.'}</p>
        <ButtonLink to="/emprestimos" variant="secondary" size="sm">
          <ArrowLeft size={14} aria-hidden />
          Voltar à lista
        </ButtonLink>
      </div>
    )
  }

  const canManage = loan.status === 'EM_ANDAMENTO' && !loan.returnDate && !loan.lossDate
  const minimumDate = new Date(loan.dueDate + 'T00:00:00.000Z')
  minimumDate.setUTCDate(minimumDate.getUTCDate() + 1)

  return (
    <>
      <PageHeader
        title="Ficha do Empréstimo"
        description="Informações completas do registro e prazos de devolução"
        action={
          <ButtonLink to={loan.status === 'DEVOLVIDO' || loan.status === 'EXTRAVIADO' ? '/devolucoes' : '/emprestimos'}
            variant="secondary" size="sm">
            <ArrowLeft size={14} aria-hidden />
            Voltar à lista
          </ButtonLink>
        }
      />
      <div className={styles.grid}>
        <LoanInfoCard loan={loan} />
        <LoanStatusCard
          loan={loan}
          disabled={isSavingDueDate || isClosing || extendingLoanId === loan.id || closingAction?.loanId === loan.id}
          onReturn={canManage ? () => {
            setClosureError(null)
            setClosingAction({ loanId: loan.id, type: 'return' })
          } : undefined}
          onLoss={canManage ? () => {
            setClosureError(null)
            setClosingAction({ loanId: loan.id, type: 'loss' })
          } : undefined}
          onExtend={canManage ? () => {
            setNewDueDate('')
            setDateError(null)
            setExtensionError(null)
            setExtendingLoanId(loan.id)
          } : undefined}
        />
      </div>

      {extendingLoanId === loan.id && canManage && (
        <ConfirmDialog
          icon={CalendarDays}
          title="Estender prazo de devolução"
          description={`Prazo atual de ${loan.book.title}: ${formatDate(loan.dueDate)}.`}
          confirmLabel="Estender prazo"
          isLoading={isSavingDueDate}
          error={extensionError}
          onConfirm={handleExtend}
          onCancel={closeExtension}
        >
          <TextField
            label="Novo prazo de devolução"
            type="date"
            required
            min={minimumDate.toISOString().slice(0, 10)}
            value={newDueDate}
            error={dateError ?? undefined}
            disabled={isSavingDueDate}
            onChange={(event) => {
              setNewDueDate(event.target.value)
              setDateError(null)
              setExtensionError(null)
            }}
          />
        </ConfirmDialog>
      )}

      {closingAction?.loanId === loan.id && canManage && (
        <ConfirmDialog
          icon={closingAction.type === 'return' ? RotateCcw : TriangleAlert}
          variant={closingAction.type === 'return' ? 'primary' : 'danger'}
          title={closingAction.type === 'return' ? 'Registrar devolução' : 'Registrar extravio'}
          description={closingAction.type === 'return'
            ? `Confirmar a devolução de ${loan.book.title}? O empréstimo será encerrado e o livro ficará disponível novamente. A data do registro será a de hoje.`
            : `Confirmar o extravio de ${loan.book.title}? O empréstimo será encerrado e o livro ficará indisponível como extraviado. A data do registro será a de hoje.`}
          confirmLabel={closingAction.type === 'return' ? 'Confirmar devolução' : 'Confirmar extravio'}
          isLoading={isClosing}
          error={closureError}
          onConfirm={handleCloseLoan}
          onCancel={closeConfirmation}
        />
      )}
    </>
  )
}
