import type { Sale } from '~/types/api'
import {
  SALE_DECIMAL_PATTERN,
  normalizeSaleNumber,
  roundSaleMoney
} from '~/utils/sale'

const MAX_REASON_LENGTH = 500

export interface SaleReturnPayload {
  reason: string
  items: { sale_item_id: string, quantity: string }[]
}

export function emptySaleReturnQuantities(sale: Sale | null): Record<string, string> {
  const quantities: Record<string, string> = {}
  for (const item of sale?.items ?? []) quantities[item.id] = '0'
  return quantities
}

export function saleReturnTotal(
  sale: Sale | null,
  quantities: Record<string, string>
): number {
  if (!sale) return 0
  return roundSaleMoney(sale.items.reduce((sum, item) => {
    const quantityText = normalizeSaleNumber(quantities[item.id] ?? '')
    if (!quantityText || !SALE_DECIMAL_PATTERN.test(quantityText)) return sum
    const quantity = Number(quantityText)
    const returnable = Number(item.returnable_quantity)
    const sold = Number(item.quantity)
    if (!quantity || quantity <= 0 || quantity > returnable || !sold) return sum
    return sum + (item.total / sold) * quantity
  }, 0))
}

export function validateSaleReturnForm(
  sale: Sale | null,
  reason: string,
  quantities: Record<string, string>
): string | null {
  if (!sale) return 'Selecciona una venta.'
  const trimmedReason = reason.trim()
  if (!trimmedReason) return 'El motivo es obligatorio.'
  if (trimmedReason.length > MAX_REASON_LENGTH) {
    return `El motivo no puede superar los ${MAX_REASON_LENGTH} caracteres.`
  }

  let hasItems = false
  for (const item of sale.items) {
    const raw = normalizeSaleNumber(quantities[item.id] ?? '')
    if (!raw || raw === '0') continue
    if (!SALE_DECIMAL_PATTERN.test(raw) || Number(raw) < 0.01) {
      return `La cantidad a devolver de ${item.description} no es válida.`
    }
    if (Number(raw) > Number(item.returnable_quantity)) {
      return `La cantidad a devolver de ${item.description} supera lo pendiente.`
    }
    hasItems = true
  }

  if (!hasItems) return 'Indica al menos una cantidad a devolver.'
  return null
}

export function buildSaleReturnPayload(
  reason: string,
  quantities: Record<string, string>
): SaleReturnPayload {
  return {
    reason: reason.trim(),
    items: Object.entries(quantities)
      .filter(([, quantity]) => Number(normalizeSaleNumber(quantity)) > 0)
      .map(([saleItemId, quantity]) => ({
        sale_item_id: saleItemId,
        quantity: normalizeSaleNumber(quantity)
      }))
  }
}
