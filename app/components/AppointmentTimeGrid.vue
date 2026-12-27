<script setup lang="ts">
import type { Appointment } from '~/types/api'
import type { CalendarDay, CalendarSlot, PositionedAppointment } from '~/utils/calendar'
import {
  APPOINTMENT_DURATION_MINUTES,
  CLINIC_END_HOUR,
  CLINIC_START_HOUR,
  appointmentCalendarClasses
} from '~/utils/appointment'
import { HOUR_HEIGHT, positionAppointmentsForDay } from '~/utils/calendar'

const props = defineProps<{
  days: CalendarDay[]
  appointments: Appointment[]
}>()

const emit = defineEmits<{
  select: [appointment: Appointment]
  create: [slot: CalendarSlot]
}>()

const startHour = CLINIC_START_HOUR
const endHour = CLINIC_END_HOUR
const rangeStart = startHour * 60
const rangeEnd = endHour * 60
const hours = Array.from({ length: endHour - startHour }, (_, index) => startHour + index)
const totalHeight = (endHour - startHour) * HOUR_HEIGHT
const hourStyle = { height: `${HOUR_HEIGHT}px` }
const gridStyle = computed(() => ({
  gridTemplateColumns: `76px repeat(${props.days.length}, minmax(0, 1fr))`
}))
const minWidth = computed(() => props.days.length === 1 ? '320px' : '880px')

const dayColumns = computed(() => props.days.map(day => ({
  ...day,
  events: positionAppointmentsForDay(props.appointments, day.date, rangeStart, rangeEnd)
})))

// Convierte el clic en una franja libre en una cita de 30 minutos.
function handleColumnClick(dayDate: string, event: MouseEvent) {
  const column = event.currentTarget as HTMLElement | null
  if (!column) return
  const rect = column.getBoundingClientRect()
  const ratio = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 0.999)
  const rawMinutes = rangeStart + ratio * (rangeEnd - rangeStart)
  const startMinutes = Math.min(
    Math.floor(rawMinutes / 30) * 30,
    Math.max(rangeStart, rangeEnd - 30)
  )
  emit('create', {
    date: dayDate,
    startMinutes,
    endMinutes: Math.min(startMinutes + APPOINTMENT_DURATION_MINUTES, rangeEnd)
  })
}

function eventStyle(event: PositionedAppointment) {
  const width = 100 / event.lanes
  return {
    top: `${event.top}px`,
    height: `${event.height}px`,
    left: `${event.lane * width}%`,
    width: `${width}%`
  }
}
</script>

<template>
  <div class="overflow-x-auto">
    <div :style="{ minWidth }">
      <div
        class="grid border-b border-default"
        :style="gridStyle"
      >
        <div class="border-e border-default" />
        <div
          v-for="day in days"
          :key="day.date"
          class="border-e border-default px-2 py-3 text-center last:border-e-0"
          :class="day.isToday ? 'bg-primary/5' : ''"
        >
          <p class="text-[11px] font-medium uppercase tracking-wide text-toned">
            {{ day.weekday }}
          </p>
          <span
            class="mt-1 inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold"
            :class="day.isToday ? 'bg-primary text-inverted' : 'text-highlighted'"
          >
            {{ day.dayNumber }}
          </span>
        </div>
      </div>

      <div
        class="grid"
        :style="gridStyle"
      >
        <div
          class="relative border-e border-default"
          :style="{ height: `${totalHeight}px` }"
        >
          <div
            v-for="hour in hours"
            :key="hour"
            class="relative border-b border-default/60 last:border-b-0"
            :style="hourStyle"
          >
            <span class="absolute end-1.5 top-1 text-[10px] font-medium text-toned">
              {{ minutesToTimeAmPm(hour * 60) }}
            </span>
          </div>
        </div>

        <div
          v-for="day in dayColumns"
          :key="day.date"
          class="relative border-e border-default last:border-e-0"
          :class="day.isToday ? 'bg-primary/5' : ''"
          :style="{ height: `${totalHeight}px` }"
          @click="handleColumnClick(day.date, $event)"
        >
          <div
            v-for="hour in hours"
            :key="hour"
            class="border-b border-default/60 last:border-b-0"
            :style="hourStyle"
          />

          <div
            v-for="event in day.events"
            :key="event.appointment.id"
            class="absolute p-px"
            :style="eventStyle(event)"
          >
            <button
              type="button"
              class="flex h-full w-full flex-col justify-center overflow-hidden rounded-lg px-1.5
                text-left shadow-sm transition"
              :class="appointmentCalendarClasses(event.appointment.status)"
              :title="`${event.appointment.pet_name} · ${event.appointment.reason}`"
              :aria-label="`${formatTimeAmPm(event.appointment.start_at)} ${event.appointment.pet_name}, ${event.appointment.reason}, ${appointmentStatusLabel(event.appointment.status)}`"
              @click.stop="emit('select', event.appointment)"
            >
              <span class="truncate text-[10px] font-semibold leading-none">
                {{ formatTimeAmPm(event.appointment.start_at) }}
              </span>
              <span class="truncate text-[11px] font-semibold leading-tight">
                {{ event.appointment.pet_name }}
              </span>
              <span
                v-if="event.height >= 48"
                class="truncate text-[10px] leading-tight opacity-80"
              >
                {{ event.appointment.veterinarian_name }}
              </span>
              <span
                v-if="event.height >= 64"
                class="truncate text-[10px] leading-tight opacity-80"
              >
                {{ event.appointment.reason }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
