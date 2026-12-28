<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { ConsultationPreventiveTreatment } from '~/types/api'
import { preventiveTypeColor, preventiveTypeLabel } from '~/utils/catalog'
import { formatDate } from '~/utils/format'

defineProps<{
  treatments: ConsultationPreventiveTreatment[]
}>()

const columns: TableColumn<ConsultationPreventiveTreatment>[] = [
  { accessorKey: 'biological_name', header: 'Biológico' },
  { accessorKey: 'type', header: 'Tipo' },
  { id: 'lot', header: 'Lote' },
  { accessorKey: 'application_date', header: 'Aplicación' },
  { accessorKey: 'next_dose_date', header: 'Próxima dosis' }
]

function preventiveDetails(treatment: ConsultationPreventiveTreatment): string {
  return [treatment.product_name, treatment.laboratory].filter(Boolean).join(' · ')
}
</script>

<template>
  <UTable
    :data="treatments"
    :columns="columns"
    :ui="{
      td: 'text-toned',
      separator: 'bg-(--ui-border)'
    }"
  >
    <template #biological_name-cell="{ row }">
      <div>
        <p class="text-sm font-semibold text-highlighted">
          {{ row.original.biological_name }}
        </p>
        <p
          v-if="preventiveDetails(row.original)"
          class="text-xs text-toned"
        >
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

    <template #lot-cell="{ row }">
      <div>
        <p class="text-sm text-toned">
          <span
            v-if="row.original.lot"
            class="font-mono"
          >{{ row.original.lot }}</span>
          <span v-else>—</span>
        </p>
        <p
          v-if="row.original.lot_expiration_date"
          class="text-xs text-toned"
        >
          Vence: <span class="font-mono tabular-nums">{{ formatDate(row.original.lot_expiration_date) }}</span>
        </p>
      </div>
    </template>

    <template #application_date-cell="{ row }">
      <span class="font-mono text-sm tabular-nums text-toned">{{ formatDate(row.original.application_date) }}</span>
    </template>

    <template #next_dose_date-cell="{ row }">
      <span
        v-if="row.original.next_dose_date"
        class="font-mono text-sm tabular-nums text-toned"
      >
        {{ formatDate(row.original.next_dose_date) }}
      </span>
      <span
        v-else
        class="text-sm text-toned"
      >
        Sin programar
      </span>
    </template>
  </UTable>
</template>
