import type { Paginated, Product, SelectOption } from '~/types/api'
import { formatCurrency } from '~/utils/format'

interface UseSaleProductsOptions {
  selectedIds?: () => string[]
}

function productOption(product: Product): SelectOption<string> {
  return {
    label: `${product.name} · ${formatCurrency(product.sale_price)}`,
    value: product.id
  }
}

export function useSaleProducts(options: UseSaleProductsOptions = {}) {
  const api = useApi()
  const resultOptions = ref<SelectOption<string>[]>([])
  const knownOptions = ref<Record<string, SelectOption<string>>>({})
  const knownProducts = ref<Record<string, Product>>({})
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

  function remember(products: Product[]) {
    const nextOptions = { ...knownOptions.value }
    const nextProducts = { ...knownProducts.value }
    for (const product of products) {
      nextOptions[product.id] = productOption(product)
      nextProducts[product.id] = product
    }
    knownOptions.value = nextOptions
    knownProducts.value = nextProducts
  }

  async function loadProducts(searchTerm = '') {
    const currentRequest = ++requestId
    productsLoading.value = true
    try {
      const response = await api.get<Paginated<Product>>('/products', {
        active: true,
        page: 1,
        ...(searchTerm.trim() ? { search: searchTerm.trim() } : {})
      })
      if (currentRequest !== requestId) return
      resultOptions.value = response.data.map(productOption)
      remember(response.data)
    } catch {
      if (currentRequest !== requestId) return
      resultOptions.value = []
    } finally {
      if (currentRequest === requestId) productsLoading.value = false
    }
  }

  function hydrateProducts(products: Product[]) {
    remember(products)
  }

  return {
    productOptions,
    productMap: computed(() => knownProducts.value),
    productsLoading,
    loadProducts,
    hydrateProducts
  }
}
