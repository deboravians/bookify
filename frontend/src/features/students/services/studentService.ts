import { apiFetch } from '@/lib/api'
import type { Address, Student, StudentInput } from '../types'

type ApiStudent = {
  _id: string
  registration: string
  name: string
  phone: string
  address: Omit<Address, 'complement'> & { complement?: string }
  status: 'ATIVO' | 'INATIVO'
}

function toStudent({ _id, status, address, ...rest }: ApiStudent): Student {
  return {
    ...rest,
    id: _id,
    address: { ...address, complement: address.complement ?? '' },
    active: status === 'ATIVO',
  }
}

export async function listStudents(): Promise<Student[]> {
  const students = await apiFetch<ApiStudent[]>('/api/students')
  return students.map(toStudent)
}

export async function getStudent(id: string, signal?: AbortSignal): Promise<Student> {
  const response = await apiFetch<{ student: ApiStudent }>(
    `/api/students/${encodeURIComponent(id)}`, { signal },
  )
  return toStudent(response.student)
}

export async function createStudent(data: StudentInput): Promise<Student> {
  const response = await apiFetch<{ student: ApiStudent }>('/api/students', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return toStudent(response.student)
}

export async function updateStudent(id: string, data: StudentInput): Promise<Student> {
  const response = await apiFetch<{ student: ApiStudent }>(`/api/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
  return toStudent(response.student)
}

export async function setStudentActive(id: string, active: boolean): Promise<Student> {
  const response = await apiFetch<{ student: ApiStudent }>(`/api/students/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: active ? 'ATIVO' : 'INATIVO' }),
  })
  return toStudent(response.student)
}
