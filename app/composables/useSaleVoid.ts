import type { Sale } from '~/types/api'

interface UseSaleVoidOptions {
  sale: () => Sale | null
  onVoided: () => Promise<void> | void
}

export function useSaleVoid(options: UseSaleVoidOptions) {
  const { sale, onVoided } = options
  const api = useApi()
  const apiError = useApiError()

  const reason = ref('')
  const error = ref('')
  const saving = ref(false)

  async function confirm(): Promise<boolean> {
    error.value = ''
    const current = sale()
    if (!current) return false

    const trimmedReason = reason.value.trim()
    if (!trimmedReason) {
      error.value = 'El motivo es obligatorio.'
      return false
    }
    if (trimmedReason.length > 500) {
      error.value = 'El motivo no puede superar los 500 caracteres.'
      return false
    }

    saving.value = true
    try {
      await api.post(`/sales/${current.id}/void`, { reason: trimmedReason })
      await onVoided()
      return true
    } catch (err) {
      error.value = apiError.message(err, 'No pudimos anular la venta.')
      return false
    } finally {
      saving.value = false
    }
  }

  return {
    reason,
    error,
    saving,
    confirm
  }
}
