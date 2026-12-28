type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

interface ApiRequestOptions {
  query?: Record<string, unknown>
  body?: unknown
  headers?: Record<string, string>
  method?: HttpMethod
}

let unauthorizedInProgress = false

function errorStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) return undefined
  const value = error as {
    statusCode?: number
    status?: number
    response?: { status?: number }
  }
  return value.statusCode ?? value.status ?? value.response?.status
}

export function useApi() {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('greta_token')
  const nuxtApp = useNuxtApp()
  const baseURL = import.meta.server ? config.apiBaseServer : config.public.apiBase

  async function handleUnauthorized(path: string) {
    if (!import.meta.client || path === '/auth/login' || path === '/auth/logout') return
    if (unauthorizedInProgress) return
    unauthorizedInProgress = true
    try {
      await nuxtApp.runWithContext(async () => {
        const auth = useAuthStore()
        auth.reset()
        const route = useRoute()
        if (route.path === '/login') return
        const redirect = route.fullPath
        await navigateTo({
          path: '/login',
          query: redirect && redirect !== '/' ? { redirect } : undefined
        }, { replace: true })
      })
    } finally {
      unauthorizedInProgress = false
    }
  }

  async function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const method = options.method ?? 'GET'

    try {
      return await $fetch<T>(path, {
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
    } catch (error) {
      if (errorStatus(error) === 401) {
        await handleUnauthorized(path)
      }
      throw error
    }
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
