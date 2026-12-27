import type { Ref } from 'vue'
import type { Product } from '~/types/api'
import type { ProductPricesForm } from '~/utils/product-adjustments'
import {
  buildProductPricesUpdate,
  emptyProductPricesForm,
  productToPricesForm,
  validateProductPricesForm
} from '~/utils/product-adjustments'

interface UseProductPricesFormOptions {
  open: Ref<boolean>
  product: () => Product | null
  onSaved: (message: string) => void
}

export function useProductPricesForm(options: UseProductPricesFormOptions) {
  const { open, product, onSaved } = options
  const api = useApi()
  const apiError = useApiError()
  const toast = useToast()

  const form = reactive<ProductPricesForm>(emptyProductPricesForm())
  const saving = ref(false)
  const formError = ref('')

  const isProduct = computed(() => product()?.kind === 'producto')

  watch(open, (isOpen) => {
    if (!isOpen) return
    formError.value = ''
    const current = product()
    Object.assign(form, current ? productToPricesForm(current) : emptyProductPricesForm())
  }, { immediate: true })

  async function save() {
    formError.value = ''
    const current = product()
    if (!current) return

    const validationError = validateProductPricesForm(form, current.kind)
    if (validationError) {
      formError.value = validationError
      return
    }

    const payload = buildProductPricesUpdate(form, current)
    if (!Object.keys(payload).length) {
      toast.add({
        title: 'Sin cambios',
        description: 'No hay precios modificados por guardar.',
        color: 'neutral',
        icon: 'i-lucide-info'
      })
      return
    }

    saving.value = true
    try {
      await api.patch(`/products/${current.id}`, payload)
      onSaved('Precios actualizados')
      open.value = false
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos actualizar los precios.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    saving,
    formError,
    isProduct,
    save
  }
}
