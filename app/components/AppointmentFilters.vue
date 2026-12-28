<script setup lang="ts">
import type { AppointmentStatus } from '~/types/api'
import type { CalendarView } from '~/utils/calendar'
import {
  calendarPeriodLabel,
  isCurrentCalendarPeriod,
  shiftCalendarDate
} from '~/utils/calendar'

const view = defineModel<CalendarView>('view', { required: true })
const anchorDate = defineModel<string>('anchorDate', { required: true })
const status = defineModel<AppointmentStatus | undefined>('status')

const periodLabel = computed(() => calendarPeriodLabel(view.value, anchorDate.value))
const isCurrentPeriod = computed(() => isCurrentCalendarPeriod(view.value, anchorDate.value, todayInput()))
const hasFilters = computed(() => Boolean(status.value) || !isCurrentPeriod.value)

const viewOptions: { label: string, value: CalendarView, icon: string }[] = [
  { label: 'Día', value: 'day', icon: 'i-lucide-calendar-days' },
  { label: 'Semana', value: 'week', icon: 'i-lucide-calendar-range' },
  { label: 'Mes', value: 'month', icon: 'i-lucide-calendar-fold' }
]

function movePeriod(direction: -1 | 1) {
  anchorDate.value = shiftCalendarDate(anchorDate.value, view.value, direction)
}

function goToday() {
  anchorDate.value = todayInput()
}

function clearFilters() {
  status.value = undefined
  goToday()
}
</script>

<template>
  <div class="flex flex-col gap-3 border-b border-default p-4">
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-1.5">
        <UButton
          icon="i-lucide-chevron-left"
          color="neutral"
          variant="subtle"
          size="sm"
          square
          aria-label="Periodo anterior"
          @click="movePeriod(-1)"
        />
        <UButton
          label="Hoy"
          icon="i-lucide-calendar-days"
          color="neutral"
          variant="subtle"
          size="sm"
          @click="goToday"
        />
        <UButton
          icon="i-lucide-chevron-right"
          color="neutral"
          variant="subtle"
          size="sm"
          square
          aria-label="Periodo siguiente"
          @click="movePeriod(1)"
        />
        <p class="ms-1 text-sm font-semibold text-highlighted">
          {{ periodLabel }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="inline-flex rounded-lg border border-default bg-elevated/50 p-0.5">
          <UButton
            v-for="option in viewOptions"
            :key="option.value"
            :label="option.label"
            :icon="option.icon"
            :color="view === option.value ? 'primary' : 'neutral'"
            :variant="view === option.value ? 'solid' : 'ghost'"
            size="xs"
            @click="view = option.value"
          />
        </div>
        <USelect
          v-model="status"
          :items="appointmentStatusOptions"
          placeholder="Todos los estados"
          aria-label="Filtrar citas por estado"
          class="w-full sm:w-48"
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
  </div>
</template>
