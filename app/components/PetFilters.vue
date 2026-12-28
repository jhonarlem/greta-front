<script setup lang="ts">
import type { PetStatus, Species } from '~/types/api'

const search = defineModel<string>('search', { default: '' })
const species = defineModel<Species | undefined>('species')
const status = defineModel<PetStatus | undefined>('status')

const hasFilters = computed(() => Boolean(search.value || species.value || status.value))

// Limpia los filtros locales para volver a la primera pagina del listado.
function clearFilters() {
  search.value = ''
  species.value = undefined
  status.value = undefined
}
</script>

<template>
  <FilterBar
    :has-filters="hasFilters"
    @clear="clearFilters"
  >
    <UFormField
      label="Buscar"
      name="search"
      class="sm:col-span-2"
    >
      <UInput
        v-model="search"
        icon="i-lucide-search"
        aria-label="Buscar mascotas"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Especie"
      name="species"
    >
      <USelect
        v-model="species"
        :items="speciesOptions"
        icon="i-lucide-paw-print"
        placeholder="Todas"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Estado"
      name="status"
    >
      <USelect
        v-model="status"
        :items="petStatusOptions"
        icon="i-lucide-circle-check"
        placeholder="Todos"
        class="w-full"
      />
    </UFormField>
  </FilterBar>
</template>
