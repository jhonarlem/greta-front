<script setup lang="ts">
import type { Sale } from '~/types/api'
import { useSaleVoid } from '~/composables/useSaleVoid'

const props = defineProps<{
  sale: Sale
}>()

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  voided: []
}>()

const { reason, error, saving, confirm } = useSaleVoid({
  sale: () => props.sale,
  onVoided: async () => {
    open.value = false
    emit('voided')
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    title="Anular venta"
    :description="`La venta ${sale.consecutive_number} quedará anulada. Esta acción no se puede deshacer.`"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <div class="space-y-4">
        <UFormField
          label="Motivo de la anulación"
          name="reason"
          required
        >
          <UTextarea
            v-model="reason"
            :rows="3"
            class="w-full"
          />
        </UFormField>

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
        label="Anular venta"
        icon="i-lucide-ban"
        color="error"
        :loading="saving"
        :disabled="!reason.trim()"
        @click="confirm"
      />
    </template>
  </UModal>
</template>
