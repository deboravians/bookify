import { useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { TextField } from '@/components/ui/TextField/TextField'
import { ClassificationPicker } from '@/features/classifications/components/ClassificationPicker/ClassificationPicker'
import type { Classification } from '@/features/classifications/types'
import { requiredText, trimText } from '@/lib/formValidation'
import type { BookInput } from '../../types'
import styles from './BookForm.module.css'

type BookFormProps = {
  classifications: Classification[]
  defaultValues?: BookInput
  onSubmit: (data: BookInput) => Promise<void>
  cancelTo: string
  submitLabel?: string
}

export function BookForm({
  classifications,
  defaultValues,
  onSubmit,
  cancelTo,
  submitLabel = 'Salvar Cadastro',
}: BookFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null)
  const submitting = useRef(false)
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookInput>({
    defaultValues: defaultValues ?? { isbn: '', title: '', author: '', classification: '' },
  })

  async function submit(data: BookInput) {
    if (submitting.current) return
    submitting.current = true
    setSubmitError(null)
    try {
      await onSubmit(data)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Não foi possível salvar o livro.')
    } finally {
      submitting.current = false
    }
  }

  return (
    <form className={styles.card} onSubmit={(event) => { void handleSubmit(submit)(event) }} noValidate>
      <fieldset className={styles.section} disabled={isSubmitting}>
        <legend className={styles.sectionTitle}>Dados do Livro</legend>
        <div className={styles.grid}>
          <TextField
            label="ISBN"
            placeholder="Ex: 978-85-359-0277-5"
            required
            error={errors.isbn?.message}
            {...register('isbn', {
              required: 'Informe o ISBN.',
              setValueAs: trimText,
              validate: (value) => /^(?:\d{9}[\dX]|\d{13})$/.test(value.replace(/[\s-]/g, '').toUpperCase()) ||
                'Informe um ISBN de 10 ou 13 caracteres. Espaços e hífens são aceitos.',
            })}
          />
          <TextField
            label="Título"
            placeholder="Ex: Dom Casmurro"
            required
            error={errors.title?.message}
            {...register('title', requiredText('Informe o título.'))}
          />
          <TextField
            label="Autor"
            placeholder="Ex: Machado de Assis"
            required
            error={errors.author?.message}
            {...register('author', requiredText('Informe o autor.'))}
          />
          <TextField
            label="Ano de publicação"
            placeholder="Ex: 2024"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            required
            error={errors.publicationYear?.message}
            {...register('publicationYear', {
              required: 'Informe o ano de publicação.',
              valueAsNumber: true,
              validate: (value) => (Number.isSafeInteger(value) && value > 0) ||
                'Informe um ano de publicação inteiro e positivo.',
            })}
          />
          <div className={styles.classificationField}>
            <Controller
              name="classification"
              control={control}
              rules={{
                required: 'Selecione uma classificação.',
                validate: (value) => /^[a-fA-F0-9]{24}$/.test(value) ||
                  'Selecione uma classificação cadastrada.',
              }}
              render={({ field, fieldState }) => (
                <ClassificationPicker
                  ref={field.ref}
                  classifications={classifications}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={isSubmitting}
                  error={fieldState.error?.message}
                />
              )}
            />
          </div>
        </div>
      </fieldset>

      {submitError && <p className={styles.submitError} role="alert">{submitError}</p>}

      <div className={styles.footer}>
        <ButtonLink to={cancelTo} variant="secondary">Cancelar</ButtonLink>
        <Button type="submit" isLoading={isSubmitting} disabled={classifications.length === 0}>
          {isSubmitting ? 'Salvando...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
