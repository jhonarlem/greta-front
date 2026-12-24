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
  editing,
  categoryOptions,
  taxRateOptions,
  isProduct,
  isService,
  kind,
  taxType,
  save
} = useProductForm({
  open,
  product: () => props.product,
  onSaved: message => emit('saved', message)
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    :title="editing ? 'Editar producto' : 'Nuevo producto'"
    :description="
      editing
        ? 'Actualiza los datos del catálogo.'
        : 'Agrega un producto o servicio al catálogo.'
    "
    :ui="{ footer: 'justify-end', content: 'max-w-3xl' }"
  >
    <template #body>
      <form
        id="product-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="save"
      >
        <UFormField
          label="Código de barras"
          name="sku"
          required
          hint="Código único"
        >
          <UInput
            v-model="form.sku"
            icon="i-lucide-barcode"
            class="w-full"
            :ui="{ base: 'font-mono' }"
          />
        </UFormField>

        <UFormField
          label="Nombre"
          name="name"
          required
        >
          <UInput
            v-model="form.name"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Tipo"
          name="kind"
          required
        >
          <USelect
            v-model="kind"
            :items="productKindOptions"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Categoría"
          name="category"
          required
        >
          <USelect
            v-model="form.category"
            :items="categoryOptions"
            class="w-full"
          />
        </UFormField>

        <UFormField
          v-if="!editing && isProduct"
          label="Precio de compra"
          name="purchase_price"
          required
        >
          <CurrencyInput v-model="form.purchase_price" />
        </UFormField>

        <UFormField
          v-if="!editing"
          label="Precio de venta"
          name="sale_price"
          required
        >
          <CurrencyInput v-model="form.sale_price" />
        </UFormField>

        <UFormField
          label="Tipo de IVA"
          name="tax_type"
          required
        >
          <USelect
            v-model="taxType"
            :items="taxTypeOptions"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Tarifa de IVA (%)"
          name="tax_rate"
          :hint="
            form.tax_type === 'gravado'
              ? undefined
              : 'Exento o excluido usa tarifa 0'
          "
        >
          <USelect
            v-model="form.tax_rate"
            :items="taxRateOptions"
            :disabled="form.tax_type !== 'gravado'"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Unidad de medida"
          name="unit"
          required
        >
          <USelect
            v-model="form.unit"
            :items="productUnitOptions"
            class="w-full"
          />
        </UFormField>

        <UFormField
          v-if="isProduct"
          label="Controlar inventario"
          name="track_stock"
        >
          <USwitch v-model="form.track_stock" />
        </UFormField>

        <template v-if="isProduct && form.track_stock">
          <UFormField
            v-if="!editing"
            label="Stock actual"
            name="current_stock"
            required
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

          <UFormField
            label="Stock mínimo"
            name="minimum_stock"
            required
          >
            <UInput
              v-model="form.minimum_stock"
              type="number"
              min="0"
              step="0.01"
              class="w-full"
              :ui="{ base: 'font-mono tabular-nums' }"
            />
          </UFormField>
        </template>

        <UFormField
          label="Descripción"
          name="description"
          hint="Opcional"
          class="sm:col-span-2"
        >
          <UTextarea
            v-model="form.description"
            :rows="2"
            class="w-full"
          />
        </UFormField>

        <UAlert
          v-if="editing"
          color="info"
          variant="subtle"
          icon="i-lucide-info"
          title="Los precios y el stock actual se actualizan desde las acciones de la tabla."
          class="sm:col-span-2"
        />

        <UAlert
          v-if="isService"
          color="info"
          variant="subtle"
          icon="i-lucide-info"
          title="Los servicios no manejan inventario ni precio de compra."
          class="sm:col-span-2"
        />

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
        form="product-form"
        :label="editing ? 'Guardar cambios' : 'Crear producto'"
        icon="i-lucide-save"
        color="primary"
        :loading="saving"
      />
    </template>
  </UModal>
</template>
