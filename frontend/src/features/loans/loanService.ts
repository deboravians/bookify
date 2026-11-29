import { apiFetch } from '@/lib/api'
import { listStudents } from '@/features/students/services/studentService'
import { listTeachers } from '@/features/teachers/services/teacherService'

type Book = { _id: string; title: string; isbn: string; status: string }
type Reader = { id: string; name: string; kind: 'Aluno' | 'Professor'; identifier: string }
type LoanInput = { reader: Reader; book: Book; date: string }
export type Loan = LoanInput & { id: string; dueDate: string; returnDate?: string; lossDate?: string }

const storageKey = 'bookify:loan-preview'

export function listLoans(): Loan[] {
  const stored = sessionStorage.getItem(storageKey)
  return stored ? JSON.parse(stored) as Loan[] : []
}

export function today(): string {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 10)
}

export function initialDueDate(date: string): string {
  const due = new Date(date + 'T00:00:00Z')
  due.setUTCDate(due.getUTCDate() + 14)
  return due.toISOString().slice(0, 10)
}

export function formatDate(date: string): string {
  return date.split('-').reverse().join('/')
}

export async function loadLoanOptions() {
  const [students, teachers, books] = await Promise.all([
    listStudents(), listTeachers(), apiFetch<Book[]>('/api/books'),
  ])
  const readers: Reader[] = [
    ...students.filter((student) => student.active).map((student): Reader => ({
      id: student.id, name: student.name, kind: 'Aluno', identifier: student.registration,
    })),
    ...teachers.filter((teacher) => teacher.active).map((teacher): Reader => ({
      id: teacher.id, name: teacher.name, kind: 'Professor', identifier: teacher.cpf,
    })),
  ]
  const loanedBooks = new Set(listLoans().filter((loan) => !loan.returnDate).map((loan) => loan.book._id))
  return { readers, books: books.filter((book) => book.status === 'DISPONIVEL' && !loanedBooks.has(book._id)) }
}

export function registerLoan(input: LoanInput): Loan {
  const loans = listLoans()
  const existing = loans.find((loan) => !loan.returnDate && loan.book._id === input.book._id)
  if (existing?.lossDate) throw new Error('Este livro foi registrado como extraviado nesta sessão.')
  if (existing) {
    throw new Error('Este livro já tem um empréstimo nesta sessão.')
  }
  const loan = { ...input, id: crypto.randomUUID(), dueDate: initialDueDate(input.date) }
  sessionStorage.setItem(storageKey, JSON.stringify([loan, ...loans]))
  return loan
}

export function extendLoan(id: string, dueDate: string): Loan {
  const loans = listLoans()
  const loan = loans.find((item) => item.id === id)
  if (!loan) throw new Error('Empréstimo não encontrado nesta sessão.')
  if (loan.returnDate || loan.lossDate) throw new Error('Este empréstimo já foi encerrado.')
  if (!dueDate || dueDate <= loan.dueDate) {
    throw new Error('Informe uma data posterior ao prazo atual.')
  }
  const updated = { ...loan, dueDate }
  sessionStorage.setItem(storageKey, JSON.stringify(loans.map((item) => item.id === id ? updated : item)))
  return updated
}

export function registerReturn(id: string): Loan {
  const loans = listLoans()
  const loan = loans.find((item) => item.id === id)
  if (!loan) throw new Error('Empréstimo não encontrado nesta sessão.')
  if (loan.lossDate) throw new Error('Este empréstimo já foi encerrado como extraviado.')
  if (loan.returnDate) return loan

  const updated = { ...loan, returnDate: today() }
  sessionStorage.setItem(storageKey, JSON.stringify(loans.map((item) => item.id === id ? updated : item)))
  return updated
}

export function registerLoss(id: string): Loan {
  const loans = listLoans()
  const loan = loans.find((item) => item.id === id)
  if (!loan) throw new Error('Empréstimo não encontrado nesta sessão.')
  if (loan.returnDate) throw new Error('Este empréstimo já foi devolvido.')
  if (loan.lossDate) return loan

  const updated = { ...loan, lossDate: today() }
  sessionStorage.setItem(storageKey, JSON.stringify(loans.map((item) => item.id === id ? updated : item)))
  return updated
}
