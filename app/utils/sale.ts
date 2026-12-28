import type { PaymentMethod, Product, Sale, SelectOption, SaleStatus, User } from '~/types/api'
import { formatCurrency, parseCurrencyInput } from '~/utils/format'

export const MAX_SALE_ITEMS = 50
export const MAX_SALE_PAYMENTS = 20
export const SALE_DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/

const MAX_REFERENCE_LENGTH = 255
const MAX_NOTES_LENGTH = 250
const PAYMENT_METHODS: PaymentMethod[] = ['efectivo', 'transferencia', 'tarjeta', 'nequi', 'daviplata', 'otro']

export const saleStatusOptions: SelectOption<SaleStatus>[] = [
  { label: 'Pagada', value: 'pagado' },
  { label: 'Anulada', value: 'anulado' }
]

export interface SaleFormState {
  owner_id: string
  is_electronic: boolean
  notes: string
}

export interface SaleItemLine {
  product_id: string
  quantity: string
  discount: string
}

export interface SalePaymentLine {
  method: PaymentMethod
  amount: string
  received: string
  reference: string
}

export interface SaleStorePayload {
  owner_id?: string
  is_electronic: boolean
  notes: string | null
  items: { product_id: string, quantity: string, discount: number }[]
  payments: { method: PaymentMethod, amount: number, received?: number, reference?: string }[]
}

interface SaleValidationOptions {
  electronicEnabled: boolean
}

interface SalePayloadOptions {
  includeOwner: boolean
}

export function normalizeSaleNumber(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

export function roundSaleMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function emptySaleForm(): SaleFormState {
  return {
    owner_id: '',
    is_electronic: false,
    notes: ''
  }
}

export function emptySaleItemLine(): SaleItemLine {
  return {
    product_id: '',
    quantity: '1',
    discount: '0'
  }
}

export function emptySalePaymentLine(): SalePaymentLine {
  return {
    method: 'efectivo',
    amount: '0',
    received: '0',
    reference: ''
  }
}

export function saleLineTotal(line: SaleItemLine, product: Product | undefined): number {
  if (!product || product.sale_price === null) return 0
  const quantity = Number(normalizeSaleNumber(line.quantity)) || 0
  const discount = parseCurrencyInput(line.discount) ?? 0
  const gross = roundSaleMoney(quantity * product.sale_price)
  return roundSaleMoney(Math.max(gross - discount, 0))
}

export function saleTotal(lines: SaleItemLine[], products: Record<string, Product>): number {
  return roundSaleMoney(lines.reduce(
    (sum, line) => sum + saleLineTotal(line, products[line.product_id]),
    0
  ))
}

export function salePaymentSum(payments: SalePaymentLine[]): number {
  return roundSaleMoney(payments.reduce(
    (sum, payment) => sum + (parseCurrencyInput(payment.amount) ?? 0),
    0
  ))
}

export function salePaymentDifference(total: number, payments: SalePaymentLine[]): number {
  return roundSaleMoney(total - salePaymentSum(payments))
}

function sameSaleMoney(left: number, right: number): boolean {
  return Math.abs(left - right) < 0.005
}

function optionalText(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function validateSaleForm(
  form: SaleFormState,
  lines: SaleItemLine[],
  payments: SalePaymentLine[],
  products: Record<string, Product>,
  total: number,
  options: SaleValidationOptions
): string | null {
  const activeLines = lines.filter(line => line.product_id.trim())
  if (!activeLines.length) return 'Agrega al menos un producto o servicio a la venta.'
  if (activeLines.length > MAX_SALE_ITEMS) {
    return `No puedes agregar más de ${MAX_SALE_ITEMS} productos o servicios.`
  }

  for (const [index, line] of activeLines.entries()) {
    const prefix = `Producto ${index + 1}: `
    const product = products[line.product_id]
    if (!product) return `${prefix}selecciona un producto válido.`
    if (product.sale_price === null) {
      return `${prefix}el producto no tiene precio de venta configurado.`
    }

    const quantity = normalizeSaleNumber(line.quantity)
    if (!quantity) return `${prefix}indica la cantidad.`
    if (!SALE_DECIMAL_PATTERN.test(quantity) || Number(quantity) < 0.01) {
      return `${prefix}la cantidad debe ser mayor a 0 con máximo 2 decimales.`
    }

    const discountText = line.discount.trim()
    const discount = discountText ? parseCurrencyInput(line.discount) : 0
    if (discount === null || discount < 0) {
      return `${prefix}el descuento debe ser un número mayor o igual a 0 con máximo 2 decimales.`
    }
    const gross = roundSaleMoney(Number(quantity) * product.sale_price)
    if (discount > gross) {
      return `${prefix}el descuento no puede superar el valor de la línea.`
    }
  }

  if (!payments.length) return 'Agrega al menos un pago.'
  if (payments.length > MAX_SALE_PAYMENTS) {
    return `No puedes agregar más de ${MAX_SALE_PAYMENTS} pagos.`
  }

  for (const [index, payment] of payments.entries()) {
    const prefix = `Pago ${index + 1}: `
    if (!PAYMENT_METHODS.includes(payment.method)) {
      return `${prefix}selecciona un método de pago válido.`
    }

    const amount = parseCurrencyInput(payment.amount)
    if (amount === null || amount < 0.01) {
      return `${prefix}indica un monto mayor a 0 con máximo 2 decimales.`
    }
    if (amount > total) {
      return payment.method === 'transferencia'
        ? `${prefix}el valor de la transferencia no puede ser mayor al valor de la venta.`
        : `${prefix}el valor del pago no puede ser mayor al valor de la venta.`
    }

    if (payment.method === 'efectivo') {
      const received = parseCurrencyInput(payment.received)
      if (received === null || received < 0) {
        return `${prefix}indica el efectivo recibido con máximo 2 decimales.`
      }
      if (received < amount) {
        return `${prefix}el efectivo recibido debe ser mayor o igual al monto del pago.`
      }
    }

    const reference = payment.reference.trim()
    if (payment.method === 'transferencia' && !reference) {
      return `${prefix}la referencia es obligatoria para transferencia.`
    }
    if (reference.length > MAX_REFERENCE_LENGTH) {
      return `${prefix}la referencia no puede superar los ${MAX_REFERENCE_LENGTH} caracteres.`
    }
  }

  const paymentSum = salePaymentSum(payments)
  if (!sameSaleMoney(paymentSum, total)) {
    const difference = roundSaleMoney(total - paymentSum)
    if (difference > 0) {
      return `El pago es menor al total de la venta. Faltan ${formatCurrency(difference)} por pagar.`
    }
    return `La suma de los pagos supera el total de la venta por ${formatCurrency(Math.abs(difference))}.`
  }
  if (form.is_electronic && !options.electronicEnabled) {
    return 'La facturación electrónica está deshabilitada en la configuración de la clínica.'
  }
  if (form.notes.trim().length > MAX_NOTES_LENGTH) {
    return `Las notas no pueden superar los ${MAX_NOTES_LENGTH} caracteres.`
  }

  return null
}

export function buildSaleStorePayload(
  form: SaleFormState,
  lines: SaleItemLine[],
  payments: SalePaymentLine[],
  options: SalePayloadOptions
): SaleStorePayload {
  const payload: SaleStorePayload = {
    is_electronic: form.is_electronic,
    notes: optionalText(form.notes),
    items: lines
      .filter(line => line.product_id.trim())
      .map(line => ({
        product_id: line.product_id.trim(),
        quantity: normalizeSaleNumber(line.quantity),
        discount: parseCurrencyInput(line.discount) ?? 0
      })),
    payments: payments.map((payment) => {
      const item: SaleStorePayload['payments'][number] = {
        method: payment.method,
        amount: parseCurrencyInput(payment.amount) ?? 0
      }
      if (payment.method === 'efectivo') {
        item.received = parseCurrencyInput(payment.received) ?? 0
      }
      const reference = payment.reference.trim()
      if (reference) item.reference = reference
      return item
    })
  }

  if (options.includeOwner && form.owner_id.trim()) {
    payload.owner_id = form.owner_id.trim()
  }

  return payload
}

export function canReturnSale(sale: Sale | null | undefined, user: User | null | undefined): boolean {
  if (!sale || !user || sale.status !== 'pagado') return false
  if (!sale.items?.some(item => Number(item.returnable_quantity) > 0)) return false
  if (user.role === 'admin') return true
  return user.role === 'veterinario' && sale.issued_by_user_id === user.id
}

export function canVoidSale(sale: Sale | null | undefined, user: User | null | undefined): boolean {
  if (!sale || !user) return false
  return user.role === 'admin' && sale.status === 'pagado' && !sale.returns?.length
}
