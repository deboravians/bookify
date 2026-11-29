import { apiFetch } from '@/lib/api'
import type { Classification, ClassificationInput } from '../types'

type ApiClassification = ClassificationInput & { _id: string }

function toClassification({ _id, ...data }: ApiClassification): Classification {
  return { ...data, id: _id }
}

export async function listClassifications(search = '', signal?: AbortSignal): Promise<Classification[]> {
  const query = search ? '?' + new URLSearchParams({ search }) : ''
  const classifications = await apiFetch<ApiClassification[]>('/api/classifications' + query, { signal })
  return classifications.map(toClassification)
}

export async function getClassification(id: string, signal?: AbortSignal): Promise<Classification> {
  const classifications = await listClassifications('', signal)
  const classification = classifications.find((item) => item.id === id)
  if (!classification) throw new Error('Classificação não encontrada.')
  return classification
}

export async function createClassification(data: ClassificationInput): Promise<Classification> {
  const { classification } = await apiFetch<{ classification: ApiClassification }>('/api/classifications', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return toClassification(classification)
}

export async function updateClassification(id: string, data: ClassificationInput): Promise<Classification> {
  const { classification } = await apiFetch<{ classification: ApiClassification }>(`/api/classifications/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
  return toClassification(classification)
}

export async function deleteClassification(id: string): Promise<void> {
  await apiFetch<void>(`/api/classifications/${id}`, { method: 'DELETE' })
}
