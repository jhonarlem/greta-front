<script setup lang="ts">
import type { DateValue } from '@internationalized/date'
import type { HistoryEvent, SelectOption } from '~/types/api'

type HistoryType = 'consulta' | 'preventivo'

withDefaults(defineProps<{
  events: HistoryEvent[]
  total?: number
  perPage?: number
  loading?: boolean
  error?: string
}>(), {
  total: 0,
  perPage: 20,
  loading: false,
  error: ''
})

const emit = defineEmits<{
  select: [event: HistoryEvent]
}>()

const eventType = defineModel<HistoryType | undefined>('type')
const from = defineModel<string>('from', { default: '' })
const to = defineModel<string>('to', { default: '' })
const page = defineModel<number>('page', { default: 1 })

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

const typeOptions: SelectOption<HistoryType>[] = [
  { label: 'Consultas', value: 'consulta' },
  { label: 'Tratamientos preventivos', value: 'preventivo' }
]

const hasFilters = computed(() => Boolean(eventType.value || from.value || to.value))

// Limpia los filtros de la historia para mostrar todos los registros.
function clearFilters() {
  eventType.value = undefined
  from.value = ''
  to.value = ''
}

function handleSelect(event: HistoryEvent) {
  emit('select', event)
}
</script>

<template>
  <UCard :ui="{ body: 'p-0 sm:p-0' }">
    <div class="flex flex-col gap-3 border-b border-default p-4 sm:flex-row sm:items-center">
      <USelect
        v-model="eventType"
        :items="typeOptions"
        placeholder="Tipo de registro"
        class="w-full sm:w-56"
      />
      <div class="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
        <DatePicker
          v-model="fromDate"
          aria-label="Desde"
          class="sm:w-44"
        />
        <DatePicker
          v-model="toDate"
          aria-label="Hasta"
          class="sm:w-44"
        />
        <UButton
          v-if="hasFilters"
          label="Limpiar filtros"
          icon="i-lucide-filter-x"
          color="neutral"
          variant="subtle"
          size="sm"
          @click="clearFilters"
        />
      </div>
    </div>

    <div
      v-if="loading"
      class="space-y-3 p-4 sm:p-6"
    >
      <USkeleton
        v-for="i in 4"
        :key="i"
        class="h-16 w-full"
      />
    </div>

    <div
      v-else-if="error"
      class="p-4 sm:p-6"
    >
      <UAlert
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="error"
      />
    </div>

    <EmptyState
      v-else-if="!events.length"
      icon="i-lucide-clipboard-list"
      title="Historia clínica vacía"
      description="Las consultas y tratamientos aparecerán aquí en orden cronológico."
    />

    <div
      v-else
      class="p-4 sm:p-6"
    >
      <PetHistoryTimeline
        :events="events"
        @select="handleSelect"
      />
    </div>

    <template
      v-if="total > perPage"
      #footer
    >
      <div class="flex items-center justify-between gap-3">
        <p class="text-sm text-toned">
          {{ total }} registros
        </p>
        <UPagination
          v-model:page="page"
          :total="total"
          :items-per-page="perPage"
        />
      </div>
    </template>
  </UCard>
</template>
