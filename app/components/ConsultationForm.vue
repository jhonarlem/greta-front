<script setup lang="ts">
import type { Consultation } from '~/types/api'
import { useConsultationForm } from '~/composables/useConsultationForm'
import { normalizeConsultationText } from '~/utils/consultation'

const props = defineProps<{
  presetPetId?: string
}>()

const emit = defineEmits<{
  saved: [consultation: Consultation]
}>()

const {
  form,
  lines,
  preventiveLines,
  productSearches,
  preventiveProductSearches,
  petOptions,
  petSearch,
  petsLoading,
  vetOptions,
  vetsLoading,
  productOptions,
  productsLoading,
  saving,
  formError,
  canAssignVeterinarian,
  searchProducts,
  save
} = useConsultationForm({
  presetPetId: () => props.presetPetId,
  onSaved: consultation => emit('saved', consultation)
})
</script>

<template>
  <UCard :ui="{ body: 'p-5 sm:p-6' }">
    <form
      class="space-y-5"
      @submit.prevent="save"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField
          label="Mascota"
          name="pet_id"
          required
        >
          <USelectMenu
            v-model="form.pet_id"
            v-model:search-term="petSearch"
            :items="petOptions"
            :loading="petsLoading"
            value-key="value"
            ignore-filter
            icon="i-lucide-paw-print"
            :placeholder="petsLoading ? 'Cargando mascotas...' : 'Busca una mascota...'"
            :search-input="{ placeholder: 'Buscar mascota...', icon: 'i-lucide-search' }"
            class="w-full"
          />
        </UFormField>

        <UFormField
          v-if="canAssignVeterinarian"
          label="Veterinario"
          name="veterinarian_id"
          required
        >
          <USelect
            v-model="form.veterinarian_id"
            :items="vetOptions"
            :loading="vetsLoading"
            icon="i-lucide-stethoscope"
            placeholder="Selecciona un veterinario"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Motivo"
          name="reason"
          required
          class="sm:col-span-2"
        >
          <UInput
            v-model="form.reason"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Peso (kg)"
          name="weight_kg"
        >
          <UInput
            :model-value="form.weight_kg"
            type="number"
            min="0.01"
            step="0.01"
            class="w-full"
            :ui="{ base: 'font-mono tabular-nums' }"
            @update:model-value="value => form.weight_kg = normalizeConsultationText(value)"
          />
        </UFormField>

        <UFormField
          label="Temperatura (°C)"
          name="temperature_c"
        >
          <UInput
            :model-value="form.temperature_c"
            type="number"
            min="0.01"
            step="0.01"
            class="w-full"
            :ui="{ base: 'font-mono tabular-nums' }"
            @update:model-value="value => form.temperature_c = normalizeConsultationText(value)"
          />
        </UFormField>

        <UFormField
          label="Frecuencia cardíaca (lpm)"
          name="heart_rate"
        >
          <UInput
            :model-value="form.heart_rate"
            type="number"
            min="1"
            step="1"
            class="w-full"
            :ui="{ base: 'font-mono tabular-nums' }"
            @update:model-value="value => form.heart_rate = normalizeConsultationText(value)"
          />
        </UFormField>

        <UFormField
          label="Frecuencia respiratoria (rpm)"
          name="respiratory_rate"
        >
          <UInput
            :model-value="form.respiratory_rate"
            type="number"
            min="1"
            step="1"
            class="w-full"
            :ui="{ base: 'font-mono tabular-nums' }"
            @update:model-value="value => form.respiratory_rate = normalizeConsultationText(value)"
          />
        </UFormField>

        <UFormField
          label="Síntomas"
          name="symptoms"
          class="sm:col-span-2"
        >
          <UTextarea
            v-model="form.symptoms"
            :rows="2"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Diagnóstico"
          name="diagnosis"
          required
          class="sm:col-span-2"
        >
          <UTextarea
            v-model="form.diagnosis"
            :rows="3"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Tratamiento"
          name="treatment"
          class="sm:col-span-2"
        >
          <UTextarea
            v-model="form.treatment"
            :rows="2"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Observaciones"
          name="observations"
          class="sm:col-span-2"
        >
          <UTextarea
            v-model="form.observations"
            :rows="2"
            class="w-full"
          />
        </UFormField>
      </div>

      <ConsultationProductsEditor
        v-model:lines="lines"
        v-model:searches="productSearches"
        :options="productOptions"
        :loading="productsLoading"
        @search="searchProducts"
      />

      <ConsultationPreventivesEditor
        v-model:lines="preventiveLines"
        v-model:searches="preventiveProductSearches"
        :options="productOptions"
        :loading="productsLoading"
        @search="searchProducts"
      />

      <UAlert
        v-if="formError"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="formError"
      />

      <div class="flex flex-col-reverse gap-2 border-t border-default pt-4 sm:flex-row sm:justify-end">
        <UButton
          to="/consultas"
          label="Cancelar"
          icon="i-lucide-x"
          color="neutral"
          variant="subtle"
        />
        <UButton
          type="submit"
          label="Registrar consulta"
          icon="i-lucide-save"
          color="primary"
          :loading="saving"
        />
      </div>
    </form>
  </UCard>
</template>
