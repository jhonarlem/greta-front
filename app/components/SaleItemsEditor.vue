<script setup lang="ts">
import type { Product } from '~/types/api'
import type { SaleItemLine } from '~/utils/sale'
import { normalizeSaleNumber, saleLineTotal } from '~/utils/sale'
import { formatCurrency, formatQuantity } from '~/utils/format'

defineProps<{
  products: Record<string, Product>
}>()

const lines = defineModel<SaleItemLine[]>('lines', { required: true })

function removeLine(index: number) {
  lines.value.splice(index, 1)
}
</script>

<template>
  <div>
    <p class="text-sm font-semibold text-highlighted">
      Productos agregados
    </p>

    <div
      v-if="!lines.length"
      class="mt-2 rounded-lg border border-dashed border-default px-4 py-4 text-sm text-toned"
    >
      Todavía no hay productos. Busca uno arriba para agregarlo automáticamente.
    </div>

    <div
      v-for="(line, index) in lines"
      :key="line.product_id"
      class="mt-2 grid gap-3 rounded-xl border border-default p-3 sm:grid-cols-[minmax(0,1fr)_120px_130px_120px_auto] sm:items-end"
    >
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-highlighted">
          {{ products[line.product_id]?.name || 'Producto' }}
        </p>
        <p class="font-mono text-xs tabular-nums text-toned">
          {{ formatCurrency(products[line.product_id]?.sale_price) }}
        </p>
      </div>

      <UFormField
        label="Cantidad"
        :name="`sale_quantity_${index}`"
        required
      >
        <UInput
          :model-value="line.quantity"
          type="number"
          min="0.01"
          step="0.01"
          class="w-full"
          :ui="{ base: 'text-right font-mono tabular-nums' }"
          @update:model-value="value => line.quantity = normalizeSaleNumber(value)"
        />
      </UFormField>

      <UFormField
        label="Descuento"
        :name="`sale_discount_${index}`"
      >
        <CurrencyInput v-model="line.discount" />
      </UFormField>

      <UFormField label="Total">
        <p class="py-2 text-right font-mono text-sm font-semibold tabular-nums text-highlighted">
          {{ formatCurrency(saleLineTotal(line, products[line.product_id])) }}
        </p>
      </UFormField>

      <UButton
        icon="i-lucide-trash-2"
        color="error"
        variant="ghost"
        class="justify-self-end sm:mb-0.5"
        :aria-label="`Quitar ${products[line.product_id]?.name || `producto ${index + 1}`}`"
        @click="removeLine(index)"
      />
    </div>

    <p
      v-if="lines.length"
      class="mt-3 text-right text-xs text-toned"
    >
      Cantidad total de ítems:
      <span class="font-mono font-semibold tabular-nums text-highlighted">
        {{ formatQuantity(lines.reduce((sum, line) => sum + (Number(line.quantity) || 0), 0)) }}
      </span>
    </p>
  </div>
</template>
