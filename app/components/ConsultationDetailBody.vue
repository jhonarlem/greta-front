<script setup lang="ts">
import type { Consultation } from '~/types/api'
import { formatCurrency, formatQuantity } from '~/utils/format'

const props = defineProps<{
  consultation: Consultation
}>()

const vitalSigns = computed(() => {
  const current = props.consultation
  return [
    {
      label: 'Peso',
      value: current.weight_kg ? formatQuantity(current.weight_kg) : null,
      unit: 'kg',
      icon: 'i-lucide-scale',
      iconClass: 'bg-primary/10 text-primary'
    },
    {
      label: 'Temperatura',
      value: current.temperature_c ? formatQuantity(current.temperature_c) : null,
      unit: '°C',
      icon: 'i-lucide-thermometer',
      iconClass: 'bg-warning/10 text-warning'
    },
    {
      label: 'Frec. cardíaca',
      value: current.heart_rate ? String(current.heart_rate) : null,
      unit: 'lpm',
      icon: 'i-lucide-heart-pulse',
      iconClass: 'bg-error/10 text-error'
    },
    {
      label: 'Frec. respiratoria',
      value: current.respiratory_rate ? String(current.respiratory_rate) : null,
      unit: 'rpm',
      icon: 'i-lucide-wind',
      iconClass: 'bg-info/10 text-info'
    }
  ]
})
</script>

<template>
  <div class="space-y-4">
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <UCard
        v-for="field in vitalSigns"
        :key="field.label"
        :ui="{ body: 'p-4' }"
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
          <template v-if="field.value !== null">
            <span class="font-mono tabular-nums">{{ field.value }}</span>
            <span class="ms-1">{{ field.unit }}</span>
          </template>
          <template v-else>
            —
          </template>
        </p>
      </UCard>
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
      <p class="whitespace-pre-line text-sm text-highlighted">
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
          color="primary"
          variant="subtle"
          :ui="{ label: 'font-mono tabular-nums' }"
        />
      </template>

      <EmptyState
        v-if="!consultation.products?.length"
        icon="i-lucide-package-open"
        title="Sin productos"
        description="Esta consulta no usó productos ni servicios."
      />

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
      <ConsultationPreventivesTable :treatments="consultation.preventive_treatments" />
    </HistoryDetailSection>
  </div>
</template>
