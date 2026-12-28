import type {
  Product,
  ProductCategory,
  ProductKind,
  ProductStore,
  ProductUnit,
  ProductUpdate,
  SelectOption,
  TaxType
} from '~/types/api'
import {
  productCategoryOptions,
  productKindOptions,
  productUnitOptions,
  taxTypeOptions
} from '~/utils/catalog'
import { formatCurrencyInput, formatStockInput, parseCurrencyInput } from '~/utils/format'

export interface ProductForm {
  sku: string
  name: string
  description: string
  kind: ProductKind
  category: ProductCategory
  unit: ProductUnit
  purchase_price: string
  sale_price: string
  tax_type: TaxType
  tax_rate: string
  track_stock: boolean
  current_stock: string
  minimum_stock: string
}

const CATEGORIES_BY_KIND: Record<ProductKind, ProductCategory[]> = {
  producto: ['medicamento', 'alimento', 'accesorio', 'higiene', 'insumo', 'otro'],
  servicio: ['consulta', 'examen', 'procedimiento', 'otro_servicio']
}

const MAX_NAME_LENGTH = 255
const MAX_DESCRIPTION_LENGTH = 2000
const DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/

export const productTaxRateOptions: SelectOption<string>[] = [
  { label: '0 %', value: '0' },
  { label: '5 %', value: '5' },
  { label: '19 %', value: '19' },
  { label: '20 %', value: '20' }
]

export function productCategoryOptionsForKind(kind: ProductKind): SelectOption<ProductCategory>[] {
  const allowed = CATEGORIES_BY_KIND[kind]
  return productCategoryOptions.filter(option => allowed.includes(option.value))
}

export function emptyProductForm(): ProductForm {
  return {
    sku: '',
    name: '',
    description: '',
    kind: 'producto',
    category: 'medicamento',
    unit: 'unidad',
    purchase_price: '',
    sale_price: '',
    tax_type: 'exento',
    tax_rate: '0',
    track_stock: true,
    current_stock: '0',
    minimum_stock: '0'
  }
}

export function productToForm(product: Product): ProductForm {
  return {
    sku: product.sku,
    name: product.name,
    description: product.description ?? '',
    kind: product.kind,
    category: product.category,
    unit: product.unit,
    purchase_price: formatCurrencyInput(product.purchase_price),
    sale_price: formatCurrencyInput(product.sale_price),
    tax_type: product.tax_type,
    tax_rate: String(product.tax_rate),
    track_stock: product.track_stock,
    current_stock: formatStockInput(product.current_stock),
    minimum_stock: formatStockInput(product.minimum_stock)
  }
}

function optionalText(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function sameUpperText(left: string, right: string): boolean {
  return left.trim().toUpperCase() === right.trim().toUpperCase()
}

export function sameDecimal(left: string, right: string): boolean {
  const leftNumber = Number(left)
  const rightNumber = Number(right)
  return Number.isFinite(leftNumber) && Number.isFinite(rightNumber) && leftNumber === rightNumber
}

export function sameMoney(left: number | null, right: number | null): boolean {
  if (left === null || right === null) return left === right
  return Math.abs(left - right) < 0.005
}

export function validPrice(value: string, required: boolean, label: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) {
    return required ? `${label} es obligatorio.` : null
  }
  const parsed = parseCurrencyInput(trimmed)
  if (parsed === null) return `${label} no es válido. Usa máximo 2 decimales.`
  if (parsed < 0) return `${label} no puede ser negativo.`
  return null
}

export function normalizeStock(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

export function validStock(value: unknown, label: string): string | null {
  const trimmed = normalizeStock(value)
  if (!trimmed) return `${label} es obligatorio.`
  if (!DECIMAL_PATTERN.test(trimmed)) {
    return `${label} debe ser un número mayor o igual a 0 con máximo 2 decimales.`
  }
  return null
}

export function validateProductForm(form: ProductForm, editing = false): string | null {
  if (!productKindOptions.some(option => option.value === form.kind)) {
    return 'Selecciona un tipo de producto válido.'
  }
  if (!CATEGORIES_BY_KIND[form.kind].includes(form.category)) {
    return form.kind === 'servicio'
      ? 'Selecciona una categoría de servicio válida.'
      : 'Selecciona una categoría de producto válida.'
  }
  if (!productUnitOptions.some(option => option.value === form.unit)) {
    return 'Selecciona una unidad válida.'
  }
  if (!taxTypeOptions.some(option => option.value === form.tax_type)) {
    return 'Selecciona un tipo de IVA válido.'
  }

  if (!form.sku.trim()) return 'El código de barras es obligatorio.'
  if (form.sku.trim().length > MAX_NAME_LENGTH) {
    return `El código de barras no puede superar los ${MAX_NAME_LENGTH} caracteres.`
  }
  if (!form.name.trim()) return 'El nombre es obligatorio.'
  if (form.name.trim().length > MAX_NAME_LENGTH) {
    return `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`
  }
  if (form.description.trim().length > MAX_DESCRIPTION_LENGTH) {
    return `La descripción no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres.`
  }

  if (form.kind === 'producto') {
    if (!editing) {
      const purchaseError = validPrice(form.purchase_price, true, 'El precio de compra')
      if (purchaseError) return purchaseError
      if (form.track_stock) {
        const currentError = validStock(form.current_stock, 'El stock actual')
        if (currentError) return currentError
      }
    }
    if (form.track_stock) {
      const minimumError = validStock(form.minimum_stock, 'El stock mínimo')
      if (minimumError) return minimumError
    }
  } else {
    if (!editing && form.purchase_price.trim()) {
      return 'El precio de compra no aplica para servicios.'
    }
    if (form.track_stock) return 'Los servicios no llevan inventario.'
  }

  if (!editing) {
    const saleError = validPrice(form.sale_price, true, 'El precio de venta')
    if (saleError) return saleError
  }

  if (form.tax_type === 'gravado') {
    if (!productTaxRateOptions.some(option => option.value === form.tax_rate)) {
      return 'Selecciona una tarifa de IVA válida.'
    }
  } else if (form.tax_rate.trim() !== '0') {
    return 'Un producto exento o excluido debe tener IVA 0.'
  }

  return null
}

export function buildProductStorePayload(form: ProductForm): ProductStore {
  const trackStock = form.kind === 'producto' && form.track_stock
  return {
    sku: form.sku.trim(),
    name: form.name.trim(),
    description: optionalText(form.description),
    kind: form.kind,
    category: form.category,
    unit: form.unit,
    purchase_price: form.kind === 'servicio' ? null : parseCurrencyInput(form.purchase_price),
    sale_price: parseCurrencyInput(form.sale_price),
    tax_type: form.tax_type,
    tax_rate: form.tax_type === 'gravado' ? Number(form.tax_rate) : 0,
    track_stock: trackStock,
    current_stock: trackStock ? normalizeStock(form.current_stock) : '0',
    minimum_stock: trackStock ? normalizeStock(form.minimum_stock) : '0'
  }
}

// Construye un PATCH parcial comparando contra el producto original.
export function buildProductUpdatePayload(form: ProductForm, original: Product): ProductUpdate {
  const values = buildProductStorePayload(form)
  const payload: ProductUpdate = {}

  if (!sameUpperText(values.sku, original.sku)) payload.sku = values.sku
  if (!sameUpperText(values.name, original.name)) payload.name = values.name
  if ((values.description ?? '').toUpperCase() !== (original.description ?? '').toUpperCase()) {
    payload.description = values.description
  }
  if (values.kind !== original.kind) payload.kind = values.kind
  if (values.category !== original.category) payload.category = values.category
  if (values.unit !== original.unit) payload.unit = values.unit
  if (!sameMoney(values.purchase_price, original.purchase_price ?? null)) {
    payload.purchase_price = values.purchase_price
  }
  if (!sameMoney(values.sale_price, original.sale_price ?? null)) {
    payload.sale_price = values.sale_price
  }
  if (values.tax_type !== original.tax_type) payload.tax_type = values.tax_type
  if (values.tax_rate !== original.tax_rate) payload.tax_rate = values.tax_rate
  if (values.track_stock !== original.track_stock) payload.track_stock = values.track_stock

  if (values.kind === 'producto' && values.track_stock) {
    if (!sameDecimal(values.current_stock, original.current_stock)) {
      payload.current_stock = values.current_stock
    }
    if (!sameDecimal(values.minimum_stock, original.minimum_stock)) {
      payload.minimum_stock = values.minimum_stock
    }
  }

  return payload
}
