import type { Paginated } from '~/types/api'

interface ApiPageClient {
  get: <T>(path: string, query?: Record<string, unknown>) => Promise<T>
}

// Pide la primera pagina y trae el resto en paralelo para no encadenar latencias.
export async function fetchAllPages<T>(
  api: ApiPageClient,
  path: string,
  query: Record<string, unknown> = {}
): Promise<T[]> {
  const first = await api.get<Paginated<T>>(path, { ...query, page: 1 })
  if (first.last_page <= 1) return first.data

  const pageNumbers = Array.from({ length: first.last_page - 1 }, (_, index) => index + 2)
  const pages = await Promise.all(
    pageNumbers.map(page => api.get<Paginated<T>>(path, { ...query, page }))
  )
  return [...first.data, ...pages.flatMap(response => response.data)]
}
