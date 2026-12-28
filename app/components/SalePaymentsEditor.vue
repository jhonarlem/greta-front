<script setup lang="ts">
import type { SalePaymentLine } from '~/utils/sale'
import {
  MAX_SALE_PAYMENTS,
  emptySalePaymentLine
} from '~/utils/sale'
import { paymentMethodOptions } from '~/utils/catalog'
import { formatCurrency, parseCurrencyInput } from '~/utils/format'

defineProps<{
  total: number
  paymentDiff: number
}>()

const payments = defineModel<SalePaymentLine[]>('payments', { required: true })

type CashTone = 'exact' | 'change' | 'missing'

const cashFeedbackClasses: Record<CashTone, string> = {
  exact: 'border-success/30 bg-success/10 text-success',
  change: 'border-info/30 bg-info/10 text-info',
  missing: 'border-error/30 bg-error/10 text-error'
}

const canAdd = computed(() => payments.value.length < MAX_SALE_PAYMENTS)
const singlePayment = computed(() => payments.value.length === 1)

const paymentGridClass = computed(() => {
  if (!singlePayment.value) return 'sm:grid-cols-[160px_minmax(0,1fr)_minmax(0,1fr)_auto]'
  return payments.value[0]?.method === 'efectivo' ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
})

function showsAmount(payment: SalePaymentLine): boolean {
  return !singlePayment.value || payment.method !== 'efectivo'
}

function amountLabel(payment: SalePaymentLine): string {
  return payment.method === 'transferencia' ? 'Valor de la transferencia' : 'Valor del pago'
}

const cashFeedbacks = computed(() => payments.value.map((payment) => {
  if (payment.method !== 'efectivo') return null
  const received = parseCurrencyInput(payment.received)
  const amount = parseCurrencyInput(payment.amount)
  if (received === null || amount === null) return null
  if (received < amount) {
    return {
      tone: 'missing' as CashTone,
      text: `Falta por cubrir: ${formatCurrency(amount - received)}`
    }
  }
  if (received > amount) {
    return {
      tone: 'change' as CashTone,
      text: `Cambio: ${formatCurrency(received - amount)}`
    }
  }
  return {
    tone: 'exact' as CashTone,
    text: 'Pago exacto'
  }
}))

function cashFeedbackClass(tone: CashTone | undefined): string {
  return tone ? cashFeedbackClasses[tone] : ''
}

function addPayment() {
  if (!canAdd.value) return
  payments.value.push(emptySalePaymentLine())
}

function removePayment(index: number) {
  if (payments.value.length <= 1) return
  payments.value.splice(index, 1)
}
</script>

<template>
  <div>
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <p class="text-sm font-semibold text-highlighted">
          Pagos
        </p>
        <UBadge
          :label="`Total: ${formatCurrency(total)}`"
          color="primary"
          variant="subtle"
          :ui="{ label: 'font-mono tabular-nums' }"
        />
      </div>
      <UButton
        label="Agregar pago"
        icon="i-lucide-plus"
        color="neutral"
        variant="subtle"
        size="sm"
        :disabled="!canAdd"
        @click="addPayment"
      />
    </div>

    <div
      v-for="(payment, index) in payments"
      :key="index"
      class="mt-2 space-y-2 rounded-xl border border-default p-3"
    >
      <div
        class="grid gap-3 sm:items-end"
        :class="paymentGridClass"
      >
        <UFormField
          label="Método"
          :name="`payment_method_${index}`"
          required
        >
          <USelect
            v-model="payment.method"
            :items="paymentMethodOptions"
            class="w-full"
          />
        </UFormField>

        <UFormField
          v-if="showsAmount(payment)"
          :label="amountLabel(payment)"
          :name="`payment_amount_${index}`"
          required
        >
          <CurrencyInput v-model="payment.amount" />
        </UFormField>

        <UFormField
          v-if="payment.method === 'efectivo'"
          label="Efectivo recibido"
          :name="`payment_received_${index}`"
          required
        >
          <CurrencyInput v-model="payment.received" />
        </UFormField>
        <UFormField
          v-else
          label="Referencia"
          :name="`payment_reference_${index}`"
          :required="payment.method === 'transferencia'"
          :hint="payment.method === 'transferencia' ? 'Obligatoria' : 'Opcional'"
        >
          <UInput
            v-model="payment.reference"
            class="w-full"
          />
        </UFormField>

        <UButton
          v-if="!singlePayment"
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          class="justify-self-end sm:mb-0.5"
          :aria-label="`Quitar pago ${index + 1}`"
          @click="removePayment(index)"
        />
      </div>

      <div
        v-if="payment.method === 'efectivo' && cashFeedbacks[index]"
        class="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium"
        :class="cashFeedbackClass(cashFeedbacks[index]?.tone)"
      >
        <span>
          Recibido:
          <span class="font-mono font-semibold tabular-nums">
            {{ formatCurrency(parseCurrencyInput(payment.received) ?? 0) }}
          </span>
        </span>
        <span class="font-semibold">
          {{ cashFeedbacks[index]?.text }}
        </span>
      </div>
    </div>

    <p
      v-if="paymentDiff !== 0"
      class="mt-2 text-xs font-medium"
      :class="paymentDiff > 0 ? 'text-warning' : 'text-error'"
    >
      {{ paymentDiff > 0
        ? `Faltan ${formatCurrency(paymentDiff)} por pagar`
        : `Hay ${formatCurrency(Math.abs(paymentDiff))} de más` }}
    </p>
  </div>
</template>
