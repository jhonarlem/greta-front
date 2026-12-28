<script setup lang="ts">
import type { Sale } from '~/types/api'
import { useSaleReturnForm } from '~/composables/useSaleReturnForm'
import { formatCurrency, formatQuantity } from '~/utils/format'

const props = defineProps<{
  sale: Sale
}>()

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  returned: []
}>()

const {
  reason,
  quantities,
  estimatedTotal,
  error,
  saving,
  setQuantity,
  confirm
} = useSaleReturnForm({
  sale: () => props.sale,
  onReturned: async () => {
    open.value = false
    emit('returned')
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    title="Registrar devolución"
    description="Selecciona las cantidades a devolver. El reembolso es en efectivo."
    :ui="{ footer: 'justify-end', content: 'max-w-2xl' }"
  >
    <template #body>
      <div class="space-y-4">
        <UFormField
          label="Motivo"
          name="reason"
          required
        >
          <UInput
            v-model="reason"
            class="w-full"
          />
        </UFormField>

        <div class="space-y-2">
          <p class="text-sm font-semibold text-highlighted">
            Ítems
          </p>
          <div
            v-for="item in sale.items"
            :key="item.id"
            class="flex items-center justify-between gap-3 rounded-lg border border-default p-3"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-highlighted">
                {{ item.description }}
              </p>
              <p class="font-mono text-xs text-toned">
                Vendido: {{ formatQuantity(item.quantity) }}
                · Disponible: {{ formatQuantity(item.returnable_quantity) }}
              </p>
            </div>
            <UInput
              :model-value="quantities[item.id] ?? '0'"
              type="number"
              step="0.01"
              min="0"
              :max="item.returnable_quantity"
              class="w-28"
              :ui="{ base: 'text-right font-mono tabular-nums' }"
              :disabled="Number(item.returnable_quantity) <= 0"
              :aria-label="`Cantidad a devolver de ${item.description}`"
              @update:model-value="value => setQuantity(item.id, value)"
            />
          </div>
        </div>

        <div class="flex items-center justify-between rounded-lg bg-elevated px-4 py-3">
          <span class="text-sm text-toned">Reembolso estimado</span>
          <span class="font-mono text-base font-bold tabular-nums text-highlighted">{{ formatCurrency(estimatedTotal) }}</span>
        </div>

        <UAlert
          v-if="error"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="error"
        />
      </div>
    </template>

    <template #footer>
      <UButton
        label="Cancelar"
        icon="i-lucide-x"
        color="neutral"
        variant="subtle"
        :disabled="saving"
        @click="open = false"
      />
      <UButton
        label="Registrar devolución"
        icon="i-lucide-save"
        color="primary"
        :loading="saving"
        :disabled="!reason.trim()"
        @click="confirm"
      />
    </template>
  </UModal>
</template>
