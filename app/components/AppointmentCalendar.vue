<script setup lang="ts">
import type { Appointment } from '~/types/api'
import type { CalendarSlot, CalendarView } from '~/utils/calendar'
import { appointmentStatusDotClasses } from '~/utils/appointment'
import { buildDay, buildWeekDays, startOfWeekInput } from '~/utils/calendar'

const props = withDefaults(defineProps<{
  appointments: Appointment[]
  view: CalendarView
  anchorDate: string
  loading?: boolean
}>(), {
  loading: false
})

const emit = defineEmits<{
  select: [appointment: Appointment]
  create: [slot: CalendarSlot]
  openDay: [date: string]
}>()

const displayDays = computed(() => {
  if (props.view === 'day') return [buildDay(props.anchorDate, todayInput())]
  const weekStart = startOfWeekInput(props.anchorDate)
  return buildWeekDays(weekStart, todayInput())
})

const emptyMessage = computed(() => {
  if (props.view === 'day') return 'Sin citas este día'
  if (props.view === 'month') return 'Sin citas este mes'
  return 'Sin citas esta semana'
})

const countLabel = computed(() => {
  if (props.view === 'day') return 'citas en el día'
  if (props.view === 'month') return 'citas en el mes'
  return 'citas en la semana'
})
</script>

<template>
  <div class="relative">
    <div
      v-if="loading"
      class="flex h-80 items-center justify-center gap-2 text-sm text-toned"
    >
      <UIcon
        name="i-lucide-loader-circle"
        class="size-4 animate-spin"
      />
      Cargando agenda...
    </div>

    <AppointmentMonthGrid
      v-else-if="view === 'month'"
      :anchor-date="anchorDate"
      :appointments="appointments"
      @select="emit('select', $event)"
      @open-day="emit('openDay', $event)"
    />

    <AppointmentTimeGrid
      v-else
      :days="displayDays"
      :appointments="appointments"
      @select="emit('select', $event)"
      @create="emit('create', $event)"
    />

    <div
      v-if="!loading && !appointments.length"
      class="pointer-events-none absolute inset-x-0 top-28 z-10 flex justify-center"
    >
      <div class="rounded-full border border-default bg-default/95 px-3 py-1 text-xs font-medium text-toned shadow-sm">
        {{ emptyMessage }}
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 border-t border-default px-4 py-3">
      <p class="text-sm text-toned">
        {{ appointments.length }} {{ countLabel }} · Atención de 8:00 a. m. a 6:00 p. m.
      </p>
      <div class="flex flex-wrap items-center gap-3">
        <span
          v-for="statusOption in appointmentStatusOptions"
          :key="statusOption.value"
          class="flex items-center gap-1.5 text-xs text-toned"
        >
          <span
            class="size-2 rounded-full"
            :class="appointmentStatusDotClasses[statusOption.value]"
          />
          {{ statusOption.label }}
        </span>
      </div>
    </div>
  </div>
</template>
