<script setup lang="ts">
import type { PreventiveTreatment } from '~/types/api'
import { usePreventiveTreatmentForm } from '~/composables/usePreventiveTreatmentForm'
import { preventiveTypeOptions } from '~/utils/catalog'

const props = defineProps<{
  presetPetId?: string
}>()

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  saved: [treatment: PreventiveTreatment]
}>()

const {
  form,
  applicationDateValue,
  lotExpirationDateValue,
  nextDoseDateValue,
  todayDate,
  petOptions,
  petSearch,
  petsLoading,
  vetOptions,
  vetsLoading,
  productOptions,
  productSearch,
  productsLoading,
  saving,
  formError,
  canAssignVeterinarian,
  save
} = usePreventiveTreatmentForm({
  presetPetId: () => props.presetPetId,
  onSaved: (treatment) => {
    open.value = false
    emit('saved', treatment)
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    title="Nuevo tratamiento preventivo"
    description="Registra la aplicación y programa la próxima dosis."
    :ui="{
      footer: 'justify-end',
      content: 'max-w-2xl',
      body: 'max-h-[75vh] overflow-y-auto'
    }"
  >
    <template #body>
      <form
        id="preventive-treatment-form"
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
            label="Tipo"
            name="type"
            required
          >
            <USelect
              v-model="form.type"
              :items="preventiveTypeOptions"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Producto del inventario"
            name="product_id"
            hint="Opcional"
          >
            <USelectMenu
              v-model:search-term="productSearch"
              :model-value="form.product_id"
              :items="productOptions"
              :loading="productsLoading"
              value-key="value"
              ignore-filter
              clear
              icon="i-lucide-package"
              placeholder="Sin producto (biológico manual)"
              :search-input="{ placeholder: 'Buscar producto...', icon: 'i-lucide-search' }"
              class="w-full"
              @update:model-value="value => form.product_id = value ?? ''"
            />
          </UFormField>

          <UFormField
            label="Biológico"
            name="biological_name"
            :required="!form.product_id"
            :hint="form.product_id ? 'Se toma del producto seleccionado' : undefined"
            class="sm:col-span-2"
          >
            <UInput
              v-model="form.biological_name"
              :disabled="Boolean(form.product_id)"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Laboratorio"
            name="laboratory"
            :required="form.type === 'vacuna'"
            :hint="form.type === 'vacuna' ? undefined : 'Opcional'"
          >
            <UInput
              v-model="form.laboratory"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Lote"
            name="lot"
            :required="form.type === 'vacuna'"
            :hint="form.type === 'vacuna' ? undefined : 'Opcional'"
          >
            <UInput
              v-model="form.lot"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Vencimiento del lote"
            name="lot_expiration_date"
            hint="Opcional"
          >
            <DatePicker
              v-model="lotExpirationDateValue"
              :min-value="applicationDateValue"
            />
          </UFormField>

          <UFormField
            label="Fecha de aplicación"
            name="application_date"
            required
            hint="No puede ser futura"
          >
            <DatePicker
              v-model="applicationDateValue"
              :max-value="todayDate"
            />
          </UFormField>

          <UFormField
            label="Próxima dosis"
            name="next_dose_date"
            hint="Opcional"
          >
            <DatePicker
              v-model="nextDoseDateValue"
              :min-value="applicationDateValue"
            />
          </UFormField>

          <UFormField
            label="Dosis administrada"
            name="administered_dose"
            hint="Opcional"
          >
            <UInput
              v-model="form.administered_dose"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Notas"
            name="notes"
            hint="Opcional"
            class="sm:col-span-2"
          >
            <UTextarea
              v-model="form.notes"
              :rows="2"
              class="w-full"
            />
          </UFormField>
        </div>

        <UAlert
          v-if="formError"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="formError"
        />
      </form>
    </template>

    <template #footer>
      <UButton
        label="Cancelar"
        icon="i-lucide-x"
        color="neutral"
        variant="subtle"
        @click="open = false"
      />
      <UButton
        type="submit"
        form="preventive-treatment-form"
        label="Crear tratamiento"
        icon="i-lucide-save"
        color="primary"
        :loading="saving"
      />
    </template>
  </UModal>
</template>
