import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { TextField } from '@/components/ui/TextField/TextField'
import { formatDate, initialDueDate, loadLoanOptions, registerLoan, today } from './loanService'
import styles from './Loans.module.css'

export function CreateLoanPage() {
  const navigate = useNavigate()
  const [options, setOptions] = useState<Awaited<ReturnType<typeof loadLoanOptions>>>()
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [readerId, setReaderId] = useState('')
  const [bookId, setBookId] = useState('')
  const [date, setDate] = useState(today)

  useEffect(() => {
    let active = true
    loadLoanOptions().then((items) => {
      if (active) setOptions(items)
    }).catch((failure: Error) => {
      if (active) setLoadError(failure.message)
    })
    return () => { active = false }
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const reader = options?.readers.find((item) => item.id === readerId)
    const book = options?.books.find((item) => item._id === bookId)
    if (!reader || !book || !date || date > today()) {
      setError('Selecione um leitor, um livro e uma data de empréstimo válida.')
      return
    }
    try {
      const loan = registerLoan({ reader, book, date })
      navigate(`/emprestimos/${loan.id}`)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível registrar o empréstimo.')
    }
  }

  return (
    <>
      <PageHeader title="Registrar Empréstimo" description="Associe um leitor ativo a um livro disponível no acervo." />
      <p className={styles.notice}>Modo de teste. O registro será salvo nesta sessão do navegador.</p>
      <form className={styles.card} onSubmit={submit}>
        <fieldset className={styles.fieldset} disabled={!options}>
          <legend>Dados do empréstimo</legend>
          <div className={styles.grid}>
            <label className={styles.field}>
              Leitor
              <select required value={readerId} onChange={(event) => setReaderId(event.target.value)}>
                <option value="">{options?.readers.length === 0 ? 'Nenhum leitor ativo' : 'Selecione um leitor'}</option>
                {options?.readers.map((reader) =>
                  <option key={reader.id} value={reader.id}>{reader.name} ({reader.kind} · {reader.identifier})</option>,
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
            <TextField label="Prazo previsto (14 dias no modo de teste)" readOnly
              value={date ? formatDate(initialDueDate(date)) : ''} />
          </div>
        </fieldset>
        {!options && !loadError && <p className={styles.notice} role="status">Carregando leitores e livros...</p>}
        {(loadError || error) && <p className={styles.error} role="alert">{loadError || error}</p>}
        <div className={styles.actions}>
          <ButtonLink to="/emprestimos" variant="secondary">Cancelar</ButtonLink>
          <Button type="submit" disabled={!options?.readers.length || !options.books.length}>Registrar empréstimo</Button>
        </div>
      </form>
    </>
  )
}
