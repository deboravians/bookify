import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { TextField } from '@/components/ui/TextField/TextField'
import { formatDate, initialDueDate, loadLoanOptions, registerLoan, today, type Loan } from './loanService'
import styles from './Loans.module.css'

export function CreateLoanPage() {
  const [options, setOptions] = useState<Awaited<ReturnType<typeof loadLoanOptions>>>()
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [readerId, setReaderId] = useState('')
  const [bookId, setBookId] = useState('')
  const [date, setDate] = useState(today)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registered, setRegistered] = useState<Loan | null>(null)
  const submitting = useRef(false)

  useEffect(() => {
    let active = true
    loadLoanOptions().then((items) => {
      if (active) setOptions(items)
    }).catch((failure: Error) => {
      if (active) setLoadError(failure.message)
    })
    return () => { active = false }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    setError('')
    const reader = options?.readers.find((item) => `${item.kind}:${item.id}` === readerId)
    const book = options?.books.find((item) => item._id === bookId)
    if (!reader || !book || !date || date > today()) {
      setError('Selecione um leitor, um livro e uma data de empréstimo válida.')
      return
    }
    submitting.current = true
    setIsSubmitting(true)
    try {
      const loan = await registerLoan({ reader, book, date })
      setRegistered(loan)
      setOptions((current) => current && {
        ...current, books: current.books.filter((item) => item._id !== book._id),
      })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível registrar o empréstimo.')
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  if (registered) {
    const rows = [
      ['Número do registro', registered.id],
      ['Leitor', `${registered.reader.name} (${registered.reader.kind})`],
      ['Livro', registered.book.title],
      ['Data do empréstimo', formatDate(registered.date)],
      ['Prazo de devolução', formatDate(registered.dueDate)],
    ]
    return (
      <>
        <PageHeader title="Empréstimo Registrado" description="O registro foi concluído com sucesso." />
        <section className={styles.card}>
          <h2>Dados do empréstimo</h2>
          <p className={styles.notice} role="status">Empréstimo registrado com sucesso.</p>
          <dl className={styles.details}>
            {rows.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <div className={styles.actions}>
            <ButtonLink to="/emprestimos" variant="secondary">Voltar aos empréstimos</ButtonLink>
            <ButtonLink to={`/emprestimos/${registered.id}`} variant="secondary">Ver ficha</ButtonLink>
            <Button onClick={() => {
              setRegistered(null)
              setReaderId('')
              setBookId('')
              setDate(today())
            }}>Registrar outro empréstimo</Button>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Registrar Empréstimo" description="Associe um leitor ativo a um livro disponível no acervo." />
      <form className={styles.card} onSubmit={submit}>
        <fieldset className={styles.fieldset} disabled={!options || isSubmitting}>
          <legend>Dados do empréstimo</legend>
          <div className={styles.grid}>
            <label className={styles.field}>
              Leitor
              <select required value={readerId} onChange={(event) => setReaderId(event.target.value)}>
                <option value="">{options?.readers.length === 0 ? 'Nenhum leitor ativo' : 'Selecione um leitor'}</option>
                {options?.readers.map((reader) =>
                  <option key={`${reader.kind}:${reader.id}`} value={`${reader.kind}:${reader.id}`}>
                    {reader.name} ({reader.kind} · {reader.identifier})
                  </option>,
                )}
              </select>
            </label>
            <label className={styles.field}>
              Livro
              <select required value={bookId} onChange={(event) => setBookId(event.target.value)}>
                <option value="">{options?.books.length === 0 ? 'Nenhum livro disponível' : 'Selecione um livro'}</option>
                {options?.books.map((book) => <option key={book._id} value={book._id}>{book.title} · {book.isbn}</option>)}
              </select>
            </label>
            <TextField label="Data do empréstimo" type="date" required max={today()}
              value={date} onChange={(event) => setDate(event.target.value)} />
            <TextField label="Prazo previsto (14 dias)" readOnly
              value={date ? formatDate(initialDueDate(date)) : ''} />
          </div>
        </fieldset>
        {!options && !loadError && <p className={styles.notice} role="status">Carregando leitores e livros...</p>}
        {(loadError || error) && <p className={styles.error} role="alert">{loadError || error}</p>}
        <div className={styles.actions}>
          <ButtonLink to="/emprestimos" variant="secondary">Cancelar</ButtonLink>
          <Button type="submit" isLoading={isSubmitting}
            disabled={!options?.readers.length || !options.books.length}>
            {isSubmitting ? 'Registrando...' : 'Registrar empréstimo'}
          </Button>
        </div>
      </form>
    </>
  )
}
