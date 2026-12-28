<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { PetCardTreatment } from '~/types/api'

withDefaults(defineProps<{
  petId: string
  treatments: PetCardTreatment[]
  loading?: boolean
  error?: string
}>(), {
  loading: false,
  error: ''
})

const auth = useAuthStore()

const columns: TableColumn<PetCardTreatment>[] = [
  { accessorKey: 'biological_name', header: 'Biológico' },
  { accessorKey: 'type', header: 'Tipo' },
  { accessorKey: 'application_date', header: 'Aplicación' },
  { accessorKey: 'next_dose_date', header: 'Próxima dosis' },
  { accessorKey: 'status', header: 'Estado' }
]

// Muestra el tiempo restante o transcurrido desde la fecha de la próxima dosis.
function nextDoseHint(days: number): string {
  if (days === 0) return 'Vence hoy'
  if (days < 0) {
    const elapsed = Math.abs(days)
    return `Vencida hace ${elapsed} ${elapsed === 1 ? 'día' : 'días'}`
  }
  return `Faltan ${days} ${days === 1 ? 'día' : 'días'}`
}

function treatmentDetails(treatment: PetCardTreatment): string {
  return [
    treatment.veterinarian_name,
    treatment.laboratory,
    treatment.lot ? `Lote ${treatment.lot}` : null
  ].filter(Boolean).join(' · ')
}
</script>

<template>
  <UCard :ui="{ body: 'p-0 sm:p-0' }">
    <div
      v-if="loading"
      class="space-y-3 p-4 sm:p-6"
    >
      <USkeleton
        v-for="i in 3"
        :key="i"
        class="h-14 w-full"
      />
    </div>

    <div
      v-else-if="error"
      class="p-4 sm:p-6"
    >
      <UAlert
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="error"
      />
    </div>

    <EmptyState
      v-else-if="!treatments.length"
      icon="i-lucide-syringe"
      title="Sin tratamientos preventivos"
      description="Registra vacunas y desparasitaciones para llevar el control de las próximas dosis."
    >
      <UButton
        v-if="auth.canManage"
        :to="`/tratamientos?nueva=1&pet_id=${petId}`"
        label="Registrar tratamiento"
        icon="i-lucide-plus"
        size="sm"
      />
    </EmptyState>

    <UTable
      v-else
      :data="treatments"
      :columns="columns"
    >
      <template #biological_name-cell="{ row }">
        <div>
          <p class="text-sm font-semibold text-highlighted">
            {{ row.original.biological_name }}
          </p>
          <p class="text-xs text-toned">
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

      <template #application_date-cell="{ row }">
        <span class="text-sm text-toned">{{ formatDate(row.original.application_date) }}</span>
      </template>

      <template #next_dose_date-cell="{ row }">
        <div>
          <p class="text-sm text-highlighted">
            {{ row.original.next_dose_date ? formatDate(row.original.next_dose_date) : 'Sin programar' }}
          </p>
          <p
            v-if="row.original.next_dose_date && row.original.days_until_next_dose !== null"
            class="text-xs text-toned"
          >
            {{ nextDoseHint(row.original.days_until_next_dose) }}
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
    </UTable>
  </UCard>
</template>
