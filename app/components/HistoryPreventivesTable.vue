<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { ConsultationPreventiveTreatment } from '~/types/api'

defineProps<{
  treatments: ConsultationPreventiveTreatment[]
}>()

const columns: TableColumn<ConsultationPreventiveTreatment>[] = [
  { accessorKey: 'biological_name', header: 'Biológico' },
  { accessorKey: 'type', header: 'Tipo' },
  { accessorKey: 'application_date', header: 'Aplicación' },
  { accessorKey: 'next_dose_date', header: 'Próxima dosis' }
]

function preventiveDetails(treatment: ConsultationPreventiveTreatment): string {
  return [
    treatment.product_name,
    treatment.laboratory,
    treatment.lot ? `Lote ${treatment.lot}` : null
  ].filter(Boolean).join(' · ')
}
</script>

<template>
  <UTable
    :data="treatments"
    :columns="columns"
    :ui="{ td: 'text-toned' }"
  >
    <template #biological_name-cell="{ row }">
      <div>
        <p class="text-sm font-semibold text-highlighted">
          {{ row.original.biological_name }}
        </p>
        <p class="text-xs text-toned">
          {{ preventiveDetails(row.original) }}
        </p>
      </div>
    </template>
    <template #type-cell="{ row }">
      <UBadge
        :label="preventiveTypeLabel(row.original.type)"
        :color="preventiveTypeColor(row.original.type)"
        variant="subtle"
      />
    </template>
    <template #application_date-cell="{ row }">
      <span class="text-sm text-toned">{{ formatDate(row.original.application_date) }}</span>
    </template>
    <template #next_dose_date-cell="{ row }">
      <span class="text-sm text-toned">
        {{ row.original.next_dose_date ? formatDate(row.original.next_dose_date) : 'Sin programar' }}
      </span>
    </template>
  </UTable>
</template>
