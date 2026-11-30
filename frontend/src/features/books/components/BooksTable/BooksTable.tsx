import { Badge } from '@/components/ui/Badge/Badge'
import type { Book, BookStatus } from '../../types'
import styles from './BooksTable.module.css'

const statusBadge: Record<BookStatus, { label: string; tone: 'success' | 'neutral' | 'danger' }> = {
  DISPONIVEL: { label: 'Disponível', tone: 'success' },
  EMPRESTADO: { label: 'Emprestado', tone: 'neutral' },
  EXTRAVIADO: { label: 'Extraviado', tone: 'danger' },
  INATIVO: { label: 'Inativo', tone: 'neutral' },
}

type BooksTableProps = {
  books: Book[]
}

export function BooksTable({ books }: BooksTableProps) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">ISBN</th>
            <th scope="col">Título</th>
            <th scope="col">Autor</th>
            <th scope="col">Ano de publicação</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book.id}>
              <td className={styles.muted}>{book.isbn}</td>
              <td className={styles.title}>{book.title}</td>
              <td>{book.author}</td>
              <td className={styles.muted}>{book.publicationYear}</td>
              <td>
                <Badge tone={statusBadge[book.status].tone}>
                  {statusBadge[book.status].label}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
