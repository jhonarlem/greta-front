<script setup lang="ts">
import type { DateValue } from '@internationalized/date'
import type { PreventiveTreatmentType } from '~/types/api'
import { usePreventivePets } from '~/composables/usePreventivePets'
import { usePreventiveVets } from '~/composables/usePreventiveVets'
import { preventiveTypeOptions } from '~/utils/catalog'
import { calendarDateToInput, toCalendarDate } from '~/utils/format'

defineProps<{
  hasFilters: boolean
}>()

const petId = defineModel<string | undefined>('petId')
const veterinarianId = defineModel<string | undefined>('veterinarianId')
const typeFilter = defineModel<PreventiveTreatmentType | undefined>('type')
const from = defineModel<string>('from', { default: '' })
const to = defineModel<string>('to', { default: '' })

const { petOptions, petSearch, petsLoading, loadPets } = usePreventivePets({
  selectedIds: () => (petId.value ? [petId.value] : [])
})
const { vetOptions, vetsLoading, loadVets } = usePreventiveVets()

// UInputDate usa CalendarDate; los filtros se guardan como texto ISO para la API.
const fromDate = computed<DateValue | undefined>({
  get: () => toCalendarDate(from.value),
  set: (value) => {
    from.value = calendarDateToInput(value)
  }
})

const toDate = computed<DateValue | undefined>({
  get: () => toCalendarDate(to.value),
  set: (value) => {
    to.value = calendarDateToInput(value)
  }
})

function clearFilters() {
  petId.value = undefined
  veterinarianId.value = undefined
  typeFilter.value = undefined
  from.value = ''
  to.value = ''
}

onMounted(() => {
  void loadPets()
  void loadVets()
})
</script>

<template>
  <div class="flex flex-col gap-3 border-b border-default p-4 xl:flex-row xl:items-end">
    <div class="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <UFormField
        label="Mascota"
        name="pet_id"
      >
        <USelectMenu
          v-model="petId"
          v-model:search-term="petSearch"
          :items="petOptions"
          :loading="petsLoading"
          value-key="value"
          ignore-filter
          clear
          icon="i-lucide-paw-print"
          placeholder="Todas las mascotas"
          :search-input="{ placeholder: 'Buscar mascota...', icon: 'i-lucide-search' }"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Veterinario"
        name="veterinarian_id"
      >
        <USelect
          v-model="veterinarianId"
          :items="vetOptions"
          :loading="vetsLoading"
          icon="i-lucide-stethoscope"
          placeholder="Todos los veterinarios"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Tipo"
        name="type"
      >
        <USelect
          v-model="typeFilter"
          :items="preventiveTypeOptions"
          icon="i-lucide-syringe"
          placeholder="Todos los tipos"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Desde"
        name="from"
      >
        <DatePicker
          v-model="fromDate"
          :max-value="toDate"
        />
      </UFormField>

      <UFormField
        label="Hasta"
        name="to"
      >
        <DatePicker
          v-model="toDate"
          :min-value="fromDate"
        />
      </UFormField>
    </div>

    <UButton
      v-if="hasFilters"
      label="Limpiar filtros"
      icon="i-lucide-filter-x"
      color="neutral"
      variant="ghost"
      size="sm"
      @click="clearFilters"
    />
  </div>
</template>
