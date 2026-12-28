<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { PreventiveTreatment } from '~/types/api'
import { preventiveTypeColor, preventiveTypeLabel } from '~/utils/catalog'
import { formatDate } from '~/utils/format'

defineProps<{
  treatments: PreventiveTreatment[]
  loading: boolean
  hasFilters: boolean
  canManage: boolean
}>()

const emit = defineEmits<{
  create: []
  view: [treatment: PreventiveTreatment]
}>()

const columns: TableColumn<PreventiveTreatment>[] = [
  { accessorKey: 'pet_name', header: 'Mascota' },
  { accessorKey: 'biological_name', header: 'Biológico' },
  { accessorKey: 'type', header: 'Tipo' },
  { id: 'lot', header: 'Lote' },
  { accessorKey: 'application_date', header: 'Aplicación' },
  { accessorKey: 'next_dose_date', header: 'Próxima dosis' },
  { accessorKey: 'veterinarian_name', header: 'Veterinario' },
  {
    id: 'actions',
    header: 'Acciones',
    meta: { class: { th: 'text-right', td: 'text-right' } }
  }
]

function treatmentDetails(treatment: PreventiveTreatment): string {
  return [treatment.product_name, treatment.laboratory].filter(Boolean).join(' · ')
}
</script>

<template>
  <UTable
    :data="treatments"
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
          v-if="treatmentDetails(row.original)"
          class="text-xs text-toned"
        >
          {{ treatmentDetails(row.original) }}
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

    <template #veterinarian_name-cell="{ row }">
      <span class="text-sm text-toned">{{ row.original.veterinarian_name }}</span>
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
        icon="i-lucide-syringe"
        title="No hay tratamientos"
        :description="hasFilters
          ? 'No encontramos tratamientos con esos filtros.'
          : 'Registra vacunas y desparasitaciones para llevar el control.'"
      >
        <UButton
          v-if="canManage && !hasFilters"
          label="Nuevo tratamiento"
          icon="i-lucide-plus"
          color="primary"
          size="sm"
          @click="emit('create')"
        />
      </EmptyState>
    </template>
  </UTable>
</template>
