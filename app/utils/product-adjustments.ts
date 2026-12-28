import type { Product, ProductKind, ProductUpdate } from '~/types/api'
import { formatCurrencyInput, parseCurrencyInput } from '~/utils/format'
import {
  normalizeStock,
  sameDecimal,
  sameMoney,
  validPrice,
  validStock
} from '~/utils/product'

export interface ProductPricesForm {
  purchase_price: string
  sale_price: string
}

export const emptyProductPricesForm = (): ProductPricesForm => ({
  purchase_price: '',
  sale_price: ''
})

export function productToPricesForm(product: Product): ProductPricesForm {
  return {
    purchase_price: formatCurrencyInput(product.purchase_price),
    sale_price: formatCurrencyInput(product.sale_price)
  }
}

export function validateProductPricesForm(form: ProductPricesForm, kind: ProductKind): string | null {
  if (kind === 'producto') {
    const purchaseError = validPrice(form.purchase_price, true, 'El precio de compra')
    if (purchaseError) return purchaseError
  }
  return validPrice(form.sale_price, true, 'El precio de venta')
}

// Construye un PATCH parcial con los precios que cambiaron.
export function buildProductPricesUpdate(form: ProductPricesForm, product: Product): ProductUpdate {
  const payload: ProductUpdate = {}

  if (product.kind === 'producto') {
    const purchasePrice = parseCurrencyInput(form.purchase_price)
    if (!sameMoney(purchasePrice, product.purchase_price ?? null)) {
      payload.purchase_price = purchasePrice
    }
  }

  const salePrice = parseCurrencyInput(form.sale_price)
  if (!sameMoney(salePrice, product.sale_price ?? null)) {
    payload.sale_price = salePrice
  }

  return payload
}

export function validateProductStockForm(value: unknown): string | null {
  return validStock(value, 'El stock actual')
}

export function buildProductStockUpdate(value: unknown, product: Product): ProductUpdate {
  const payload: ProductUpdate = {}
  const currentStock = normalizeStock(value)
  if (!sameDecimal(currentStock, product.current_stock)) {
    payload.current_stock = currentStock
  }
  return payload
}
