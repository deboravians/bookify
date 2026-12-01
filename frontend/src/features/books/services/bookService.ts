import { apiFetch } from '@/lib/api'
import type { Book, BookInput } from '../types'

type ApiBook = Omit<Book, 'id'> & { _id: string }

function toBook({ _id, ...data }: ApiBook): Book {
  return { ...data, id: _id }
}

export async function listBooks(search = '', signal?: AbortSignal): Promise<Book[]> {
  const term = search.trim()
  const query = term ? '?' + new URLSearchParams({ search: term }) : ''
  const books = await apiFetch<ApiBook[]>('/api/books' + query, { signal })
  return books.map(toBook)
}

export async function getBook(id: string, signal?: AbortSignal): Promise<Book> {
  const { book } = await apiFetch<{ book: ApiBook }>(
    `/api/books/${encodeURIComponent(id)}`, { signal },
  )
  return toBook(book)
}

export async function createBook(data: BookInput): Promise<Book> {
  const { book } = await apiFetch<{ book: ApiBook }>('/api/books', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return toBook(book)
}

export async function updateBook(id: string, data: BookInput): Promise<Book> {
  const { book } = await apiFetch<{ book: ApiBook }>(`/api/books/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
  return toBook(book)
}

export async function setBookActive(id: string, active: boolean): Promise<Book> {
  const { book } = await apiFetch<{ book: ApiBook }>(`/api/books/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: active ? 'DISPONIVEL' : 'INATIVO' }),
  })
  return toBook(book)
}
