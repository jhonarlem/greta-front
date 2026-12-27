<script setup lang="ts">
import type { FiscalResponsibilityCode } from '~/types/api'

withDefaults(defineProps<{
  disabled?: boolean
}>(), {
  disabled: false
})

const electronicInvoicingEnabled = defineModel<boolean>('electronicInvoicingEnabled', { required: true })
const vatResponsible = defineModel<boolean>('vatResponsible', { required: true })
const fiscalResponsibilities = defineModel<FiscalResponsibilityCode[]>('fiscalResponsibilities', { required: true })
</script>

<template>
  <UCard>
    <template #header>
      <div class="flex items-center gap-2">
        <UIcon
          name="i-lucide-file-check-2"
          class="size-5 text-primary"
        />
        <h2 class="text-base font-semibold text-highlighted">
          Facturación
        </h2>
      </div>
    </template>

    <div class="space-y-4">
      <div class="flex items-start justify-between gap-4 rounded-lg bg-elevated px-4 py-3">
        <div>
          <p class="text-sm font-semibold text-highlighted">
            Facturación electrónica
          </p>
          <p class="mt-0.5 text-xs text-toned">
            Habilita la emisión de facturas electrónicas y notas crédito con Factus.
          </p>
        </div>
        <USwitch
          v-model="electronicInvoicingEnabled"
          :disabled="disabled"
        />
      </div>

      <UAlert
        :color="electronicInvoicingEnabled ? 'success' : 'neutral'"
        variant="subtle"
        :icon="electronicInvoicingEnabled ? 'i-lucide-badge-check' : 'i-lucide-circle-slash'"
        :title="electronicInvoicingEnabled ? 'Facturación electrónica habilitada' : 'Facturación electrónica deshabilitada'"
        :description="electronicInvoicingEnabled
          ? 'Las ventas electrónicas usarán el consecutivo FE y la numeración gestionada en Factus.'
          : 'Las ventas se emitirán en modo POS con el consecutivo POS.'"
      />

      <div class="flex items-start justify-between gap-4 rounded-lg bg-elevated px-4 py-3">
        <div>
          <p class="text-sm font-semibold text-highlighted">
            Responsable de IVA
          </p>
          <p class="mt-0.5 text-xs text-toned">
            Si está activo, los productos gravados discriminan IVA. Si está inactivo, el IVA es 0 y la base es igual al total.
          </p>
        </div>
        <USwitch
          v-model="vatResponsible"
          :disabled="disabled"
        />
      </div>

      <UFormField
        label="Responsabilidades fiscales"
        name="fiscal_responsibilities"
        required
        hint="Selecciona al menos una"
      >
        <UCheckboxGroup
          v-model="fiscalResponsibilities"
          :items="fiscalResponsibilityOptions"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>
    </div>
  </UCard>
</template>
