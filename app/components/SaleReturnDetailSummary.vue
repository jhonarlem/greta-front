<script setup lang="ts">
import type { SaleReturn } from '~/types/api'
import { formatCurrency } from '~/utils/format'

defineProps<{
  saleReturn: SaleReturn
}>()
</script>

<template>
  <HistoryDetailSection
    title="Totales"
    icon="i-lucide-calculator"
    color="success"
  >
    <dl class="space-y-2 text-sm">
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
        <dt class="text-toned">
          Subtotal
        </dt>
        <dd class="whitespace-nowrap text-right font-mono tabular-nums text-highlighted">
          {{ formatCurrency(saleReturn.refund_subtotal) }}
        </dd>
      </div>
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
        <dt class="text-toned">
          Descuentos
        </dt>
        <dd class="whitespace-nowrap text-right font-mono tabular-nums text-highlighted">
          {{ formatCurrency(saleReturn.refund_discount_total) }}
        </dd>
      </div>
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
        <dt class="text-toned">
          IVA
        </dt>
        <dd class="whitespace-nowrap text-right font-mono tabular-nums text-highlighted">
          {{ formatCurrency(saleReturn.refund_tax_total) }}
        </dd>
      </div>
      <USeparator />
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 text-base">
        <dt class="font-semibold text-highlighted">
          Total reembolsado
        </dt>
        <dd class="whitespace-nowrap text-right font-mono font-bold tabular-nums text-highlighted">
          {{ formatCurrency(saleReturn.refund_total) }}
        </dd>
      </div>
    </dl>
  </HistoryDetailSection>
</template>
