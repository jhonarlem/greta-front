<script setup lang="ts">
import type { Sale } from '~/types/api'
import { formatCurrency } from '~/utils/format'

defineProps<{
  sale: Sale
}>()
</script>

<template>
  <HistoryDetailSection
    title="Resumen"
    icon="i-lucide-calculator"
    color="success"
  >
    <dl class="space-y-2 text-sm">
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
        <dt class="text-toned">
          Subtotal
        </dt>
        <dd class="whitespace-nowrap text-right font-mono tabular-nums text-highlighted">
          {{ formatCurrency(sale.subtotal) }}
        </dd>
      </div>
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
        <dt class="text-toned">
          Descuentos
        </dt>
        <dd class="whitespace-nowrap text-right font-mono tabular-nums text-highlighted">
          {{ formatCurrency(sale.discount_total) }}
        </dd>
      </div>
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
        <dt class="text-toned">
          IVA
        </dt>
        <dd class="whitespace-nowrap text-right font-mono tabular-nums text-highlighted">
          {{ formatCurrency(sale.tax_total) }}
        </dd>
      </div>
      <USeparator />
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 text-base">
        <dt class="font-semibold text-highlighted">
          Total
        </dt>
        <dd class="whitespace-nowrap text-right font-mono font-bold tabular-nums text-highlighted">
          {{ formatCurrency(sale.total) }}
        </dd>
      </div>
      <div
        v-if="sale.refunded_total > 0"
        class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 text-error"
      >
        <dt>Devuelto</dt>
        <dd class="whitespace-nowrap text-right font-mono font-semibold tabular-nums">
          {{ formatCurrency(sale.refunded_total) }}
        </dd>
      </div>
    </dl>
  </HistoryDetailSection>
</template>
