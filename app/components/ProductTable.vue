<script setup lang="ts">
import type { DropdownMenuItem, TableColumn } from '@nuxt/ui'
import type { Product } from '~/types/api'

const props = defineProps<{
  products: Product[]
  loading: boolean
  hasFilters: boolean
  canManage: boolean
}>()

const emit = defineEmits<{
  create: []
  edit: [product: Product]
  prices: [product: Product]
  stock: [product: Product]
  activate: [product: Product]
  deactivate: [product: Product]
}>()

const columns = computed<TableColumn<Product>[]>(() => {
  const base: TableColumn<Product>[] = [
    { accessorKey: 'name', header: 'Producto' },
    { accessorKey: 'kind', header: 'Tipo' },
    {
      accessorKey: 'sale_price',
      header: 'Precio',
      meta: { class: { th: 'text-right', td: 'text-right' } }
    },
    { accessorKey: 'current_stock', header: 'Stock' },
    { accessorKey: 'is_active', header: 'Estado' }
  ]
  if (props.canManage) {
    base.push({
      id: 'actions',
      header: 'Acciones',
      meta: { class: { th: 'text-right', td: 'text-right' } }
    })
  }
  return base
})

function rowActions(product: Product): DropdownMenuItem[][] {
  const items: DropdownMenuItem[] = [
    {
      label: 'Editar',
      icon: 'i-lucide-pencil',
      color: 'warning',
      onSelect: () => emit('edit', product)
    },
    {
      label: 'Actualizar precios',
      icon: 'i-lucide-badge-dollar-sign',
      color: 'success',
      onSelect: () => emit('prices', product)
    }
  ]
  if (product.track_stock) {
    items.push({
      label: 'Ajustar inventario',
      icon: 'i-lucide-clipboard-pen-line',
      color: 'info',
      onSelect: () => emit('stock', product)
    })
  }
  if (product.is_active) {
    items.push({
      label: 'Desactivar',
      icon: 'i-lucide-ban',
      color: 'error',
      onSelect: () => emit('deactivate', product)
    })
  } else {
    items.push({
      label: 'Activar',
      icon: 'i-lucide-circle-check',
      color: 'success',
      onSelect: () => emit('activate', product)
    })
  }
  return [items]
}
</script>

<template>
  <UTable
    :data="products"
    :columns="columns"
    :loading="loading"
  >
    <template #name-cell="{ row }">
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-highlighted">
          {{ row.original.name }}
        </p>
        <p class="truncate text-xs text-toned">
          <span class="font-mono">{{ row.original.sku }}</span> · {{ productCategoryLabel(row.original.category) }}
        </p>
      </div>
    </template>

    <template #kind-cell="{ row }">
      <UBadge
        :label="productKindLabel(row.original.kind)"
        :color="row.original.kind === 'servicio' ? 'warning' : 'primary'"
        variant="subtle"
      />
    </template>

    <template #sale_price-cell="{ row }">
      <span class="font-mono text-sm font-semibold tabular-nums text-highlighted">
        {{ formatCurrency(row.original.sale_price) }}
      </span>
    </template>

    <template #current_stock-cell="{ row }">
      <div class="flex items-center gap-2">
        <span
          v-if="row.original.track_stock"
          class="inline-flex items-baseline gap-1 text-sm font-normal text-highlighted"
        >
          <span class="font-mono tabular-nums">{{ formatQuantity(row.original.current_stock) }}</span>
          <span>{{ productUnitQuantityLabel(row.original.unit, row.original.current_stock) }}</span>
        </span>
        <span
          v-else
          class="text-sm font-normal text-highlighted"
        >
          No aplica
        </span>
        <UBadge
          v-if="row.original.track_stock && row.original.is_low_stock"
          label="Bajo"
          color="error"
          variant="subtle"
          size="sm"
        />
      </div>
    </template>

    <template #is_active-cell="{ row }">
      <UBadge
        :label="row.original.is_active ? 'Activo' : 'Inactivo'"
        :color="row.original.is_active ? 'success' : 'error'"
        variant="subtle"
      />
    </template>

    <template #actions-cell="{ row }">
      <div class="flex justify-end">
        <UDropdownMenu
          :items="rowActions(row.original)"
          :content="{ align: 'end' }"
        >
          <UButton
            icon="i-lucide-ellipsis-vertical"
            color="neutral"
            variant="ghost"
            size="xs"
            :aria-label="`Acciones para ${row.original.name}`"
          />
        </UDropdownMenu>
      </div>
    </template>

    <template #empty>
      <EmptyState
        icon="i-lucide-package"
        title="No hay productos"
        :description="hasFilters
          ? 'No encontramos productos con esos filtros.'
          : 'Crea el primer producto o servicio del catálogo.'"
      >
        <UButton
          v-if="canManage && !hasFilters"
          label="Nuevo producto"
          icon="i-lucide-plus"
          color="primary"
          size="sm"
          @click="emit('create')"
        />
      </EmptyState>
    </template>
  </UTable>
</template>
