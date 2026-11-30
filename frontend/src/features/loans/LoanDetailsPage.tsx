import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { CalendarDays } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { TextField } from '@/components/ui/TextField/TextField'
import { LoanInfoCard } from './components/LoanInfoCard/LoanInfoCard'
import { LoanStatusCard } from './components/LoanStatusCard/LoanStatusCard'
import { extendLoan, formatDate, getLoan, type Loan } from './loanService'
import styles from './LoanDetailsPage.module.css'

type LoanResult = {
  id: string
  loan: Loan | null
  error: string | null
}

export function LoanDetailsPage() {
  const { id = '' } = useParams()
  const [result, setResult] = useState<LoanResult | null>(null)
  const [extendingLoanId, setExtendingLoanId] = useState<string | null>(null)
  const [newDueDate, setNewDueDate] = useState('')
  const [dateError, setDateError] = useState<string | null>(null)
  const [extensionError, setExtensionError] = useState<string | null>(null)
  const [isSavingDueDate, setIsSavingDueDate] = useState(false)
  const extending = useRef(false)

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
    if (extending.current) return
    setExtendingLoanId(null)
    setDateError(null)
    setExtensionError(null)
  }

  async function handleExtend() {
    if (extending.current || result?.id !== id || !result.loan ||
      extendingLoanId !== result.loan.id) return
    const loan = result.loan
    const date = new Date(newDueDate + 'T00:00:00.000Z')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDueDate) || !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== newDueDate || newDueDate <= loan.dueDate) {
      setDateError('Informe uma data válida posterior ao prazo atual.')
      return
    }

    extending.current = true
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
      extending.current = false
      setIsSavingDueDate(false)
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
        <ButtonLink to="/emprestimos" variant="secondary" size="sm">Voltar à lista</ButtonLink>
      </div>
    )
  }

  const canExtend = loan.status === 'EM_ANDAMENTO' && !loan.returnDate && !loan.lossDate
  const minimumDate = new Date(loan.dueDate + 'T00:00:00.000Z')
  minimumDate.setUTCDate(minimumDate.getUTCDate() + 1)

  return (
    <>
      <PageHeader
        title="Ficha do Empréstimo"
        description="Informações completas do registro e prazos de devolução"
        action={<ButtonLink to="/emprestimos" variant="secondary" size="sm">Voltar à lista</ButtonLink>}
      />
      <div className={styles.grid}>
        <LoanInfoCard loan={loan} />
        <LoanStatusCard
          loan={loan}
          disabled={isSavingDueDate}
          onExtend={canExtend ? () => {
            setNewDueDate('')
            setDateError(null)
            setExtensionError(null)
            setExtendingLoanId(loan.id)
          } : undefined}
        />
      </div>

      {extendingLoanId === loan.id && canExtend && (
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
    </>
  )
}
