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
  save
} = useProductStockForm({
  open,
  product: () => props.product,
  onSaved: message => emit('saved', message)
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    title="Ajustar inventario"
    :description="product ? `${product.name} · ${product.sku}` : undefined"
    :ui="{ footer: 'justify-end', content: 'max-w-md' }"
  >
    <template #body>
      <form
        id="product-stock-form"
        class="grid gap-4"
        @submit.prevent="save"
      >
        <UFormField
          label="Stock actual"
          name="current_stock"
          required
          hint="Cantidad disponible actual del producto"
        >
          <UInput
            v-model="form.current_stock"
            type="number"
            min="0"
            step="0.01"
            class="w-full"
            :ui="{ base: 'font-mono tabular-nums' }"
          />
        </UFormField>

        <UAlert
          v-if="formError"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="formError"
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
        form="product-stock-form"
        label="Guardar inventario"
        icon="i-lucide-save"
        color="primary"
        :loading="saving"
      />
    </template>
  </UModal>
</template>
