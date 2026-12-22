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
  <div class="flex flex-col gap-3 border-b border-default p-4 sm:flex-row sm:items-center">
    <UInput
      v-model="search"
      icon="i-lucide-search"
      class="w-full sm:max-w-xs"
    />
    <div class="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
      <USelect
        v-model="species"
        :items="speciesOptions"
        placeholder="Especie"
        class="w-full sm:w-36"
      />
      <USelect
        v-model="status"
        :items="petStatusOptions"
        placeholder="Estado"
        class="w-full sm:w-36"
      />
      <UButton
        v-if="hasFilters"
        label="Limpiar filtros"
        icon="i-lucide-filter-x"
        color="neutral"
        variant="ghost"
        size="xs"
        @click="clearFilters"
      />
    </div>
  </div>
</template>
