import { useId } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PAGE_SIZE_OPTIONS, type PaginationControls } from '@/hooks/usePagination'
import { Button } from '../Button/Button'
import styles from './Pagination.module.css'

type PaginationProps = {
  pagination: PaginationControls
  label: string
}

function pageNumbers(page: number, pageCount: number): Array<number | 'gap-left' | 'gap-right'> {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1)
  const pages: Array<number | 'gap-left' | 'gap-right'> = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(pageCount - 1, page + 1)
  if (start > 2) pages.push('gap-left')
  for (let number = start; number <= end; number++) pages.push(number)
  if (end < pageCount - 1) pages.push('gap-right')
  pages.push(pageCount)
  return pages
}

export function Pagination({ pagination, label }: PaginationProps) {
  const sizeId = useId()
  const { page, pageSize, pageCount, totalItems, firstItem, lastItem, setPage, setPageSize } = pagination

  if (totalItems === 0) return null

  return (
    <nav className={styles.pagination} aria-label={label}>
      <p className={styles.summary} role="status">
        Exibindo {firstItem}–{lastItem} de {totalItems} registros
      </p>
      <div className={styles.settings}>
        <label className={styles.size} htmlFor={sizeId}>
          Por página
          <select id={sizeId} value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>
            {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
        <div className={styles.controls}>
          <Button variant="secondary" size="sm" disabled={page === 1}
            aria-label="Página anterior" onClick={() => setPage(page - 1)}>
            <ChevronLeft size={14} aria-hidden />
            Anterior
          </Button>
          {pageNumbers(page, pageCount).map((number) => typeof number === 'number' ? (
            <Button key={number} variant={number === page ? 'primary' : 'secondary'} size="sm"
              aria-label={`Página ${number}`} aria-current={number === page ? 'page' : undefined}
              onClick={() => setPage(number)}>
              {number}
            </Button>
          ) : <span key={number} className={styles.gap} aria-hidden>…</span>)}
          <Button variant="secondary" size="sm" disabled={page === pageCount}
            aria-label="Próxima página" onClick={() => setPage(page + 1)}>
            Próxima
            <ChevronRight size={14} aria-hidden />
          </Button>
        </div>
      </div>
    </nav>
  )
}
