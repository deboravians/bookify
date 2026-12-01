import { apiFetch } from '@/lib/api'
import { listStudents } from '@/features/students/services/studentService'
import { listTeachers } from '@/features/teachers/services/teacherService'

type Book = { _id: string; title: string; isbn: string; status: string }
type Reader = { id: string; name: string; kind: 'Aluno' | 'Professor'; identifier: string }
type LoanInput = { reader: Reader; book: Book; date: string }
type LoanStatus = 'EM_ANDAMENTO' | 'DEVOLVIDO' | 'EXTRAVIADO'
export type Loan = LoanInput & {
  id: string
  dueDate: string
  status?: LoanStatus
  returnDate?: string
  lossDate?: string
}

export type ClosedLoan = Loan & {
  status: 'DEVOLVIDO' | 'EXTRAVIADO'
  closedDate: string
}

type ApiLoan = {
  _id: string
  readerType: 'ALUNO' | 'PROFESSOR'
  reader: string
  book: string
  loanDate: string
  dueDate: string
  status: LoanStatus
}

type ApiListedLoan = Omit<ApiLoan, 'reader' | 'book'> & {
  reader: { _id: string; name: string; registration?: string; cpf?: string } | null
  book: Book | null
  returnDate?: string
  lossDate?: string
}

function toLoan(loan: ApiListedLoan): Loan {
  return {
    id: loan._id,
    reader: {
      id: loan.reader?._id ?? '',
      name: loan.reader?.name ?? 'Leitor não encontrado',
      kind: loan.readerType === 'ALUNO' ? 'Aluno' : 'Professor',
      identifier: loan.readerType === 'ALUNO'
        ? loan.reader?.registration ?? '-'
        : loan.reader?.cpf ?? '-',
    },
    book: loan.book ?? { _id: '', title: 'Livro não encontrado', isbn: '', status: '' },
    date: loan.loanDate,
    dueDate: loan.dueDate,
    status: loan.status,
    returnDate: loan.returnDate,
    lossDate: loan.lossDate,
  }
}

export async function listRegisteredLoans(search = '', signal?: AbortSignal): Promise<Loan[]> {
  const term = search.trim()
  const query = term ? '?' + new URLSearchParams({ search: term }) : ''
  const loans = await apiFetch<ApiListedLoan[]>('/api/loans' + query, { signal })
  return loans.map(toLoan)
}

export async function listRegisteredReturns(search = '', signal?: AbortSignal): Promise<ClosedLoan[]> {
  const term = search.trim()
  const query = term ? '?' + new URLSearchParams({ search: term }) : ''
  const loans = await apiFetch<Array<ApiListedLoan & { status: 'DEVOLVIDO' | 'EXTRAVIADO' }>>(
    '/api/returns' + query, { signal },
  )
  return loans.map((loan) => ({
    ...toLoan(loan),
    status: loan.status,
    closedDate: (loan.status === 'EXTRAVIADO' ? loan.lossDate : loan.returnDate) ?? '',
  }))
}

export async function getReaderLoans(
  readerType: 'ALUNO' | 'PROFESSOR', readerId: string, signal?: AbortSignal,
): Promise<Loan[]> {
  const resource = readerType === 'ALUNO' ? 'students' : 'teachers'
  const loans = await apiFetch<ApiListedLoan[]>(
    `/api/${resource}/${encodeURIComponent(readerId)}/loans`, { signal },
  )
  return loans.map(toLoan)
}

export async function getBookLoans(bookId: string, signal?: AbortSignal): Promise<Loan[]> {
  const loans = await apiFetch<ApiListedLoan[]>(
    `/api/books/${encodeURIComponent(bookId)}/loans`, { signal },
  )
  return loans.map(toLoan)
}

export async function getLoan(id: string, signal?: AbortSignal): Promise<Loan> {
  const { loan } = await apiFetch<{ loan: ApiListedLoan }>(`/api/loans/${encodeURIComponent(id)}`, { signal })
  return toLoan(loan)
}

const storageKey = 'bookify:loan-preview'

export function listLoans(): Loan[] {
  const stored = sessionStorage.getItem(storageKey)
  return stored ? JSON.parse(stored) as Loan[] : []
}

export function today(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date())
}

export function initialDueDate(date: string): string {
  const due = new Date(date + 'T00:00:00Z')
  if (!Number.isFinite(due.getTime())) return ''
  due.setUTCDate(due.getUTCDate() + 14)
  return due.toISOString().slice(0, 10)
}

export function formatDate(date: string): string {
  return date.split('-').reverse().join('/')
}

export async function loadLoanOptions() {
  const [students, teachers, books] = await Promise.all([
    listStudents(), listTeachers(), apiFetch<Book[]>('/api/books/available'),
  ])
  const readers: Reader[] = [
    ...students.filter((student) => student.active).map((student): Reader => ({
      id: student.id, name: student.name, kind: 'Aluno', identifier: student.registration,
    })),
    ...teachers.filter((teacher) => teacher.active).map((teacher): Reader => ({
      id: teacher.id, name: teacher.name, kind: 'Professor', identifier: teacher.cpf,
    })),
  ]
  return { readers, books }
}

export async function registerLoan(input: LoanInput): Promise<Loan> {
  const { loan } = await apiFetch<{ loan: ApiLoan }>('/api/loans', {
    method: 'POST',
    body: JSON.stringify({
      readerType: input.reader.kind === 'Aluno' ? 'ALUNO' : 'PROFESSOR',
      reader: input.reader.id,
      book: input.book._id,
      loanDate: input.date,
    }),
  })
  return {
    ...input,
    book: { ...input.book, status: 'EMPRESTADO' },
    id: loan._id,
    date: loan.loanDate,
    dueDate: loan.dueDate,
    status: loan.status,
  }
}

export async function extendLoan(id: string, dueDate: string): Promise<Loan> {
  const { loan } = await apiFetch<{ loan: ApiListedLoan }>(
    `/api/loans/${encodeURIComponent(id)}/due-date`,
    { method: 'PATCH', body: JSON.stringify({ dueDate }) },
  )
  return toLoan(loan)
}

export async function registerReturn(id: string): Promise<Loan> {
  const { loan } = await apiFetch<{ loan: ApiListedLoan }>(
    `/api/loans/${encodeURIComponent(id)}/return`,
    { method: 'PATCH' },
  )
  return toLoan(loan)
}

export async function registerLoss(id: string): Promise<Loan> {
  const { loan } = await apiFetch<{ loan: ApiListedLoan }>(
    `/api/loans/${encodeURIComponent(id)}/loss`,
    { method: 'PATCH' },
  )
  return toLoan(loan)
}
