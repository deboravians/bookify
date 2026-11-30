import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { LoanInfoCard } from './components/LoanInfoCard/LoanInfoCard'
import { LoanStatusCard } from './components/LoanStatusCard/LoanStatusCard'
import { getLoan, type Loan } from './loanService'
import styles from './LoanDetailsPage.module.css'

type LoanResult = {
  id: string
  loan: Loan | null
  error: string | null
}

export function LoanDetailsPage() {
  const { id = '' } = useParams()
  const [result, setResult] = useState<LoanResult | null>(null)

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

  return (
    <>
      <PageHeader
        title="Ficha do Empréstimo"
        description="Informações completas do registro e prazos de devolução"
        action={<ButtonLink to="/emprestimos" variant="secondary" size="sm">Voltar à lista</ButtonLink>}
      />
      <div className={styles.grid}>
        <LoanInfoCard loan={loan} />
        <LoanStatusCard loan={loan} />
      </div>
    </>
  )
}
