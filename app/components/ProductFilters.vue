<script setup lang="ts">
import type { ProductCategory, ProductKind } from '~/types/api'
import { productCategoryOptions, productKindOptions } from '~/utils/catalog'
import { productCategoryOptionsForKind } from '~/utils/product'

const search = defineModel<string>('search', { default: '' })
const kind = defineModel<ProductKind | undefined>('kind')
const category = defineModel<ProductCategory | undefined>('category')
const active = defineModel<boolean | undefined>('active')
const lowStock = defineModel<boolean>('lowStock', { default: false })

const activeOptions = [
  { label: 'Activos', value: true },
  { label: 'Inactivos', value: false }
]

const categoryOptions = computed(() =>
  kind.value ? productCategoryOptionsForKind(kind.value) : productCategoryOptions)

const hasFilters = computed(() => Boolean(
  search.value
  || kind.value
  || category.value
  || active.value !== undefined
  || lowStock.value
))

// Limpia los filtros locales para volver a la primera pagina del listado.
function clearFilters() {
  search.value = ''
  kind.value = undefined
  category.value = undefined
  active.value = undefined
  lowStock.value = false
}
</script>

<template>
  <div class="flex flex-col gap-3 border-b border-default p-4">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        aria-label="Buscar productos por nombre, código de barras o descripción"
        class="w-full sm:max-w-xs"
      />
      <div class="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
        <USelect
          v-model="kind"
          :items="productKindOptions"
          placeholder="Tipo"
          class="w-full sm:w-36"
        />
        <USelect
          v-model="category"
          :items="categoryOptions"
          placeholder="Categoría"
          class="w-full sm:w-44"
        />
        <USelect
          v-model="active"
          :items="activeOptions"
          placeholder="Estado"
          class="w-full sm:w-36"
        />
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <USwitch
        v-model="lowStock"
        label="Solo stock bajo"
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
