import type { Paginated, Product, SelectOption } from '~/types/api'
import { formatCurrency } from '~/utils/format'

interface UseConsultationProductsOptions {
  selectedIds?: () => string[]
}

function productLabel(product: Product): string {
  return product.sale_price === null
    ? product.name
    : `${product.name} · ${formatCurrency(product.sale_price)}`
}

export function useConsultationProducts(options: UseConsultationProductsOptions = {}) {
  const api = useApi()
  const resultOptions = ref<SelectOption<string>[]>([])
  const knownOptions = ref<Record<string, SelectOption<string>>>({})
  const productsLoading = ref(false)
  let requestId = 0

  const productOptions = computed(() => {
    const merged = [...resultOptions.value]
    for (const id of options.selectedIds?.() ?? []) {
      if (!id || merged.some(option => option.value === id)) continue
      const known = knownOptions.value[id]
      if (known) merged.unshift(known)
    }
    return merged
  })

  function remember(optionList: SelectOption<string>[]) {
    const next = { ...knownOptions.value }
    for (const option of optionList) next[option.value] = option
    knownOptions.value = next
  }

  async function loadProducts(searchTerm = '') {
    const currentRequest = ++requestId
    productsLoading.value = true
    try {
      const query: Record<string, unknown> = { page: 1, active: true }
      if (searchTerm.trim()) query.search = searchTerm.trim()
      const response = await api.get<Paginated<Product>>('/products', query)
      if (currentRequest !== requestId) return
      const mapped = response.data.map(product => ({
        label: productLabel(product),
        value: product.id
      }))
      resultOptions.value = mapped
      remember(mapped)
    } catch {
      if (currentRequest !== requestId) return
      resultOptions.value = []
    } finally {
      if (currentRequest === requestId) productsLoading.value = false
    }
  }

  return {
    productOptions,
    productsLoading,
    loadProducts
  }
}
