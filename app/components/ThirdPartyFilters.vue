<script setup lang="ts">
import type { DocumentType } from '~/types/api'

const search = defineModel<string>('search', { default: '' })
const role = defineModel<string | undefined>('role')
const documentType = defineModel<DocumentType | undefined>('documentType')
const active = defineModel<boolean | undefined>('active')

// Valores que acepta el filtro role del backend (no son los roles de usuario)
const roleFilterOptions = [
  { label: 'Propietario', value: 'owner' },
  { label: 'Proveedor', value: 'supplier' },
  { label: 'Empleado', value: 'employee' }
]

const activeFilterOptions = [
  { label: 'Activos', value: true },
  { label: 'Inactivos', value: false }
]

const hasFilters = computed(() => Boolean(
  search.value || role.value || documentType.value || active.value !== undefined
))

// Limpia todos los filtros locales para volver a la primera pagina del listado
function clearFilters() {
  search.value = ''
  role.value = undefined
  documentType.value = undefined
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
    >
      <UInput
        v-model="search"
        icon="i-lucide-search"
        aria-label="Buscar terceros"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Rol"
      name="role"
    >
      <USelect
        v-model="role"
        :items="roleFilterOptions"
        icon="i-lucide-user-round"
        placeholder="Todos"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Documento"
      name="document_type"
    >
      <USelect
        v-model="documentType"
        :items="documentTypeOptions"
        icon="i-lucide-id-card"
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
        :items="activeFilterOptions"
        icon="i-lucide-circle-check"
        placeholder="Todos"
        class="w-full"
      />
    </UFormField>
  </FilterBar>
</template>
