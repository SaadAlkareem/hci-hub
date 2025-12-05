import { useState, useMemo, useCallback } from 'react'

interface UsePaginationProps {
  items: unknown[]
  itemsPerPage?: number
}

interface UsePaginationReturn<T> {
  currentPage: number
  totalPages: number
  paginatedItems: T[]
  canPreviousPage: boolean
  canNextPage: boolean
  goToPage: (page: number) => void
  nextPage: () => void
  previousPage: () => void
  resetPage: () => void
}

/**
 * Reusable pagination hook for client-side pagination
 * @param items - Array of items to paginate
 * @param itemsPerPage - Number of items per page (default: 12)
 * @returns Pagination state and controls
 */
export function usePagination<T = unknown>({
  items,
  itemsPerPage = 12,
}: UsePaginationProps): UsePaginationReturn<T> {
  const [currentPage, setCurrentPage] = useState(1)

  // Calculate total pages
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(items.length / itemsPerPage)),
    [items.length, itemsPerPage]
  )

  // Get paginated items for current page
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return items.slice(startIndex, endIndex) as T[]
  }, [items, currentPage, itemsPerPage])

  // Navigation controls
  const canPreviousPage = currentPage > 1
  const canNextPage = currentPage < totalPages

  const goToPage = useCallback(
    (page: number) => {
      const validPage = Math.max(1, Math.min(page, totalPages))
      setCurrentPage(validPage)
    },
    [totalPages]
  )

  const nextPage = useCallback(() => {
    if (canNextPage) {
      setCurrentPage((prev) => prev + 1)
    }
  }, [canNextPage])

  const previousPage = useCallback(() => {
    if (canPreviousPage) {
      setCurrentPage((prev) => prev - 1)
    }
  }, [canPreviousPage])

  const resetPage = useCallback(() => {
    setCurrentPage(1)
  }, [])

  return {
    currentPage,
    totalPages,
    paginatedItems,
    canPreviousPage,
    canNextPage,
    goToPage,
    nextPage,
    previousPage,
    resetPage,
  }
}
