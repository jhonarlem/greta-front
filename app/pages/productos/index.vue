<script setup lang="ts">
definePageMeta({
  title: 'Productos'
})

const auth = useAuthStore()
if (!auth.canManage) {
  await navigateTo('/')
}

const apiError = useApiError()
const route = useRoute()

const {
  page,
  searchInput,
  kindFilter,
  categoryFilter,
  activeFilter,
  lowStock,
  hasFilters,
  data,
  pending,
  error,
  refresh
} = await useProductsList({
  initialLowStock: route.query.stock === 'bajo'
})

const {
  canManage,
  formOpen,
  editing,
  openCreate,
  openEdit,
  handleSaved,
  pricesOpen,
  pricesProduct,
  openPrices,
  stockOpen,
  stockProduct,
  openStock,
  deactivateOpen,
  deactivating,
  askDeactivate,
  confirmDeactivate,
  deactivateDescription,
  activateOpen,
  activating,
  askActivate,
  confirmActivate,
  activateDescription
} = useProductListActions({ onChanged: refresh })
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Productos y servicios"
      description="Catálogo de inventario. Los precios incluyen IVA y se manejan en pesos colombianos."
    >
      <UButton
        v-if="canManage"
        label="Nuevo producto"
        icon="i-lucide-plus"
        color="primary"
        @click="openCreate"
      />
    </PageHeader>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="apiError.message(error, 'No pudimos cargar el catálogo.')"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <ProductFilters
        v-model:search="searchInput"
        v-model:kind="kindFilter"
        v-model:category="categoryFilter"
        v-model:active="activeFilter"
        v-model:low-stock="lowStock"
      />

      <ProductTable
        :products="data?.data ?? []"
        :loading="pending"
        :has-filters="hasFilters"
        :can-manage="canManage"
        @create="openCreate"
        @edit="openEdit"
        @prices="openPrices"
        @stock="openStock"
        @activate="askActivate"
        @deactivate="askDeactivate"
      />

      <template
        v-if="data && data.total > data.per_page"
        #footer
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-toned">
            {{ data.total }} registros
          </p>
          <UPagination
            v-model:page="page"
            :total="data.total"
            :items-per-page="data.per_page"
          />
        </div>
      </template>
    </UCard>

    <ProductFormModal
      v-model="formOpen"
      :product="editing"
      @saved="handleSaved"
    />

    <ProductPricesModal
      v-model="pricesOpen"
      :product="pricesProduct"
      @saved="handleSaved"
    />

    <ProductStockModal
      v-model="stockOpen"
      :product="stockProduct"
      @saved="handleSaved"
    />

    <ConfirmModal
      v-model="deactivateOpen"
      title="Desactivar producto"
      :description="deactivateDescription"
      confirm-label="Desactivar"
      confirm-icon="i-lucide-ban"
      color="error"
      :loading="deactivating"
      @confirm="confirmDeactivate"
    />

    <ConfirmModal
      v-model="activateOpen"
      title="Activar producto"
      :description="activateDescription"
      confirm-label="Activar"
      confirm-icon="i-lucide-circle-check"
      color="success"
      :loading="activating"
      @confirm="confirmActivate"
    />
  </div>
</template>
