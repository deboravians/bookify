export type BookStatus = 'DISPONIVEL' | 'EMPRESTADO' | 'EXTRAVIADO' | 'INATIVO'

export type Book = {
  id: string
  isbn: string
  title: string
  author: string
  publicationYear: number
  classification: string
  status: BookStatus
}

export type BookInput = Omit<Book, 'id' | 'status'>
