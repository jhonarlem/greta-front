<script setup lang="ts">
import type { PreventiveStatus, PreventiveTreatment } from '~/types/api'

const props = defineProps<{
  treatment: PreventiveTreatment
  status?: PreventiveStatus | null
}>()

const patientFields = computed(() => {
  const current = props.treatment
  return [
    { label: 'Mascota', value: current.pet_name },
    { label: 'Propietario', value: current.owner_name },
    { label: 'Veterinario', value: current.veterinarian_name },
    { label: 'Producto', value: current.product_name || 'Sin producto' }
  ]
})

const biologicalFields = computed(() => {
  const current = props.treatment
  return [
    { label: 'Biológico', value: current.biological_name },
    { label: 'Laboratorio', value: current.laboratory || 'Sin registrar' },
    { label: 'Lote', value: current.lot || 'Sin registrar' },
    {
      label: 'Vencimiento del lote',
      value: current.lot_expiration_date ? formatDate(current.lot_expiration_date) : 'Sin registrar'
    }
  ]
})

const applicationFields = computed(() => {
  const current = props.treatment
  return [
    { label: 'Fecha de aplicación', value: formatDate(current.application_date) },
    {
      label: 'Próxima dosis',
      value: current.next_dose_date ? formatDate(current.next_dose_date) : 'Sin programar'
    },
    { label: 'Dosis aplicada', value: current.administered_dose || 'Sin registrar' }
  ]
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-start gap-3 rounded-xl border border-default bg-elevated/30 p-4">
      <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <UIcon
          name="i-lucide-syringe"
          class="size-5"
        />
      </span>
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge
            :label="preventiveTypeLabel(treatment.type)"
            :color="preventiveTypeColor(treatment.type)"
            variant="subtle"
          />
          <UBadge
            v-if="status"
            :label="preventiveStatusLabel(status)"
            :color="preventiveStatusColor(status)"
            variant="subtle"
          />
        </div>
        <h3 class="mt-2 text-base font-semibold text-highlighted">
          {{ treatment.biological_name }}
        </h3>
        <p class="mt-1 text-sm text-toned">
          {{ treatment.pet_name }} · {{ treatment.owner_name }}
        </p>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <HistoryDetailSection
        title="Paciente y responsable"
        icon="i-lucide-paw-print"
        color="primary"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <DetailField
            v-for="field in patientFields"
            :key="field.label"
            :label="field.label"
            :value="field.value"
          />
        </div>
      </HistoryDetailSection>

      <HistoryDetailSection
        title="Biológico y lote"
        icon="i-lucide-syringe"
        :color="preventiveTypeColor(treatment.type)"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <DetailField
            v-for="field in biologicalFields"
            :key="field.label"
            :label="field.label"
            :value="field.value"
          />
        </div>
      </HistoryDetailSection>
    </div>

    <HistoryDetailSection
      title="Aplicación y dosis"
      icon="i-lucide-calendar-check"
      color="info"
    >
      <div class="grid gap-4 sm:grid-cols-3">
        <DetailField
          v-for="field in applicationFields"
          :key="field.label"
          :label="field.label"
          :value="field.value"
        />
      </div>
    </HistoryDetailSection>

    <HistoryDetailSection
      title="Notas"
      icon="i-lucide-notebook-pen"
      color="warning"
    >
      <p class="text-sm text-highlighted">
        {{ treatment.notes || 'Sin registrar' }}
      </p>
    </HistoryDetailSection>
  </div>
</template>
