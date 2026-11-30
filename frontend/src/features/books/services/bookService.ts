import { apiFetch } from '@/lib/api'
import type { Book } from '../types'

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
