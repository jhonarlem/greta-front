import type { Ref } from 'vue'
import type { Product } from '~/types/api'
import { formatStockInput } from '~/utils/format'
import {
  buildProductStockUpdate,
  validateProductStockForm
} from '~/utils/product-adjustments'

interface UseProductStockFormOptions {
  open: Ref<boolean>
  product: () => Product | null
  onSaved: (message: string) => void
}

export function useProductStockForm(options: UseProductStockFormOptions) {
  const { open, product, onSaved } = options
  const api = useApi()
  const apiError = useApiError()
  const toast = useToast()

  const form = reactive({
    current_stock: ''
  })
  const saving = ref(false)
  const formError = ref('')

  watch(open, (isOpen) => {
    if (!isOpen) return
    formError.value = ''
    form.current_stock = formatStockInput(product()?.current_stock ?? '')
  }, { immediate: true })

  async function save() {
    formError.value = ''
    const current = product()
    if (!current) return
    if (!current.track_stock) {
      formError.value = 'Este producto no controla inventario.'
      return
    }

    const validationError = validateProductStockForm(form.current_stock)
    if (validationError) {
      formError.value = validationError
      return
    }

    const payload = buildProductStockUpdate(form.current_stock, current)
    if (!Object.keys(payload).length) {
      toast.add({
        title: 'Sin cambios',
        description: 'El stock actual no cambió.',
        color: 'neutral',
        icon: 'i-lucide-info'
      })
      return
    }

    saving.value = true
    try {
      await api.patch(`/products/${current.id}`, payload)
      onSaved('Inventario actualizado')
      open.value = false
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos actualizar el inventario.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    saving,
    formError,
    save
  }
}
