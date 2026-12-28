<script setup lang="ts">
import type { DateValue } from '@internationalized/date'
import type { ElectronicStatus, SaleStatus } from '~/types/api'
import { electronicStatusOptions } from '~/utils/catalog'
import { saleStatusOptions } from '~/utils/sale'
import { calendarDateToInput, toCalendarDate } from '~/utils/format'

defineProps<{
  hasFilters: boolean
}>()

const emit = defineEmits<{
  clear: []
}>()

const statusFilter = defineModel<SaleStatus | undefined>('status')
const electronicFilter = defineModel<ElectronicStatus | undefined>('electronic')
const from = defineModel<string>('from', { default: '' })
const to = defineModel<string>('to', { default: '' })

// UInputDate usa CalendarDate; los filtros se guardan como texto ISO para la API.
const fromDate = computed<DateValue | undefined>({
  get: () => toCalendarDate(from.value),
  set: (value) => {
    from.value = calendarDateToInput(value)
  }
})

const toDate = computed<DateValue | undefined>({
  get: () => toCalendarDate(to.value),
  set: (value) => {
    to.value = calendarDateToInput(value)
  }
})
</script>

<template>
  <div class="flex flex-col gap-3 border-b border-default p-4 xl:flex-row xl:items-end">
    <div class="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <UFormField
        label="Desde"
        name="from"
      >
        <DatePicker
          v-model="fromDate"
          :max-value="toDate"
        />
      </UFormField>

      <UFormField
        label="Hasta"
        name="to"
      >
        <DatePicker
          v-model="toDate"
          :min-value="fromDate"
        />
      </UFormField>

      <UFormField
        label="Estado"
        name="status"
      >
        <USelect
          v-model="statusFilter"
          :items="saleStatusOptions"
          icon="i-lucide-receipt-text"
          placeholder="Todas"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Facturación"
        name="electronic_status"
      >
        <USelect
          v-model="electronicFilter"
          :items="electronicStatusOptions"
          icon="i-lucide-file-check"
          placeholder="Todas"
          class="w-full"
        />
      </UFormField>
    </div>

    <UButton
      v-if="hasFilters"
      label="Limpiar filtros"
      icon="i-lucide-filter-x"
      color="neutral"
      variant="ghost"
      size="sm"
      @click="emit('clear')"
    />
  </div>
</template>
