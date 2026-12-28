<script setup lang="ts">
import type { Sale } from '~/types/api'
import { useSaleCart } from '~/composables/useSaleCart'
import { formatCurrency } from '~/utils/format'

definePageMeta({
  title: 'Nueva venta'
})

const auth = useAuthStore()
if (!auth.canManage) {
  await navigateTo('/ventas')
}

const toast = useToast()

const {
  itemLines,
  productSearch,
  productOptions,
  productMap,
  productsLoading,
  total,
  addProduct,
  clearCart
} = useSaleCart()

const paymentOpen = ref(false)

async function handleSaved(sale: Sale) {
  clearCart()
  toast.add({
    title: `Venta ${sale.consecutive_number} registrada`,
    color: 'success',
    icon: 'i-lucide-circle-check'
  })
  await navigateTo(`/ventas/${sale.id}`)
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-2">
      <UButton
        to="/ventas"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        size="sm"
        label="Ventas"
      />
    </div>

    <PageHeader
      title="Nueva venta"
      description="Agrega productos o servicios y luego pulsa Pagar para completar la venta."
    />

    <div class="grid gap-6 lg:grid-cols-3">
      <HistoryDetailSection
        title="Productos"
        icon="i-lucide-package"
        color="info"
        class="lg:col-span-2"
      >
        <SaleProductPicker
          v-model:search-term="productSearch"
          :items="productOptions"
          :loading="productsLoading"
          @select="addProduct"
        />

        <div class="mt-5">
          <SaleItemsEditor
            v-model:lines="itemLines"
            :products="productMap"
          />
        </div>
      </HistoryDetailSection>

      <HistoryDetailSection
        title="Resumen"
        icon="i-lucide-calculator"
        color="success"
      >
        <div class="space-y-4">
          <div class="flex justify-between gap-3 text-sm">
            <span class="text-toned">Productos</span>
            <span class="whitespace-nowrap font-mono tabular-nums text-highlighted">{{ itemLines.length }}</span>
          </div>
          <div class="flex items-center justify-between gap-3 border-t border-default pt-3">
            <span class="font-semibold text-highlighted">Total</span>
            <span class="whitespace-nowrap font-mono text-xl font-bold tabular-nums text-highlighted">
              {{ formatCurrency(total) }}
            </span>
          </div>
          <UButton
            label="Pagar"
            icon="i-lucide-credit-card"
            color="primary"
            block
            :disabled="!itemLines.length"
            @click="paymentOpen = true"
          />
          <UButton
            to="/ventas"
            label="Cancelar"
            icon="i-lucide-x"
            color="neutral"
            variant="subtle"
            block
            @click="clearCart"
          />
        </div>
      </HistoryDetailSection>
    </div>

    <SalePaymentModal
      v-if="paymentOpen"
      v-model:open="paymentOpen"
      :lines="itemLines"
      :products="productMap"
      :total="total"
      @saved="handleSaved"
    />
  </div>
</template>
