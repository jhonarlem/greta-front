<script setup lang="ts">
import type { Sale } from '~/types/api'
import { electronicStatusColor, electronicStatusLabel } from '~/utils/catalog'

defineProps<{
  sale: Sale
}>()
</script>

<template>
  <HistoryDetailSection
    title="Facturación"
    icon="i-lucide-file-text"
    color="primary"
  >
    <template #actions>
      <UBadge
        :label="electronicStatusLabel(sale.electronic_status)"
        :color="electronicStatusColor(sale.electronic_status)"
        variant="subtle"
      />
    </template>

    <div class="space-y-3 text-sm">
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
        <span class="text-toned">Modalidad</span>
        <span class="text-right font-medium text-highlighted">
          {{ sale.is_electronic ? 'Factura electrónica' : 'POS' }}
        </span>
      </div>
      <div
        v-if="sale.electronic_number"
        class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3"
      >
        <span class="text-toned">Número</span>
        <span class="break-all text-right font-mono text-xs text-highlighted">{{ sale.electronic_number }}</span>
      </div>
      <div
        v-if="sale.reference_code"
        class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3"
      >
        <span class="text-toned">Referencia</span>
        <span class="break-all text-right font-mono text-xs text-highlighted">{{ sale.reference_code }}</span>
      </div>
      <div v-if="sale.cufe">
        <p class="text-toned">
          CUFE
        </p>
        <p class="mt-1 break-all font-mono text-[11px] leading-relaxed text-highlighted">
          {{ sale.cufe }}
        </p>
      </div>

      <UAlert
        v-if="sale.electronic_error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="sale.electronic_error"
      />

      <UButton
        v-if="sale.public_url"
        :to="sale.public_url"
        target="_blank"
        label="Ver factura"
        icon="i-lucide-external-link"
        color="neutral"
        variant="subtle"
        size="sm"
        block
      />
    </div>
  </HistoryDetailSection>
</template>
