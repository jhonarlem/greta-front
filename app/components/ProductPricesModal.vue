<script setup lang="ts">
import type { Product } from '~/types/api'

const props = defineProps<{
  product: Product | null
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  saved: [message: string]
}>()

const {
  form,
  saving,
  formError,
  isProduct,
  save
} = useProductPricesForm({
  open,
  product: () => props.product,
  onSaved: message => emit('saved', message)
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    title="Actualizar precios"
    :description="product ? `${product.name} · ${product.sku}` : undefined"
    :ui="{ footer: 'justify-end', content: 'max-w-lg' }"
  >
    <template #body>
      <form
        id="product-prices-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="save"
      >
        <UFormField
          v-if="isProduct"
          label="Precio de compra"
          name="purchase_price"
          required
        >
          <CurrencyInput v-model="form.purchase_price" />
        </UFormField>

        <UFormField
          label="Precio de venta"
          name="sale_price"
          required
          :class="!isProduct ? 'sm:col-span-2' : ''"
        >
          <CurrencyInput v-model="form.sale_price" />
        </UFormField>

        <UAlert
          v-if="formError"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="formError"
          class="sm:col-span-2"
        />
      </form>
    </template>

    <template #footer>
      <UButton
        label="Cancelar"
        icon="i-lucide-x"
        color="neutral"
        variant="subtle"
        @click="open = false"
      />
      <UButton
        type="submit"
        form="product-prices-form"
        label="Guardar precios"
        icon="i-lucide-save"
        color="primary"
        :loading="saving"
      />
    </template>
  </UModal>
</template>
