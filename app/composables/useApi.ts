type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

interface ApiRequestOptions {
  query?: Record<string, unknown>
  body?: unknown
  headers?: Record<string, string>
  method?: HttpMethod
}

export function useApi() {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('greta_token')
  const baseURL = import.meta.server ? config.apiBaseServer : config.public.apiBase

  function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const method = options.method ?? 'GET'

    return $fetch<T>(path, {
      baseURL,
      method,
      query: options.query,
      body: options.body as Record<string, unknown> | undefined,
      headers: {
        Accept: 'application/json',
        ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
        ...options.headers
      }
    })
  }

  return {
    request,
    get: <T>(path: string, query?: Record<string, unknown>) => request<T>(path, { query }),
    post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
    patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body }),
    put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
    delete: <T>(path: string) => request<T>(path, { method: 'DELETE' })
  }
}
