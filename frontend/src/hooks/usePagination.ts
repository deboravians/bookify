import { useState } from 'react'

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const

export type PaginationControls = {
  page: number
  pageSize: number
  pageCount: number
  totalItems: number
  firstItem: number
  lastItem: number
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
}

export function usePagination<T>(items: readonly T[], resetKey = '') {
  const [state, setState] = useState({ page: 1, pageSize: 10, resetKey })
  const totalItems = items.length
  const pageCount = Math.max(1, Math.ceil(totalItems / state.pageSize))
  const page = Math.min(state.resetKey === resetKey ? state.page : 1, pageCount)

  // Ajusta antes de renderizar as linhas, inclusive quando uma exclusão remove a última página.
  if (state.resetKey !== resetKey || state.page !== page) {
    setState({ ...state, resetKey, page })
  }

  function setPage(nextPage: number) {
    if (!Number.isInteger(nextPage)) return
    setState((current) => ({ ...current, resetKey, page: Math.max(1, Math.min(nextPage, pageCount)) }))
  }

  function setPageSize(pageSize: number) {
    if (!PAGE_SIZE_OPTIONS.some((option) => option === pageSize)) return
    setState({ resetKey, page: 1, pageSize })
  }

  const start = (page - 1) * state.pageSize
  return {
    pageItems: items.slice(start, start + state.pageSize),
    page,
    pageSize: state.pageSize,
    pageCount,
    totalItems,
    firstItem: totalItems === 0 ? 0 : start + 1,
    lastItem: Math.min(start + state.pageSize, totalItems),
    setPage,
    setPageSize,
  }
}
