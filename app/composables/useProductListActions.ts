import type { Product } from '~/types/api'

interface UseProductListActionsOptions {
  onChanged: () => Promise<void>
}

export function useProductListActions(options: UseProductListActionsOptions) {
  const { onChanged } = options
  const auth = useAuthStore()
  const api = useApi()
  const apiError = useApiError()
  const toast = useToast()

  function notifySuccess(title: string) {
    toast.add({ title, color: 'success', icon: 'i-lucide-circle-check' })
  }

  function notifyError(title: string, err: unknown) {
    toast.add({
      title,
      description: apiError.message(err),
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
  }

  const canManage = computed(() => auth.isAdmin)
  const formOpen = ref(false)
  const editing = ref<Product | null>(null)

  function openCreate() {
    if (!canManage.value) return
    editing.value = null
    formOpen.value = true
  }

  function openEdit(product: Product) {
    if (!canManage.value) return
    editing.value = product
    formOpen.value = true
  }

  async function handleSaved(message: string) {
    notifySuccess(message)
    await onChanged()
  }

  const pricesOpen = ref(false)
  const pricesProduct = ref<Product | null>(null)

  function openPrices(product: Product) {
    if (!canManage.value) return
    pricesProduct.value = product
    pricesOpen.value = true
  }

  const stockOpen = ref(false)
  const stockProduct = ref<Product | null>(null)

  function openStock(product: Product) {
    if (!canManage.value || !product.track_stock) return
    stockProduct.value = product
    stockOpen.value = true
  }

  const deactivateOpen = ref(false)
  const deactivateTarget = ref<Product | null>(null)
  const deactivating = ref(false)

  function askDeactivate(product: Product) {
    if (!canManage.value || !product.is_active) return
    deactivateTarget.value = product
    deactivateOpen.value = true
  }

  async function confirmDeactivate() {
    if (!deactivateTarget.value) return
    deactivating.value = true
    try {
      await api.delete(`/products/${deactivateTarget.value.id}`)
      notifySuccess('Producto desactivado')
      deactivateOpen.value = false
      await onChanged()
    } catch (err) {
      notifyError('No se pudo desactivar', err)
    } finally {
      deactivating.value = false
    }
  }

  const activateOpen = ref(false)
  const activateTarget = ref<Product | null>(null)
  const activating = ref(false)

  function askActivate(product: Product) {
    if (!canManage.value || product.is_active) return
    activateTarget.value = product
    activateOpen.value = true
  }

  async function confirmActivate() {
    if (!activateTarget.value) return
    activating.value = true
    try {
      await api.patch(`/products/${activateTarget.value.id}`, { is_active: true })
      notifySuccess('Producto activado')
      activateOpen.value = false
      await onChanged()
    } catch (err) {
      notifyError('No se pudo activar', err)
    } finally {
      activating.value = false
    }
  }

  const deactivateDescription = computed(() =>
    `${deactivateTarget.value?.name ?? 'El producto'} dejará de aparecer como disponible en las ventas.`)

  const activateDescription = computed(() =>
    `${activateTarget.value?.name ?? 'El producto'} volverá a estar disponible en el catálogo y las ventas.`)

  return {
    canManage,
    formOpen,
    editing,
    openCreate,
    openEdit,
    handleSaved,
    pricesOpen,
    pricesProduct,
    openPrices,
    stockOpen,
    stockProduct,
    openStock,
    deactivateOpen,
    deactivating,
    askDeactivate,
    confirmDeactivate,
    deactivateDescription,
    activateOpen,
    activating,
    askActivate,
    confirmActivate,
    activateDescription
  }
}
