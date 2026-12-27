<script setup lang="ts">
import { useConsultationPets } from '~/composables/useConsultationPets'
import { useConsultationVets } from '~/composables/useConsultationVets'

const petId = defineModel<string | undefined>('petId')
const veterinarianId = defineModel<string | undefined>('veterinarianId')
const from = defineModel<string>('from', { default: '' })
const to = defineModel<string>('to', { default: '' })

const { petOptions, petSearch, petsLoading, loadPets } = useConsultationPets({
  selectedIds: () => (petId.value ? [petId.value] : [])
})
const { vetOptions, vetsLoading, loadVets } = useConsultationVets()

const hasFilters = computed(() => Boolean(
  petId.value
  || veterinarianId.value
  || from.value
  || to.value
))

function clearFilters() {
  petId.value = undefined
  veterinarianId.value = undefined
  from.value = ''
  to.value = ''
}

onMounted(() => {
  void loadPets()
  void loadVets()
})
</script>

<template>
  <div class="flex flex-col gap-3 border-b border-default p-4 lg:flex-row lg:items-end">
    <div class="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
