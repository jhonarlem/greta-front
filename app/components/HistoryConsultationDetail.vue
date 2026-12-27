<script setup lang="ts">
import type { Consultation } from '~/types/api'

const props = defineProps<{
  consultation: Consultation
}>()

const consultationInfo = computed(() => {
  const current = props.consultation
  return [
    { label: 'Fecha', value: formatDateTime(current.consulted_at) },
    { label: 'Veterinario', value: current.veterinarian_name },
    { label: 'Propietario', value: current.owner_name },
    { label: 'Total', value: formatCurrency(current.total) }
  ]
})

const vitalSigns = computed(() => {
  const current = props.consultation
  return [
    {
      label: 'Peso',
      value: current.weight_kg ? `${formatQuantity(current.weight_kg)} kg` : '—',
      icon: 'i-lucide-scale',
      iconClass: 'bg-primary/10 text-primary'
    },
    {
      label: 'Temperatura',
      value: current.temperature_c ? `${formatQuantity(current.temperature_c)} °C` : '—',
      icon: 'i-lucide-thermometer',
      iconClass: 'bg-warning/10 text-warning'
    },
    {
      label: 'Frec. cardíaca',
      value: current.heart_rate ? `${current.heart_rate} lpm` : '—',
      icon: 'i-lucide-heart-pulse',
      iconClass: 'bg-error/10 text-error'
    },
    {
      label: 'Frec. respiratoria',
      value: current.respiratory_rate ? `${current.respiratory_rate} rpm` : '—',
      icon: 'i-lucide-wind',
      iconClass: 'bg-info/10 text-info'
    }
  ]
})
</script>

<template>
  <div class="space-y-4">
    <HistoryDetailSection
      title="Resumen de la consulta"
      icon="i-lucide-clipboard-list"
      color="primary"
    >
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DetailField
          v-for="field in consultationInfo"
          :key="field.label"
          :label="field.label"
          :value="field.value"
        />
      </div>
    </HistoryDetailSection>

    <div class="grid gap-3 sm:grid-cols-4">
      <div
        v-for="field in vitalSigns"
        :key="field.label"
        class="rounded-xl border border-default bg-elevated/20 p-4"
      >
        <div class="flex items-center gap-2">
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-lg"
            :class="field.iconClass"
          >
            <UIcon
              :name="field.icon"
              class="size-4"
            />
          </span>
          <p class="text-xs font-medium uppercase tracking-wide text-toned">
            {{ field.label }}
          </p>
        </div>
        <p class="mt-3 text-lg font-bold text-highlighted">
          {{ field.value }}
        </p>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <HistoryDetailSection
        title="Motivo y síntomas"
        icon="i-lucide-clipboard-list"
        color="primary"
      >
        <div class="space-y-4">
          <DetailField
            label="Motivo"
            :value="consultation.reason"
          />
          <DetailField
            label="Síntomas"
            :value="consultation.symptoms || 'Sin registrar'"
          />
        </div>
      </HistoryDetailSection>

      <HistoryDetailSection
        title="Diagnóstico y tratamiento"
        icon="i-lucide-stethoscope"
        color="success"
      >
        <div class="space-y-4">
          <DetailField
            label="Diagnóstico"
            :value="consultation.diagnosis"
          />
          <DetailField
            label="Tratamiento"
            :value="consultation.treatment || 'Sin registrar'"
          />
        </div>
      </HistoryDetailSection>
    </div>

    <HistoryDetailSection
      v-if="consultation.observations"
      title="Observaciones"
      icon="i-lucide-notebook-pen"
      color="warning"
    >
      <p class="text-sm text-highlighted">
        {{ consultation.observations }}
      </p>
    </HistoryDetailSection>

    <HistoryDetailSection
      title="Productos y servicios"
      icon="i-lucide-package"
      color="info"
      flush
    >
      <template #actions>
        <UBadge
          :label="formatCurrency(consultation.total)"
          color="info"
          variant="subtle"
        />
      </template>

      <p
        v-if="!consultation.products?.length"
        class="p-4 text-sm text-toned"
      >
        Sin productos registrados.
      </p>

      <HistoryProductsTable
        v-else
        :products="consultation.products"
      />
    </HistoryDetailSection>

    <HistoryDetailSection
      v-if="consultation.preventive_treatments?.length"
      title="Tratamientos preventivos"
      icon="i-lucide-syringe"
      color="success"
      flush
    >
      <HistoryPreventivesTable :treatments="consultation.preventive_treatments" />
    </HistoryDetailSection>
  </div>
</template>
