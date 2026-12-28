import type { ComputedRef } from 'vue'
import type { Sale } from '~/types/api'

export async function useSaleDetail(saleId: ComputedRef<string>) {
  const api = useApi()
  const apiError = useApiError()

  const { data, pending, error, refresh } = await useAsyncData(
    () => `sale-${saleId.value}`,
    () => api.get<{ data: Sale }>(`/sales/${saleId.value}`)
  )

  const sale = computed(() => data.value?.data ?? null)
  const errorMessage = computed(() => error.value
    ? apiError.message(error.value, 'No pudimos cargar la venta.')
    : '')

  return {
    sale,
    pending,
    errorMessage,
    refresh
  }
}
