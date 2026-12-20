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
  <div class="flex flex-col gap-3 border-b border-default p-4 sm:flex-row sm:items-center">
    <UInput
      v-model="search"
      icon="i-lucide-search"
      class="w-full sm:max-w-xs"
    />
    <div class="flex flex-1 items-center gap-2 sm:justify-end">
      <USelect
        v-model="active"
        :items="activeOptions"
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
