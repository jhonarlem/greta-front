<script setup lang="ts">
import type { Sale } from '~/types/api'
import { paymentMethodLabel } from '~/utils/catalog'
import { formatCurrency } from '~/utils/format'

defineProps<{
  sale: Sale
}>()
</script>

<template>
  <HistoryDetailSection
    title="Pagos"
    icon="i-lucide-wallet"
    color="warning"
  >
    <div class="space-y-3">
      <div
        v-for="payment in sale.payments"
        :key="payment.id"
        class="space-y-2 rounded-lg border border-default p-3"
      >
        <div class="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div class="min-w-0">
            <p class="text-sm font-semibold text-highlighted">
              {{ paymentMethodLabel(payment.method) }}
            </p>
            <p
              v-if="payment.reference"
              class="break-all font-mono text-xs text-toned"
            >
              Ref. {{ payment.reference }}
            </p>
          </div>
          <p class="whitespace-nowrap text-right font-mono text-sm font-semibold tabular-nums text-highlighted">
            {{ formatCurrency(payment.amount) }}
          </p>
        </div>

        <div
          v-if="payment.received !== null"
          class="flex flex-wrap gap-x-4 gap-y-1 border-t border-default pt-2 text-xs"
        >
          <span class="text-toned">
            Recibido:
            <span class="whitespace-nowrap font-mono font-medium tabular-nums text-highlighted">
              {{ formatCurrency(payment.received) }}
            </span>
          </span>
          <span
            v-if="payment.change !== null"
            class="text-toned"
          >
            Cambio:
            <span class="whitespace-nowrap font-mono font-medium tabular-nums text-highlighted">
              {{ formatCurrency(payment.change) }}
            </span>
          </span>
        </div>
      </div>
    </div>
  </HistoryDetailSection>
</template>
