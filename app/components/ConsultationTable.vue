<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Consultation } from '~/types/api'

defineProps<{
  consultations: Consultation[]
  loading: boolean
  hasFilters: boolean
  canManage: boolean
}>()

const emit = defineEmits<{
  create: []
}>()

const columns: TableColumn<Consultation>[] = [
  { accessorKey: 'consulted_at', header: 'Fecha' },
  { accessorKey: 'pet_name', header: 'Mascota' },
  { accessorKey: 'veterinarian_name', header: 'Veterinario' },
  { accessorKey: 'diagnosis', header: 'Diagnóstico' },
  {
    accessorKey: 'total',
    header: 'Total',
    meta: { class: { th: 'text-right', td: 'text-right' } }
  },
  {
    id: 'actions',
    header: 'Acciones',
    meta: { class: { th: 'text-right', td: 'text-right' } }
  }
]
</script>

<template>
  <UTable
    :data="consultations"
    :columns="columns"
    :loading="loading"
    :ui="{ separator: 'bg-(--ui-border)' }"
  >
    <template #consulted_at-cell="{ row }">
      <span class="text-sm text-toned">{{ formatDateTime(row.original.consulted_at) }}</span>
    </template>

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

    <template #veterinarian_name-cell="{ row }">
      <span class="text-sm text-toned">{{ row.original.veterinarian_name }}</span>
    </template>

    <template #diagnosis-cell="{ row }">
      <span
        class="block max-w-[32ch] truncate text-sm text-toned"
        :title="row.original.diagnosis"
      >
        {{ row.original.diagnosis }}
      </span>
    </template>

    <template #total-cell="{ row }">
      <span class="font-mono text-sm font-semibold tabular-nums text-highlighted">
        {{ formatCurrency(row.original.total) }}
      </span>
    </template>

    <template #actions-cell="{ row }">
      <div class="flex justify-end">
        <UButton
          :to="`/consultas/${row.original.id}`"
          icon="i-lucide-eye"
          color="primary"
          variant="ghost"
          size="xs"
          :aria-label="`Ver consulta de ${row.original.pet_name}`"
        />
      </div>
    </template>

    <template #empty>
      <EmptyState
        icon="i-lucide-stethoscope"
        title="No hay consultas"
        :description="hasFilters
          ? 'No encontramos consultas con esos filtros.'
          : 'Las consultas registradas durante las atenciones aparecerán aquí.'"
      >
        <UButton
          v-if="canManage && !hasFilters"
          label="Nueva consulta"
          icon="i-lucide-plus"
          color="primary"
          size="sm"
          @click="emit('create')"
        />
      </EmptyState>
    </template>
  </UTable>
</template>
