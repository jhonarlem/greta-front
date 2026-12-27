import type { ApiErrorBody } from '~/types/api'

interface FetchErrorLike {
  data?: ApiErrorBody
  message?: string
  statusCode?: number
}

export function useApiError() {
  function body(error: unknown): ApiErrorBody | null {
    const data = (error as FetchErrorLike)?.data
    if (data && typeof data === 'object') return data
    return null
  }

  function message(error: unknown, fallback = 'Ocurrió un error inesperado. Intenta de nuevo.'): string {
    const data = body(error)
    if (data?.errors) {
      const firstError = Object.values(data.errors).flat().find(Boolean)
      if (firstError) return firstError
    }
    return data?.message || (error as FetchErrorLike)?.message || fallback
  }

  function errors(error: unknown): Record<string, string[]> {
    return body(error)?.errors ?? {}
  }

  function status(error: unknown): number | undefined {
    return (error as FetchErrorLike)?.statusCode
  }

  return { message, errors, status }
}
