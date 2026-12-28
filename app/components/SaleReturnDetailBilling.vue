<script setup lang="ts">
import type { SaleReturn } from '~/types/api'
import { electronicStatusColor, electronicStatusLabel } from '~/utils/catalog'

defineProps<{
  saleReturn: SaleReturn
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
        :label="electronicStatusLabel(saleReturn.electronic_status)"
        :color="electronicStatusColor(saleReturn.electronic_status)"
        variant="subtle"
      />
    </template>

    <div class="space-y-3 text-sm">
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
        <span class="text-toned">Modalidad</span>
        <span class="text-right font-medium text-highlighted">
          {{ saleReturn.is_electronic ? 'Nota crédito electrónica' : 'POS' }}
        </span>
      </div>
      <div
        v-if="saleReturn.electronic_number"
        class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3"
      >
        <span class="text-toned">Número</span>
        <span class="break-all text-right font-mono text-xs text-highlighted">{{ saleReturn.electronic_number }}</span>
      </div>
      <div
        v-if="saleReturn.reference_code"
        class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3"
      >
        <span class="text-toned">Referencia</span>
        <span class="break-all text-right font-mono text-xs text-highlighted">{{ saleReturn.reference_code }}</span>
      </div>
      <div v-if="saleReturn.cufe">
        <p class="text-toned">
          CUFE
        </p>
        <p class="mt-1 break-all font-mono text-[11px] leading-relaxed text-highlighted">
          {{ saleReturn.cufe }}
        </p>
      </div>
      <div v-if="saleReturn.bill_number">
        <p class="text-toned">
          Factura
        </p>
        <p class="mt-1 break-all font-mono text-highlighted">
          {{ saleReturn.bill_number }}
        </p>
      </div>

      <UAlert
        v-if="saleReturn.electronic_error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="saleReturn.electronic_error"
      />

      <UButton
        v-if="saleReturn.public_url"
        :to="saleReturn.public_url"
        target="_blank"
        label="Ver documento"
        icon="i-lucide-external-link"
        color="neutral"
        variant="subtle"
        size="sm"
        block
      />
    </div>
  </HistoryDetailSection>
</template>
