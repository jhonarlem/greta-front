<script setup lang="ts">
import type { Paginated, PreventiveAlert, SelectOption } from '~/types/api'

defineProps<{
  data?: Paginated<PreventiveAlert>
  loading: boolean
  errorMessage: string
}>()

const emit = defineEmits<{
  view: [alert: PreventiveAlert]
}>()

const days = defineModel<number>('days', { required: true })
const page = defineModel<number>('page', { required: true })

const dayOptions: SelectOption<number>[] = [
  { label: 'Próximos 7 días', value: 7 },
  { label: 'Próximos 15 días', value: 15 },
  { label: 'Próximos 30 días', value: 30 },
  { label: 'Próximos 60 días', value: 60 },
  { label: 'Próximos 90 días', value: 90 }
]
</script>

<template>
  <div class="space-y-4">
    <UAlert
      v-if="errorMessage"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="errorMessage"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <div class="flex flex-col gap-3 border-b border-default p-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-sm font-semibold text-highlighted">
            Dosis por vencer
          </p>
          <p class="text-xs text-toned">
            {{ data?.total ?? 0 }} alertas en el rango seleccionado
          </p>
        </div>
        <UFormField
          label="Rango de alerta"
          name="days"
          class="w-full sm:w-52"
        >
          <USelect
            v-model="days"
            :items="dayOptions"
            icon="i-lucide-bell-ring"
            class="w-full"
          />
        </UFormField>
      </div>

      <PreventiveAlertsTable
        :alerts="data?.data ?? []"
        :loading="loading"
        @view="alert => emit('view', alert)"
      />

      <template
        v-if="data && data.total > data.per_page"
        #footer
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-toned">
            {{ data.total }} alertas
          </p>
          <UPagination
            v-model:page="page"
            :total="data.total"
            :items-per-page="data.per_page"
          />
        </div>
      </template>
    </UCard>
  </div>
</template>
