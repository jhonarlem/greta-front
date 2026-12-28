<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Sale, SaleItem } from '~/types/api'
import { formatCurrency, formatQuantity } from '~/utils/format'

defineProps<{
  sale: Sale
}>()

const numericColumn = { class: { th: 'text-right', td: 'text-right' } }

const columns: TableColumn<SaleItem>[] = [
  { accessorKey: 'description', header: 'Descripción' },
  { accessorKey: 'quantity', header: 'Cantidad', meta: numericColumn },
  { accessorKey: 'unit_price', header: 'Precio', meta: numericColumn },
  { accessorKey: 'discount', header: 'Descuento', meta: numericColumn },
  { accessorKey: 'total', header: 'Total', meta: numericColumn }
]
</script>

<template>
  <HistoryDetailSection
    title="Ítems"
    icon="i-lucide-package"
    color="info"
    flush
  >
    <UTable
      :data="sale.items"
      :columns="columns"
      :ui="{
        td: 'text-toned',
        separator: 'bg-(--ui-border)'
      }"
    >
      <template #description-cell="{ row }">
        <div class="min-w-0">
          <p class="text-sm font-semibold text-highlighted">
            {{ row.original.description }}
          </p>
          <p class="font-mono text-xs text-toned">
            {{ row.original.sku || row.original.product_name }}
          </p>
          <p
            v-if="Number(row.original.returned_quantity) > 0"
            class="text-xs text-error"
          >
            Devuelto: {{ formatQuantity(row.original.returned_quantity) }}
          </p>
        </div>
      </template>
      <template #quantity-cell="{ row }">
        <span class="whitespace-nowrap font-mono text-sm tabular-nums text-toned">{{ formatQuantity(row.original.quantity) }}</span>
      </template>
      <template #unit_price-cell="{ row }">
        <span class="whitespace-nowrap font-mono text-sm tabular-nums text-toned">{{ formatCurrency(row.original.unit_price) }}</span>
      </template>
      <template #discount-cell="{ row }">
        <span class="whitespace-nowrap font-mono text-sm tabular-nums text-toned">{{ formatCurrency(row.original.discount) }}</span>
      </template>
      <template #total-cell="{ row }">
        <span class="whitespace-nowrap font-mono text-sm font-semibold tabular-nums text-highlighted">{{ formatCurrency(row.original.total) }}</span>
      </template>
    </UTable>
  </HistoryDetailSection>
</template>
