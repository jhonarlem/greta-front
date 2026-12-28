<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { ConsultationProduct } from '~/types/api'

defineProps<{
  products: ConsultationProduct[]
}>()

const columns: TableColumn<ConsultationProduct>[] = [
  { accessorKey: 'product_name', header: 'Producto' },
  { accessorKey: 'quantity', header: 'Cantidad' },
  { accessorKey: 'unit_price', header: 'Precio' },
  { accessorKey: 'subtotal', header: 'Subtotal' }
]
</script>

<template>
  <UTable
    :data="products"
    :columns="columns"
    :ui="{
      td: 'text-toned',
      separator: 'bg-(--ui-border)'
    }"
  >
    <template #product_name-cell="{ row }">
      <div>
        <p class="text-sm font-semibold text-highlighted">
          {{ row.original.product_name }}
        </p>
        <p
          v-if="row.original.administration_route"
          class="text-xs text-toned"
        >
          {{ row.original.administration_route }}
        </p>
      </div>
    </template>
    <template #quantity-cell="{ row }">
      <span class="font-mono text-sm tabular-nums text-toned">{{ formatQuantity(row.original.quantity) }}</span>
    </template>
    <template #unit_price-cell="{ row }">
      <span class="font-mono text-sm tabular-nums text-toned">{{ formatCurrency(row.original.unit_price) }}</span>
    </template>
    <template #subtotal-cell="{ row }">
      <span class="font-mono text-sm font-semibold tabular-nums text-highlighted">{{ formatCurrency(row.original.subtotal) }}</span>
    </template>
  </UTable>
</template>
