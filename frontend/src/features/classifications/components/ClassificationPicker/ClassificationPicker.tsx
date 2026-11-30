import { useEffect, useId, useRef, useState, type Ref } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, X } from 'lucide-react'
import { Button } from '@/components/ui/Button/Button'
import { SearchInput } from '@/components/ui/SearchInput/SearchInput'
import { listClassifications } from '../../services/classificationService'
import type { Classification } from '../../types'
import styles from './ClassificationPicker.module.css'

type ClassificationPickerProps = {
  classifications: Classification[]
  value: string
  onChange: (id: string) => void
  onBlur: () => void
  error?: string
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
}

type SearchResult = {
  term: string
  items: Classification[]
  error: string | null
}

export function ClassificationPicker({
  classifications, value, onChange, onBlur, error, disabled, ref,
}: ClassificationPickerProps) {
  const id = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [result, setResult] = useState<SearchResult | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState<Classification | null>(null)
  const term = search.trim()
  const selection = selected?.id === value ? selected : classifications.find((item) => item.id === value)

  useEffect(() => {
    if (!isOpen) return
    const dialog = dialogRef.current
    dialog?.showModal()
    dialog?.querySelector<HTMLInputElement>('input[type="search"]')?.focus()
    return () => dialog?.close()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      listClassifications(term, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted) setResult({ term, items, error: null })
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setResult({
              term,
              items: [],
              error: error instanceof Error ? error.message : 'Não foi possível carregar as classificações.',
            })
          }
        })
    }, term ? 250 : 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [isOpen, term, attempt])

  function closeModal() {
    dialogRef.current?.close()
    setIsOpen(false)
    onBlur()
    document.getElementById(id)?.focus()
  }

  const isLoading = result?.term !== term
  const items = result?.term === term ? result.items : []
  const searchError = result?.term === term ? result.error : null

  return (
    <div className={styles.field}>
      <label id={`${id}-label`} htmlFor={id} className={styles.label}>
        Classificação <span className={styles.required} aria-hidden>*</span>
      </label>
      <button
        ref={ref}
        id={id}
        type="button"
        className={styles.trigger}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-dialog` : undefined}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onBlur={onBlur}
        onClick={() => {
          setSearch('')
          setResult(null)
          setIsOpen(true)
        }}
      >
        <span id={`${id}-value`} className={selection ? undefined : styles.placeholder}>
          {selection ? `${selection.code} — ${selection.title}` : 'Selecione uma classificação'}
        </span>
        <ChevronDown size={16} aria-hidden />
      </button>
      {error && <p id={`${id}-error`} className={styles.error} role="alert">{error}</p>}

      {isOpen && createPortal(
        <dialog
          ref={dialogRef}
          id={`${id}-dialog`}
          className={styles.dialog}
          aria-labelledby={`${id}-title`}
          aria-modal="true"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              closeModal()
            }
          }}
          onCancel={(event) => {
            event.preventDefault()
            closeModal()
          }}
        >
          <div className={styles.content}>
            <div className={styles.header}>
              <h2 id={`${id}-title`} className={styles.title}>Selecionar classificação</h2>
              <Button variant="subtle" size="sm" aria-label="Fechar seleção de classificação" onClick={closeModal}>
                <X size={18} aria-hidden />
              </Button>
            </div>
            <SearchInput
              className={styles.search}
              placeholder="Pesquisar por código ou título..."
              aria-label="Pesquisar classificações por código ou título"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.preventDefault()
              }}
            />

            <div className={styles.results} aria-busy={isLoading}>
              {isLoading ? (
                <p className={styles.message} role="status">Carregando classificações...</p>
              ) : searchError ? (
                <div className={styles.message}>
                  <p role="alert">{searchError}</p>
                  <Button variant="secondary" size="sm" onClick={() => {
                    setResult(null)
                    setAttempt((current) => current + 1)
                  }}>Tentar novamente</Button>
                </div>
              ) : items.length === 0 ? (
                <p className={styles.message} role="status">
                  {term ? 'Nenhuma classificação encontrada para a busca.' : 'Nenhuma classificação cadastrada.'}
                </p>
              ) : (
                <ul className={styles.list} aria-label="Classificações encontradas">
                  {items.map((item) => (
                    <li key={item.id}>
                      <button
                        className={styles.option}
                        type="button"
                        aria-pressed={item.id === value}
                        disabled={disabled}
                        onClick={() => {
                          setSelected(item)
                          onChange(item.id)
                          closeModal()
                        }}
                      >
                        <span className={styles.code}>{item.code}</span>
                        <span className={styles.optionTitle}>{item.title}</span>
                        {item.id === value && <Check size={16} aria-hidden />}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className={styles.footer}>
              <Button variant="secondary" size="sm" onClick={closeModal}>Cancelar</Button>
            </div>
          </div>
        </dialog>,
        document.body,
      )}
    </div>
  )
}
