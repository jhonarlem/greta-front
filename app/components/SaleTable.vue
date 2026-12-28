<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Sale } from '~/types/api'
import {
  electronicStatusColor,
  electronicStatusLabel,
  salePaymentTypeLabel,
  saleStatusColor,
  saleStatusLabel
} from '~/utils/catalog'
import { formatCurrency, formatDateTime } from '~/utils/format'

defineProps<{
  sales: Sale[]
  loading: boolean
  hasFilters: boolean
  canManage: boolean
}>()

const emit = defineEmits<{
  create: []
}>()

const columns: TableColumn<Sale>[] = [
  { accessorKey: 'consecutive_number', header: 'Venta' },
  { id: 'customer', header: 'Cliente' },
  {
    accessorKey: 'total',
    header: 'Total',
    meta: { class: { th: 'text-right', td: 'text-right' } }
  },
  { accessorKey: 'payment_type', header: 'Pago' },
  { accessorKey: 'status', header: 'Estado' },
  {
    id: 'actions',
    header: 'Acciones',
    meta: { class: { th: 'text-right', td: 'text-right' } }
  }
]
</script>

<template>
  <UTable
    :data="sales"
    :columns="columns"
    :loading="loading"
    :ui="{
      td: 'text-toned',
      separator: 'bg-(--ui-border)'
    }"
  >
    <template #consecutive_number-cell="{ row }">
      <div>
        <p class="font-mono text-sm font-semibold text-highlighted">
          {{ row.original.consecutive_number }}
        </p>
        <p class="font-mono text-xs tabular-nums text-toned">
          {{ formatDateTime(row.original.created_at) }}
        </p>
        <UBadge
          :label="row.original.is_electronic ? electronicStatusLabel(row.original.electronic_status) : 'POS'"
          :color="row.original.is_electronic ? electronicStatusColor(row.original.electronic_status) : 'info'"
          variant="subtle"
          size="sm"
          class="mt-1"
        />
      </div>
    </template>

    <template #customer-cell="{ row }">
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-highlighted">
          {{ row.original.owner?.name || row.original.pet_name || 'Consumidor final' }}
        </p>
        <p class="truncate text-xs text-toned">
          {{ row.original.issued_by_name }}
        </p>
      </div>
    </template>

    <template #total-cell="{ row }">
      <div>
        <p class="font-mono text-sm font-semibold tabular-nums text-highlighted">
          {{ formatCurrency(row.original.total) }}
        </p>
        <p
          v-if="row.original.refunded_total > 0"
          class="font-mono text-xs tabular-nums text-error"
        >
          Devuelto: {{ formatCurrency(row.original.refunded_total) }}
        </p>
      </div>
    </template>

    <template #payment_type-cell="{ row }">
      <UBadge
        :label="salePaymentTypeLabel(row.original.payment_type)"
        color="info"
        variant="subtle"
      />
    </template>

    <template #status-cell="{ row }">
      <UBadge
        :label="saleStatusLabel(row.original.status)"
        :color="saleStatusColor(row.original.status)"
        variant="subtle"
      />
    </template>

    <template #actions-cell="{ row }">
      <div class="flex justify-end">
        <UButton
          :to="`/ventas/${row.original.id}`"
          icon="i-lucide-eye"
          color="primary"
          variant="ghost"
          size="xs"
          :aria-label="`Ver venta ${row.original.consecutive_number}`"
        />
      </div>
    </template>

    <template #empty>
      <EmptyState
        icon="i-lucide-receipt-text"
        title="No hay ventas"
        :description="hasFilters
          ? 'No encontramos ventas con esos filtros.'
          : 'Registra la primera venta de la clínica.'"
      >
        <UButton
          v-if="canManage && !hasFilters"
          label="Registrar venta"
          icon="i-lucide-plus"
          color="primary"
          size="sm"
          @click="emit('create')"
        />
      </EmptyState>
    </template>
  </UTable>
</template>
