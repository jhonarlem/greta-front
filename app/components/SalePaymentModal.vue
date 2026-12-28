<script setup lang="ts">
import type { Product, Sale } from '~/types/api'
import type { SaleItemLine } from '~/utils/sale'
import { useSaleCheckout } from '~/composables/useSaleCheckout'

const props = defineProps<{
  lines: SaleItemLine[]
  products: Record<string, Product>
  total: number
}>()

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  saved: [sale: Sale]
}>()

const {
  form,
  paymentLines,
  ownerOptions,
  ownerSearch,
  ownersLoading,
  paymentDiff,
  electronicEnabled,
  canAssignOwner,
  saving,
  formError,
  save
} = useSaleCheckout({
  lines: () => props.lines,
  products: () => props.products,
  total: () => props.total,
  onSaved: (sale) => {
    open.value = false
    emit('saved', sale)
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    title="Pagar venta"
    description="Elige el cliente, el método de pago y la facturación para registrar la venta."
    :ui="{
      footer: 'justify-end',
      content: 'max-w-2xl',
      body: 'max-h-[75vh] overflow-y-auto'
    }"
  >
    <template #body>
      <form
        id="sale-payment-form"
        class="space-y-6"
        @submit.prevent="save"
      >
        <section>
          <h3 class="mb-3 text-sm font-semibold text-highlighted">
            Cliente
          </h3>
          <UFormField
            v-if="canAssignOwner"
            label="Propietario registrado"
            name="owner_id"
            hint="Opcional. Si no eliges, queda Consumidor final."
          >
            <USelectMenu
              v-model:search-term="ownerSearch"
              :model-value="form.owner_id"
              :items="ownerOptions"
              :loading="ownersLoading"
              value-key="value"
              ignore-filter
              clear
              icon="i-lucide-user-round"
              placeholder="Consumidor final (sin registrar)"
              :search-input="{ placeholder: 'Buscar propietario...', icon: 'i-lucide-search' }"
              class="w-full"
              @update:model-value="value => form.owner_id = value ?? ''"
            />
          </UFormField>
          <UAlert
            v-else
            color="neutral"
            variant="subtle"
            icon="i-lucide-user-round"
            title="Consumidor final"
            description="La venta directa se emitirá a nombre de Consumidor final."
          />
        </section>

        <SalePaymentsEditor
          v-model:payments="paymentLines"
          :total="total"
          :payment-diff="paymentDiff"
        />

        <section>
          <h3 class="mb-3 text-sm font-semibold text-highlighted">
            Facturación electrónica
          </h3>
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-4 rounded-lg bg-elevated px-4 py-3">
              <div>
                <p class="text-sm font-semibold text-highlighted">
                  Emitir factura electrónica
                </p>
                <p class="mt-0.5 text-xs text-toned">
                  {{ electronicEnabled
                    ? 'Se emitirá con el consecutivo electrónico FE y la numeración gestionada en Factus.'
                    : 'Actívala en Configuración de la clínica para poder emitir facturas electrónicas.' }}
                </p>
              </div>
              <USwitch
                v-model="form.is_electronic"
                :disabled="!electronicEnabled"
              />
            </div>

            <UAlert
              v-if="!electronicEnabled"
              color="warning"
              variant="subtle"
              icon="i-lucide-triangle-alert"
              title="Facturación electrónica deshabilitada"
              description="La venta se emitirá en modo POS con el consecutivo POS."
            />
          </div>
        </section>

        <UFormField
          label="Notas"
          name="notes"
          hint="Opcional"
        >
          <UTextarea
            v-model="form.notes"
            :rows="2"
            class="w-full"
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
        form="sale-payment-form"
        label="Registrar venta"
        icon="i-lucide-save"
        color="primary"
        :loading="saving"
      />
    </template>
  </UModal>
</template>
