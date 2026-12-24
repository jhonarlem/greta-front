import type { ProductCategory, ProductKind, Paginated, Product } from '~/types/api'
import { productCategoryOptionsForKind } from '~/utils/product'

interface UseProductsListOptions {
  initialLowStock?: boolean
}

export async function useProductsList(options: UseProductsListOptions = {}) {
  const api = useApi()
  const page = ref(1)
  const searchInput = ref('')
  const search = useDebouncedRef(searchInput)
  const kindFilter = ref<ProductKind | undefined>()
  const categoryFilter = ref<ProductCategory | undefined>()
  const activeFilter = ref<boolean | undefined>()
  const lowStock = ref(Boolean(options.initialLowStock))

  watch(kindFilter, (kind) => {
    if (!kind || !categoryFilter.value) return
    const allowed = productCategoryOptionsForKind(kind)
    if (!allowed.some(option => option.value === categoryFilter.value)) {
      categoryFilter.value = undefined
    }
  })

  watch([search, kindFilter, categoryFilter, activeFilter, lowStock], () => {
    page.value = 1
  })

  const hasFilters = computed(() => Boolean(
    search.value
    || kindFilter.value
    || categoryFilter.value
    || activeFilter.value !== undefined
    || lowStock.value
  ))

  const { data, pending, error, refresh } = await useAsyncData(
    'products-list',
    () => {
      const query: Record<string, unknown> = { page: page.value }
      if (search.value) query.search = search.value
      if (kindFilter.value) query.kind = kindFilter.value
      if (categoryFilter.value) query.category = categoryFilter.value
      if (activeFilter.value !== undefined) query.active = activeFilter.value
      if (lowStock.value) query.low_stock = true
      return api.get<Paginated<Product>>('/products', query)
    },
    { watch: [page, search, kindFilter, categoryFilter, activeFilter, lowStock] }
  )

  return {
    page,
    searchInput,
    kindFilter,
    categoryFilter,
    activeFilter,
    lowStock,
    hasFilters,
    data,
    pending,
    error,
    refresh
  }
}
