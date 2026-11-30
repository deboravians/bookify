import { ButtonLink } from '@/components/ui/Button/Button'
import { BookStatusBadge } from '../BookStatusBadge/BookStatusBadge'
import type { Book } from '../../types'
import styles from './BooksTable.module.css'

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
            <th scope="col" className={styles.actions}>Ações</th>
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
                <BookStatusBadge status={book.status} />
              </td>
              <td className={styles.actions}>
                <ButtonLink to={`/livros/${book.id}`} variant="secondary" size="sm"
                  aria-label={`Ver ficha de ${book.title}`}>
                  Ver Ficha
                </ButtonLink>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
