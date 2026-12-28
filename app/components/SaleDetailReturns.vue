<script setup lang="ts">
import type { Sale } from '~/types/api'
import { formatCurrency, formatDate } from '~/utils/format'

defineProps<{
  sale: Sale
}>()
</script>

<template>
  <HistoryDetailSection
    v-if="sale.returns?.length"
    title="Devoluciones"
    icon="i-lucide-undo-2"
    color="error"
  >
    <div class="space-y-3">
      <div
        v-for="item in sale.returns"
        :key="item.id"
        class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"
      >
        <div class="min-w-0">
          <NuxtLink
            :to="`/devoluciones/${item.id}`"
            class="font-mono text-sm font-semibold text-primary hover:underline"
          >
            {{ item.consecutive_number }}
          </NuxtLink>
          <p class="font-mono text-xs tabular-nums text-toned">
            {{ formatDate(item.created_at) }}
          </p>
        </div>
        <p class="whitespace-nowrap text-right font-mono text-sm font-semibold tabular-nums text-error">
          {{ formatCurrency(item.refund_total) }}
        </p>
      </div>
    </div>
  </HistoryDetailSection>
</template>
