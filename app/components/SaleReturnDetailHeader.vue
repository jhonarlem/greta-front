<script setup lang="ts">
import type { SaleReturn } from '~/types/api'
import { formatCurrency, formatDateTime } from '~/utils/format'

defineProps<{
  saleReturn: SaleReturn
}>()
</script>

<template>
  <UCard :ui="{ body: 'p-5 sm:p-6' }">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex min-w-0 items-start gap-4">
        <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning">
          <UIcon
            name="i-lucide-undo-2"
            class="size-6"
          />
        </span>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="font-mono text-2xl font-bold tracking-tight text-highlighted">
              {{ saleReturn.consecutive_number }}
            </h1>
            <UBadge
              :label="saleReturn.is_electronic ? 'Nota crédito electrónica' : 'Devolución POS'"
              :color="saleReturn.is_electronic ? 'info' : 'primary'"
              variant="subtle"
            />
          </div>
          <p class="mt-1 text-sm text-toned">
            {{ formatDateTime(saleReturn.created_at) }} · Procesada por {{ saleReturn.processed_by_name }}
          </p>
          <p class="mt-1 text-sm text-toned">
            Motivo: <span class="font-medium text-highlighted">{{ saleReturn.reason }}</span>
          </p>
          <p class="mt-1 text-sm text-toned">
            Venta asociada:
            <NuxtLink
              :to="`/ventas/${saleReturn.sale_id}`"
              class="font-mono font-medium text-primary hover:underline"
            >
              {{ saleReturn.sale_consecutive_number }}
            </NuxtLink>
          </p>
        </div>
      </div>
      <div class="shrink-0 text-left sm:text-right">
        <p class="text-xs font-medium uppercase tracking-wide text-toned">
          Reembolso
        </p>
        <p class="whitespace-nowrap font-mono text-3xl font-bold tracking-tight tabular-nums text-highlighted">
          {{ formatCurrency(saleReturn.refund_total) }}
        </p>
        <p class="mt-1 text-xs text-toned">
          Método: {{ saleReturn.refund_method }}
        </p>
      </div>
    </div>
  </UCard>
</template>
