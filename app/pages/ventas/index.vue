<script setup lang="ts">
import { useSalesList } from '~/composables/useSalesList'

definePageMeta({
  title: 'Ventas'
})

const auth = useAuthStore()
const route = useRoute()

const {
  page,
  statusFilter,
  electronicFilter,
  from,
  to,
  hasFilters,
  data,
  pending,
  errorMessage,
  clearFilters
} = await useSalesList()

function openCreate() {
  if (!auth.canManage) return
  void navigateTo('/ventas/nueva')
}

onMounted(() => {
  if (route.query.nueva === '1' && auth.canManage) void navigateTo('/ventas/nueva')
})
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Ventas"
      description="Facturas de la clínica. Consulta pagos, productos, devoluciones y anulaciones."
    >
      <UButton
        v-if="auth.canManage"
        to="/ventas/nueva"
        label="Registrar venta"
        icon="i-lucide-plus"
        color="primary"
      />
    </PageHeader>

    <UAlert
      v-if="errorMessage"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="errorMessage"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <SaleFilters
        v-model:status="statusFilter"
        v-model:electronic="electronicFilter"
        v-model:from="from"
        v-model:to="to"
        :has-filters="hasFilters"
        @clear="clearFilters"
      />

      <SaleTable
        :sales="data?.data ?? []"
        :loading="pending"
        :has-filters="hasFilters"
        :can-manage="auth.canManage"
        @create="openCreate()"
      />

      <template
        v-if="data && data.total > data.per_page"
        #footer
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-toned">
            {{ data.total }} ventas
          </p>
          <UPagination
            v-model:page="page"
            :total="data.total"
            :items-per-page="data.per_page"
          />
        </div>
      </template>
    </UCard>
  </div>
</template>
