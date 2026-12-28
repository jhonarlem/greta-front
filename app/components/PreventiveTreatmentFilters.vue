<script setup lang="ts">
import type { PreventiveTreatmentType } from '~/types/api'
import { usePreventivePets } from '~/composables/usePreventivePets'
import { usePreventiveVets } from '~/composables/usePreventiveVets'
import { preventiveTypeOptions } from '~/utils/catalog'

const petId = defineModel<string | undefined>('petId')
const veterinarianId = defineModel<string | undefined>('veterinarianId')
const typeFilter = defineModel<PreventiveTreatmentType | undefined>('type')
const from = defineModel<string>('from', { default: '' })
const to = defineModel<string>('to', { default: '' })

const { petOptions, petSearch, petsLoading, loadPets } = usePreventivePets({
  selectedIds: () => (petId.value ? [petId.value] : [])
})
const { vetOptions, vetsLoading, loadVets } = usePreventiveVets()

const hasFilters = computed(() => Boolean(
  petId.value
  || veterinarianId.value
  || typeFilter.value
  || from.value
  || to.value
))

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
  <FilterBar
    :has-filters="hasFilters"
    :columns="5"
    @clear="clearFilters"
  >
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
      <IsoDatePicker
        v-model="from"
        :max-date="to || undefined"
      />
    </UFormField>

    <UFormField
      label="Hasta"
      name="to"
    >
      <IsoDatePicker
        v-model="to"
        :min-date="from || undefined"
      />
    </UFormField>
  </FilterBar>
</template>
