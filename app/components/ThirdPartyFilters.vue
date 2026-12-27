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
  <div class="flex flex-col gap-3 border-b border-default p-4">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        class="w-full sm:max-w-xs"
      />
      <div class="flex flex-1 flex-wrap gap-2 sm:justify-end">
        <USelect
          v-model="role"
          :items="roleFilterOptions"
          placeholder="Rol"
          class="w-full sm:w-36"
        />
        <USelect
          v-model="documentType"
          :items="documentTypeOptions"
          placeholder="Documento"
          class="w-full sm:w-44"
        />
        <USelect
          v-model="active"
          :items="activeFilterOptions"
          placeholder="Estado"
          class="w-full sm:w-36"
        />
      </div>
    </div>
    <UButton
      v-if="hasFilters"
      label="Limpiar filtros"
      icon="i-lucide-filter-x"
      color="neutral"
      variant="ghost"
      size="xs"
      class="self-start"
      @click="clearFilters"
    />
  </div>
</template>
