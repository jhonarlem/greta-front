<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { PreventiveAlert } from '~/types/api'
import {
  preventiveStatusColor,
  preventiveStatusLabel,
  preventiveTypeColor,
  preventiveTypeLabel
} from '~/utils/catalog'
import { formatDate } from '~/utils/format'
import { preventiveNextDoseHint } from '~/utils/preventive-treatment'

defineProps<{
  alerts: PreventiveAlert[]
  loading: boolean
}>()

const emit = defineEmits<{
  view: [alert: PreventiveAlert]
}>()

const columns: TableColumn<PreventiveAlert>[] = [
  { accessorKey: 'pet_name', header: 'Mascota' },
  { accessorKey: 'biological_name', header: 'Biológico' },
  { accessorKey: 'type', header: 'Tipo' },
  { accessorKey: 'next_dose_date', header: 'Próxima dosis' },
  { accessorKey: 'status', header: 'Estado' },
  {
    id: 'actions',
    header: 'Acciones',
    meta: { class: { th: 'text-right', td: 'text-right' } }
  }
]
</script>

<template>
  <UTable
    :data="alerts"
    :columns="columns"
    :loading="loading"
    :ui="{
      td: 'text-toned',
      separator: 'bg-(--ui-border)'
    }"
  >
    <template #pet_name-cell="{ row }">
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-highlighted">
          {{ row.original.pet_name }}
        </p>
        <p class="truncate text-xs text-toned">
          {{ row.original.owner_name }}
        </p>
      </div>
    </template>

    <template #biological_name-cell="{ row }">
      <div>
        <p class="text-sm font-semibold text-highlighted">
          {{ row.original.biological_name }}
        </p>
        <p
          v-if="row.original.laboratory"
          class="text-xs text-toned"
        >
          {{ row.original.laboratory }}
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

    <template #next_dose_date-cell="{ row }">
      <div>
        <p class="font-mono text-sm tabular-nums text-highlighted">
          {{ row.original.next_dose_date ? formatDate(row.original.next_dose_date) : '—' }}
        </p>
        <p
          v-if="row.original.days_until_next_dose !== null"
          class="text-xs text-toned"
        >
          {{ preventiveNextDoseHint(row.original.days_until_next_dose) }}
        </p>
      </div>
    </template>

    <template #status-cell="{ row }">
      <UBadge
        :label="preventiveStatusLabel(row.original.status)"
        :color="preventiveStatusColor(row.original.status)"
        variant="subtle"
      />
    </template>

    <template #actions-cell="{ row }">
      <div class="flex justify-end">
        <UButton
          icon="i-lucide-eye"
          color="primary"
          variant="ghost"
          size="xs"
          :aria-label="`Ver tratamiento de ${row.original.pet_name}`"
          @click="emit('view', row.original)"
        />
      </div>
    </template>

    <template #empty>
      <EmptyState
        icon="i-lucide-bell-off"
        title="Sin alertas"
        description="No hay dosis por vencer en este rango de días."
      />
    </template>
  </UTable>
</template>
