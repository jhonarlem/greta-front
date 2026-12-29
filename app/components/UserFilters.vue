<script setup lang="ts">
import type { Role } from '~/types/api'
import { roleOptions } from '~/utils/catalog'

const search = defineModel<string>('search', { default: '' })
const role = defineModel<Role | undefined>('role')
const active = defineModel<boolean | undefined>('active')

const activeOptions = [
  { label: 'Activos', value: true },
  { label: 'Inactivos', value: false }
]

const hasFilters = computed(() => Boolean(
  search.value
  || role.value
  || active.value !== undefined
))

// Limpia los filtros para volver a mostrar la primera pagina del listado.
function clearFilters() {
  search.value = ''
  role.value = undefined
  active.value = undefined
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
        aria-label="Buscar usuarios por nombre o correo"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Rol"
      name="role"
    >
      <USelect
        v-model="role"
        :items="roleOptions"
        icon="i-lucide-user-round"
        placeholder="Todos"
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
