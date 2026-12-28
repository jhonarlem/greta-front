import type { Product, Sale } from '~/types/api'
import {
  buildSaleStorePayload,
  emptySaleForm,
  emptySalePaymentLine,
  MAX_SALE_PAYMENTS,
  salePaymentDifference,
  validateSaleForm
} from '~/utils/sale'
import type { SaleFormState, SaleItemLine, SalePaymentLine } from '~/utils/sale'
import { formatCurrencyInput } from '~/utils/format'

interface UseSaleCheckoutOptions {
  lines: () => SaleItemLine[]
  products: () => Record<string, Product>
  total: () => number
  onSaved: (sale: Sale) => void
}

export function useSaleCheckout(options: UseSaleCheckoutOptions) {
  const { lines, products, total, onSaved } = options
  const auth = useAuthStore()
  const api = useApi()
  const apiError = useApiError()
  const clinic = useClinicSettings()

  const form = reactive<SaleFormState>(emptySaleForm())
  const paymentLines = ref<SalePaymentLine[]>([emptySalePaymentLine()])
  const saving = ref(false)
  const formError = ref('')

  const canAssignOwner = computed(() => auth.isAdmin)
  const electronicEnabled = computed(() => clinic.settings.value?.is_electronic_invoicing_enabled ?? false)

  const {
    ownerOptions,
    ownerSearch,
    ownersLoading,
    loadOwners
  } = useSaleOwners({
    selectedIds: () => (form.owner_id ? [form.owner_id] : [])
  })

  const paymentDiff = computed(() => salePaymentDifference(total(), paymentLines.value))

  watch(electronicEnabled, (value) => {
    if (!value) form.is_electronic = false
  })

  function syncSinglePayment() {
    if (paymentLines.value.length !== 1) return
    const payment = paymentLines.value[0]
    if (!payment) return
    const totalText = formatCurrencyInput(total())
    payment.amount = totalText
    payment.received = payment.method === 'efectivo' ? totalText : ''
  }

  watch(total, syncSinglePayment, { immediate: true })
  watch(() => paymentLines.value.length, (length) => {
    if (length === 1) syncSinglePayment()
  })
  watch(() => paymentLines.value[0]?.method, (method) => {
    if (paymentLines.value.length !== 1) return
    const payment = paymentLines.value[0]
    if (!payment) return
    const totalText = formatCurrencyInput(total())
    payment.amount = totalText
    payment.received = method === 'efectivo' ? totalText : ''
  })

  function addPayment() {
    if (paymentLines.value.length >= MAX_SALE_PAYMENTS) return
    paymentLines.value.push(emptySalePaymentLine())
  }

  function removePayment(index: number) {
    if (paymentLines.value.length <= 1) return
    paymentLines.value.splice(index, 1)
  }

  onMounted(() => {
    if (canAssignOwner.value) void loadOwners('')
  })

  async function save() {
    formError.value = ''
    const validationError = validateSaleForm(
      form,
      lines(),
      paymentLines.value,
      products(),
      total(),
      { electronicEnabled: electronicEnabled.value }
    )
    if (validationError) {
      formError.value = validationError
      return
    }

    const payload = buildSaleStorePayload(form, lines(), paymentLines.value, {
      includeOwner: canAssignOwner.value
    })

    saving.value = true
    try {
      const response = await api.post<{ data: Sale }>('/sales', payload)
      onSaved(response.data)
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos registrar la venta.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    paymentLines,
    ownerOptions,
    ownerSearch,
    ownersLoading,
    paymentDiff,
    electronicEnabled,
    canAssignOwner,
    saving,
    formError,
    addPayment,
    removePayment,
    save
  }
}
