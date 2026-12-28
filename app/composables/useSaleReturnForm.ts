import type { Sale } from '~/types/api'
import {
  buildSaleReturnPayload,
  emptySaleReturnQuantities,
  saleReturnTotal,
  validateSaleReturnForm
} from '~/utils/sale-returns'
import { normalizeSaleNumber } from '~/utils/sale'

interface UseSaleReturnFormOptions {
  sale: () => Sale | null
  onReturned: () => Promise<void> | void
}

export function useSaleReturnForm(options: UseSaleReturnFormOptions) {
  const { sale, onReturned } = options
  const api = useApi()
  const apiError = useApiError()

  const reason = ref('')
  const quantities = ref<Record<string, string>>(emptySaleReturnQuantities(sale()))
  const error = ref('')
  const saving = ref(false)

  const estimatedTotal = computed(() => saleReturnTotal(sale(), quantities.value))

  function setQuantity(itemId: string, value: unknown) {
    quantities.value[itemId] = normalizeSaleNumber(value)
  }

  async function confirm(): Promise<boolean> {
    error.value = ''
    const current = sale()
    if (!current) return false

    const validationError = validateSaleReturnForm(current, reason.value, quantities.value)
    if (validationError) {
      error.value = validationError
      return false
    }

    saving.value = true
    try {
      await api.post(`/sales/${current.id}/returns`, buildSaleReturnPayload(reason.value, quantities.value))
      await onReturned()
      return true
    } catch (err) {
      error.value = apiError.message(err, 'No pudimos registrar la devolución.')
      return false
    } finally {
      saving.value = false
    }
  }

  return {
    reason,
    quantities,
    estimatedTotal,
    error,
    saving,
    setQuantity,
    confirm
  }
}
