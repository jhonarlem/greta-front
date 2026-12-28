<script setup lang="ts">
import type { Sale } from '~/types/api'
import { saleStatusColor, saleStatusLabel } from '~/utils/catalog'
import { formatCurrency, formatDateTime } from '~/utils/format'

defineProps<{
  sale: Sale
  canReturn: boolean
  canVoid: boolean
}>()

const emit = defineEmits<{
  return: []
  void: []
}>()
</script>

<template>
  <UCard :ui="{ body: 'p-5 sm:p-6' }">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex min-w-0 items-start gap-4">
        <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UIcon
            name="i-lucide-receipt-text"
            class="size-6"
          />
        </span>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="font-mono text-2xl font-bold tracking-tight text-highlighted">
              {{ sale.consecutive_number }}
            </h1>
            <UBadge
              :label="saleStatusLabel(sale.status)"
              :color="saleStatusColor(sale.status)"
              variant="subtle"
            />
            <UBadge
              :label="sale.is_electronic ? 'Electrónica' : 'POS'"
              :color="sale.is_electronic ? 'info' : 'primary'"
              variant="subtle"
            />
          </div>
          <p class="mt-1 text-sm text-toned">
            {{ formatDateTime(sale.created_at) }} · Emitida por {{ sale.issued_by_name }}
          </p>
          <p class="mt-1 text-sm text-toned">
            Cliente:
            <span class="font-medium text-highlighted">{{ sale.owner?.name || sale.pet_name || 'Consumidor final' }}</span>
            <span v-if="sale.owner?.document_number">
              · {{ sale.owner.document_type }} {{ sale.owner.document_number }}
            </span>
          </p>
          <p
            v-if="sale.void_reason"
            class="mt-2 text-sm text-error"
          >
            Anulada: {{ sale.void_reason }}
          </p>
        </div>
      </div>
      <div class="flex shrink-0 flex-col items-start gap-2 sm:items-end">
        <div class="text-right">
          <p class="text-xs font-medium uppercase tracking-wide text-toned">
            Total
          </p>
          <p class="whitespace-nowrap font-mono text-3xl font-bold tracking-tight tabular-nums text-highlighted">
            {{ formatCurrency(sale.total) }}
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            v-if="canReturn"
            label="Registrar devolución"
            icon="i-lucide-undo-2"
            color="neutral"
            variant="subtle"
            size="sm"
            @click="emit('return')"
          />
          <UButton
            v-if="canVoid"
            label="Anular venta"
            icon="i-lucide-ban"
            color="error"
            variant="subtle"
            size="sm"
            @click="emit('void')"
          />
        </div>
      </div>
    </div>
  </UCard>
</template>
