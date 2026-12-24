import type { Ref } from 'vue'
import type { Product, ProductKind, TaxType } from '~/types/api'
import {
  buildProductStorePayload,
  buildProductUpdatePayload,
  emptyProductForm,
  productCategoryOptionsForKind,
  productTaxRateOptions,
  productToForm,
  validateProductForm
} from '~/utils/product'

interface UseProductFormOptions {
  open: Ref<boolean>
  product: () => Product | null
  onSaved: (message: string) => void
}

export function useProductForm(options: UseProductFormOptions) {
  const { open, product, onSaved } = options
  const api = useApi()
  const apiError = useApiError()
  const toast = useToast()

  const form = reactive(emptyProductForm())
  const saving = ref(false)
  const formError = ref('')

  const editing = computed(() => Boolean(product()))
  const categoryOptions = computed(() => productCategoryOptionsForKind(form.kind))
  const taxRateOptions = computed(() => {
    const options = [...productTaxRateOptions]
    if (form.tax_rate && !options.some(option => option.value === form.tax_rate)) {
      options.push({ label: form.tax_rate, value: form.tax_rate })
    }
    return options
  })
  const isProduct = computed(() => form.kind === 'producto')
  const isService = computed(() => form.kind === 'servicio')

  const kind = computed<ProductKind>({
    get: () => form.kind,
    set: (value) => {
      if (value === form.kind) return
      form.kind = value
      const options = productCategoryOptionsForKind(value)
      if (!options.some(option => option.value === form.category)) {
        form.category = options[0]?.value ?? 'otro'
      }
      if (value === 'servicio') {
        form.purchase_price = ''
        form.track_stock = false
        if (form.unit === 'unidad') form.unit = 'sesion'
      } else {
        form.track_stock = true
        if (form.unit === 'sesion') form.unit = 'unidad'
      }
    }
  })

  const taxType = computed<TaxType>({
    get: () => form.tax_type,
    set: (value) => {
      if (value === form.tax_type) return
      form.tax_type = value
      if (value === 'gravado') {
        if (Number(form.tax_rate) === 0) form.tax_rate = '19'
      } else {
        form.tax_rate = '0'
      }
    }
  })

  watch(open, (isOpen) => {
    if (!isOpen) return
    formError.value = ''
    const current = product()
    Object.assign(form, current ? productToForm(current) : emptyProductForm())
  }, { immediate: true })

  async function save() {
    formError.value = ''
    const validationError = validateProductForm(form, editing.value)
    if (validationError) {
      formError.value = validationError
      return
    }

    const current = product()
    const payload = current ? buildProductUpdatePayload(form, current) : null
    if (current && payload && !Object.keys(payload).length) {
      toast.add({
        title: 'Sin cambios',
        description: 'No hay campos modificados por guardar.',
        color: 'neutral',
        icon: 'i-lucide-info'
      })
      return
    }

    saving.value = true
    try {
      if (current && payload) {
        await api.patch(`/products/${current.id}`, payload)
        onSaved('Producto actualizado')
      } else {
        await api.post('/products', buildProductStorePayload(form))
        onSaved('Producto creado')
      }
      open.value = false
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos guardar el producto.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    saving,
    formError,
    editing,
    categoryOptions,
    taxRateOptions,
    isProduct,
    isService,
    kind,
    taxType,
    save
  }
}
