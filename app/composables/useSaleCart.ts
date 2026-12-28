import type { Product } from '~/types/api'
import type { SaleItemLine } from '~/utils/sale'
import { normalizeSaleNumber, roundSaleMoney, saleTotal } from '~/utils/sale'
import { formatCurrencyInput, parseCurrencyInput } from '~/utils/format'

const CART_STORAGE_KEY = 'greta:sale-cart'

function normalizeStoredMoney(value: unknown): string {
  const text = typeof value === 'string' ? value : String(value ?? '')
  const parsed = parseCurrencyInput(text)
  if (parsed !== null) return formatCurrencyInput(parsed)
  const numeric = Number(text)
  return Number.isFinite(numeric) ? formatCurrencyInput(numeric) : '0'
}

interface StoredSaleCart {
  lines?: Partial<SaleItemLine>[]
  products?: Product[]
}

export function useSaleCart() {
  const itemLines = ref<SaleItemLine[]>([])
  const productSearch = ref('')

  const {
    productOptions,
    productMap,
    productsLoading,
    loadProducts,
    hydrateProducts
  } = useSaleProducts({
    selectedIds: () => itemLines.value.map(line => line.product_id).filter(Boolean)
  })

  const productSearchDebounced = useDebouncedRef(productSearch, 300)

  watch(productSearchDebounced, (value) => {
    void loadProducts(value)
  })

  function restoreCart() {
    if (!import.meta.client) return
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY)
      if (!raw) return
      const stored = JSON.parse(raw) as StoredSaleCart
      if (!Array.isArray(stored.lines)) return
      const storedProducts = Array.isArray(stored.products)
        ? stored.products.filter(product => product && typeof product.id === 'string' && typeof product.name === 'string')
        : []
      hydrateProducts(storedProducts)
      itemLines.value = stored.lines
        .filter(line => line && typeof line.product_id === 'string' && line.product_id)
        .map(line => ({
          product_id: line.product_id!,
          quantity: normalizeSaleNumber(line.quantity) || '1',
          discount: normalizeStoredMoney(line.discount)
        }))
    } catch {
      localStorage.removeItem(CART_STORAGE_KEY)
    }
  }

  function persistCart() {
    if (!import.meta.client) return
    if (!itemLines.value.length) {
      localStorage.removeItem(CART_STORAGE_KEY)
      return
    }
    const products = itemLines.value
      .map(line => productMap.value[line.product_id])
      .filter((product): product is Product => Boolean(product))
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({
      lines: itemLines.value,
      products
    }))
  }

  function clearCart() {
    itemLines.value = []
    if (import.meta.client) localStorage.removeItem(CART_STORAGE_KEY)
  }

  onMounted(() => {
    restoreCart()
    void loadProducts('')
  })

  watch([itemLines, productMap], persistCart, { deep: true })

  const total = computed(() => saleTotal(itemLines.value, productMap.value))

  function addProduct(productId: string) {
    if (!productId) return
    const existing = itemLines.value.find(line => line.product_id === productId)
    if (existing) {
      const quantity = Number(normalizeSaleNumber(existing.quantity)) || 0
      existing.quantity = normalizeSaleNumber(roundSaleMoney(quantity + 1))
      return
    }
    itemLines.value.push({
      product_id: productId,
      quantity: '1',
      discount: '0'
    })
  }

  return {
    itemLines,
    productSearch,
    productOptions,
    productMap,
    productsLoading,
    total,
    addProduct,
    clearCart
  }
}
