<script setup lang="ts">
import { useSaleDetail } from '~/composables/useSaleDetail'
import { canReturnSale, canVoidSale } from '~/utils/sale'

definePageMeta({
  title: 'Detalle de venta'
})

const auth = useAuthStore()
const route = useRoute()
const toast = useToast()

const saleId = computed(() => String(route.params.id))

const { sale, pending, errorMessage, refresh } = await useSaleDetail(saleId)

useHead({
  title: computed(() => sale.value ? `Venta ${sale.value.consecutive_number}` : 'Detalle de venta')
})

const canReturn = computed(() => canReturnSale(sale.value, auth.user))
const canVoid = computed(() => canVoidSale(sale.value, auth.user))

const returnOpen = ref(false)
const voidOpen = ref(false)

async function handleReturned() {
  toast.add({
    title: 'Devolución registrada',
    color: 'success',
    icon: 'i-lucide-circle-check'
  })
  await refresh()
}

async function handleVoided() {
  toast.add({
    title: 'Venta anulada',
    color: 'success',
    icon: 'i-lucide-circle-check'
  })
  await refresh()
}
</script>

<template>
  <div class="space-y-5">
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
      <USkeleton class="h-72 w-full" />
    </div>

    <template v-else-if="sale">
      <SaleDetailHeader
        :sale="sale"
        :can-return="canReturn"
        :can-void="canVoid"
        @return="returnOpen = true"
        @void="voidOpen = true"
      />

      <div class="grid gap-5 xl:grid-cols-3">
        <SaleDetailItems
          :sale="sale"
          class="xl:col-span-2"
        />

        <div class="space-y-5">
          <SaleDetailBilling :sale="sale" />
          <SaleDetailSummary :sale="sale" />
          <SaleDetailPayments :sale="sale" />
          <SaleDetailReturns :sale="sale" />
        </div>
      </div>

      <SaleReturnModal
        v-if="returnOpen"
        v-model:open="returnOpen"
        :sale="sale"
        @returned="handleReturned"
      />

      <SaleVoidModal
        v-if="voidOpen"
        v-model:open="voidOpen"
        :sale="sale"
        @voided="handleVoided"
      />
    </template>
  </div>
</template>
