<script setup lang="ts">
import { useSaleReturnDetail } from '~/composables/useSaleReturnDetail'

definePageMeta({
  title: 'Detalle de devolución'
})

const route = useRoute()
const returnId = computed(() => String(route.params.id))

const { saleReturn, pending, errorMessage } = await useSaleReturnDetail(returnId)

useHead({
  title: computed(() => saleReturn.value
    ? `Devolución ${saleReturn.value.consecutive_number}`
    : 'Detalle de devolución')
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex items-center gap-2">
      <UButton
        :to="saleReturn ? `/ventas/${saleReturn.sale_id}` : '/ventas'"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        size="sm"
        :label="saleReturn ? `Venta ${saleReturn.sale_consecutive_number}` : 'Ventas'"
      />
    </div>

    <UAlert
      v-if="errorMessage"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="errorMessage"
    />

    <div
      v-else-if="pending"
      class="space-y-4"
    >
      <USkeleton class="h-32 w-full" />
      <USkeleton class="h-64 w-full" />
    </div>

    <template v-else-if="saleReturn">
      <SaleReturnDetailHeader :sale-return="saleReturn" />

      <div class="grid gap-5 xl:grid-cols-3">
        <SaleReturnDetailItems
          :sale-return="saleReturn"
          class="xl:col-span-2"
        />

        <div class="space-y-5">
          <SaleReturnDetailSummary :sale-return="saleReturn" />
          <SaleReturnDetailBilling :sale-return="saleReturn" />
        </div>
      </div>
    </template>
  </div>
</template>
