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
  <FilterBar
    :has-filters="hasFilters"
    :columns="5"
    @clear="clearFilters"
  >
    <UFormField
      label="Buscar"
      name="search"
    >
      <UInput
        v-model="search"
        icon="i-lucide-search"
        aria-label="Buscar productos por nombre, código de barras o descripción"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Tipo"
      name="kind"
    >
      <USelect
        v-model="kind"
        :items="productKindOptions"
        icon="i-lucide-package"
        placeholder="Todos"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Categoría"
      name="category"
    >
      <USelect
        v-model="category"
        :items="categoryOptions"
        icon="i-lucide-tag"
        placeholder="Todas"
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

    <UFormField
      label="Inventario"
      name="low_stock"
    >
      <div class="flex min-h-8 items-center">
        <USwitch
          v-model="lowStock"
          label="Solo stock bajo"
        />
      </div>
    </UFormField>
  </FilterBar>
</template>
