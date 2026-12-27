import { defineStore } from 'pinia'
import type { LoginResponse, User } from '~/types/api'

export const useAuthStore = defineStore('auth', () => {
  const token = useCookie<string | null>('greta_token', {
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
    default: () => null
  })

  const user = ref<User | null>(null)
  const loading = ref(false)

  const isAuthenticated = computed(() => Boolean(token.value))
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isVeterinario = computed(() => user.value?.role === 'veterinario')
  const isPropietario = computed(() => user.value?.role === 'propietario')
  const canManage = computed(() => user.value?.role === 'admin' || user.value?.role === 'veterinario')

  async function login(email: string, password: string) {
    loading.value = true
    try {
      const api = useApi()
      const response = await api.post<{ data: LoginResponse }>('/auth/login', { email, password })
      token.value = response.data.token
      user.value = response.data.user
      return response.data
    } finally {
      loading.value = false
    }
  }

  async function fetchMe() {
    if (!token.value) return null
    const api = useApi()
    const response = await api.get<{ data: User }>('/auth/me')
    user.value = response.data
    return response.data
  }

  async function logout(redirect = true) {
    try {
      if (token.value) {
        const api = useApi()
        await api.post('/auth/logout')
      }
    } catch {
      // El token pudo expirar. Igual limpiamos la sesión local.
    } finally {
      reset()
      if (redirect) await navigateTo('/login')
    }
  }

  function reset() {
    token.value = null
    user.value = null
  }

  return {
    token,
    user,
    loading,
    isAuthenticated,
    isAdmin,
    isVeterinario,
    isPropietario,
    canManage,
    login,
    fetchMe,
    logout,
    reset
  }
})
