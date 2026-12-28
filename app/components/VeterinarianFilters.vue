<script setup lang="ts">
const search = defineModel<string>('search', { default: '' })
const active = defineModel<boolean | undefined>('active')

const activeOptions = [
  { label: 'Activos', value: true },
  { label: 'Inactivos', value: false }
]

const hasFilters = computed(() => Boolean(search.value || active.value !== undefined))

// Limpia los filtros para volver a mostrar la primera pagina del listado.
function clearFilters() {
  search.value = ''
  active.value = undefined
}
</script>

<template>
  <FilterBar
    :has-filters="hasFilters"
    :columns="3"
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
        aria-label="Buscar veterinarios"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Estado"
      name="status"
    >
      <USelect
        v-model="active"
        :items="activeOptions"
        icon="i-lucide-circle-check"
        placeholder="Todos"
        class="w-full"
      />
    </UFormField>
  </FilterBar>
</template>
