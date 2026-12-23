<script setup lang="ts">
import type { Appointment } from '~/types/api'
import { appointmentCalendarClasses } from '~/utils/appointment'
import { WEEKDAY_SHORT, buildMonthGrid } from '~/utils/calendar'
import { toDateInput } from '~/utils/format'

const props = defineProps<{
  anchorDate: string
  appointments: Appointment[]
}>()

const emit = defineEmits<{
  select: [appointment: Appointment]
  openDay: [date: string]
}>()

const monthDays = computed(() => buildMonthGrid(props.anchorDate, todayInput()))

const eventsByDate = computed(() => {
  const map = new Map<string, Appointment[]>()
  for (const appointment of props.appointments) {
    const date = toDateInput(appointment.start_at)
    const list = map.get(date)
    if (list) list.push(appointment)
    else map.set(date, [appointment])
  }
  return map
})

function eventsFor(date: string): Appointment[] {
  return eventsByDate.value.get(date) ?? []
}
</script>

<template>
  <div class="overflow-x-auto">
    <div class="min-w-[760px]">
      <div class="grid grid-cols-7 gap-px border-b border-default bg-default">
        <div
          v-for="weekday in WEEKDAY_SHORT"
          :key="weekday"
          class="bg-default px-2 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-toned"
        >
          {{ weekday }}
        </div>
      </div>

      <div class="grid grid-cols-7 gap-px bg-default">
        <div
          v-for="day in monthDays"
          :key="day.date"
          class="min-h-28 cursor-pointer bg-default p-1.5 transition hover:bg-elevated/50"
          :class="day.isToday
            ? 'bg-primary/5'
            : day.isCurrentMonth
              ? ''
              : 'bg-elevated/30 text-toned'"
          @click="emit('openDay', day.date)"
        >
          <div class="flex items-center justify-between gap-1">
            <span
              class="inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold"
              :class="day.isToday
                ? 'bg-primary text-inverted'
                : day.isCurrentMonth
                  ? 'text-highlighted'
                  : 'text-toned'"
            >
              {{ day.dayNumber }}
            </span>
            <span
              v-if="eventsFor(day.date).length"
              class="text-[10px] font-medium text-toned"
            >
              {{ eventsFor(day.date).length }}
            </span>
          </div>

          <div class="mt-1 space-y-1">
            <button
              v-for="appointment in eventsFor(day.date).slice(0, 3)"
              :key="appointment.id"
              type="button"
              class="flex w-full items-center gap-1 overflow-hidden rounded-md px-1.5 py-0.5
                text-left text-[10px] transition"
              :class="appointmentCalendarClasses(appointment.status)"
              :title="`${appointment.pet_name} · ${appointment.reason}`"
              :aria-label="`${formatTimeAmPm(appointment.start_at)} ${appointment.pet_name}, ${appointment.reason}, ${appointmentStatusLabel(appointment.status)}`"
              @click.stop="emit('select', appointment)"
            >
              <span class="shrink-0 font-semibold">{{ formatTimeAmPm(appointment.start_at) }}</span>
              <span class="truncate font-medium">{{ appointment.pet_name }}</span>
            </button>
            <p
              v-if="eventsFor(day.date).length > 3"
              class="px-1 text-[10px] font-medium text-primary"
            >
              +{{ eventsFor(day.date).length - 3 }} más
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
