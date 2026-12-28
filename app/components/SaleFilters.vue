<script setup lang="ts">
import type { ElectronicStatus, SaleStatus } from '~/types/api'
import { electronicStatusOptions } from '~/utils/catalog'
import { saleStatusOptions } from '~/utils/sale'

const statusFilter = defineModel<SaleStatus | undefined>('status')
const electronicFilter = defineModel<ElectronicStatus | undefined>('electronic')
const from = defineModel<string>('from', { default: '' })
const to = defineModel<string>('to', { default: '' })

const hasFilters = computed(() => Boolean(
  statusFilter.value
  || electronicFilter.value
  || from.value
  || to.value
))

// Limpia los filtros para volver a mostrar la primera pagina del listado.
function clearFilters() {
  statusFilter.value = undefined
  electronicFilter.value = undefined
  from.value = ''
  to.value = ''
}
</script>

<template>
  <FilterBar
    :has-filters="hasFilters"
    @clear="clearFilters"
  >
    <UFormField
      label="Desde"
      name="from"
    >
      <IsoDatePicker
        v-model="from"
        :max-date="to || undefined"
      />
    </UFormField>

    <UFormField
      label="Hasta"
      name="to"
    >
      <IsoDatePicker
        v-model="to"
        :min-date="from || undefined"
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
  </FilterBar>
</template>
