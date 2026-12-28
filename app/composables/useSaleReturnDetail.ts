import type { ComputedRef } from 'vue'
import type { SaleReturn } from '~/types/api'

export async function useSaleReturnDetail(returnId: ComputedRef<string>) {
  const api = useApi()
  const apiError = useApiError()

  const { data, pending, error } = await useAsyncData(
    () => `sale-return-${returnId.value}`,
    () => api.get<{ data: SaleReturn }>(`/sale-returns/${returnId.value}`)
  )

  const saleReturn = computed(() => data.value?.data ?? null)
  const errorMessage = computed(() => error.value
    ? apiError.message(error.value, 'No pudimos cargar la devolución.')
    : '')

  return {
    saleReturn,
    pending,
    errorMessage
  }
}
