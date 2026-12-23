import type { Appointment } from '~/types/api'
import { APPOINTMENT_DURATION_MINUTES, timeLabelToMinutes } from '~/utils/appointment'
import { formatDate, formatDateLong, formatMonthYear, formatTime, toDateInput } from '~/utils/format'

export const HOUR_HEIGHT = 76

export const WEEKDAY_SHORT = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']

export type CalendarView = 'day' | 'week' | 'month'

export interface CalendarDay {
  date: string
  weekday: string
  dayNumber: number
  isToday: boolean
}

export interface MonthCalendarDay extends CalendarDay {
  isCurrentMonth: boolean
}

export interface CalendarRange {
  from: string
  to: string
}

export interface CalendarSlot {
  date: string
  startMinutes: number
  endMinutes: number
}

export interface PositionedAppointment {
  appointment: Appointment
  top: number
  height: number
  lane: number
  lanes: number
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function parseDateInput(value: string): { year: number, month: number, day: number, weekday: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (!year || !month || !day) return null
  const date = new Date(Date.UTC(year, month - 1, day))
  if (Number.isNaN(date.getTime())) return null
  return { year, month, day, weekday: date.getUTCDay() }
}

export function addDaysToInput(value: string, days: number): string {
  const parsed = parseDateInput(value)
  if (!parsed) return value
  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day + days))
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

// La semana de la agenda siempre empieza en lunes para mostrar de lun a dom.
export function startOfWeekInput(value: string): string {
  const parsed = parseDateInput(value)
  if (!parsed) return value
  const offset = (parsed.weekday + 6) % 7
  return addDaysToInput(value, -offset)
}

export function buildDay(date: string, today: string): CalendarDay {
  const parsed = parseDateInput(date)
  const weekdayIndex = parsed ? (parsed.weekday + 6) % 7 : 0
  return {
    date,
    weekday: WEEKDAY_SHORT[weekdayIndex] ?? '',
    dayNumber: parsed?.day ?? 0,
    isToday: date === today
  }
}

export function buildWeekDays(weekStart: string, today: string): CalendarDay[] {
  return Array.from({ length: 7 }, (_, index) => buildDay(addDaysToInput(weekStart, index), today))
}

export function startOfMonthInput(value: string): string {
  const parsed = parseDateInput(value)
  if (!parsed) return value
  return `${parsed.year}-${pad(parsed.month)}-01`
}

export function endOfMonthInput(value: string): string {
  const parsed = parseDateInput(value)
  if (!parsed) return value
  const lastDay = new Date(Date.UTC(parsed.year, parsed.month, 0)).getUTCDate()
  return `${parsed.year}-${pad(parsed.month)}-${pad(lastDay)}`
}

export function addMonthsToInput(value: string, months: number): string {
  const parsed = parseDateInput(value)
  if (!parsed) return value
  const target = new Date(Date.UTC(parsed.year, parsed.month - 1 + months, 1))
  const year = target.getUTCFullYear()
  const month = target.getUTCMonth() + 1
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return `${year}-${pad(month)}-${pad(Math.min(parsed.day, lastDay))}`
}

export function buildMonthGrid(anchorDate: string, today: string): MonthCalendarDay[] {
  const monthStart = startOfMonthInput(anchorDate)
  const monthKey = monthStart.slice(0, 7)
  const gridStart = startOfWeekInput(monthStart)
  return Array.from({ length: 42 }, (_, index) => {
    const date = addDaysToInput(gridStart, index)
    return {
      ...buildDay(date, today),
      isCurrentMonth: date.slice(0, 7) === monthKey
    }
  })
}

export function calendarRange(view: CalendarView, anchorDate: string): CalendarRange {
  switch (view) {
    case 'day':
      return { from: anchorDate, to: anchorDate }
    case 'week': {
      const start = startOfWeekInput(anchorDate)
      return { from: start, to: addDaysToInput(start, 6) }
    }
    default:
      return { from: startOfMonthInput(anchorDate), to: endOfMonthInput(anchorDate) }
  }
}

export function shiftCalendarDate(anchorDate: string, view: CalendarView, direction: -1 | 1): string {
  switch (view) {
    case 'day':
      return addDaysToInput(anchorDate, direction)
    case 'week':
      return addDaysToInput(anchorDate, direction * 7)
    default:
      return addMonthsToInput(anchorDate, direction)
  }
}

export function isCurrentCalendarPeriod(view: CalendarView, anchorDate: string, today: string): boolean {
  return calendarRange(view, anchorDate).from === calendarRange(view, today).from
}

export function calendarPeriodLabel(view: CalendarView, anchorDate: string): string {
  const range = calendarRange(view, anchorDate)
  switch (view) {
    case 'day':
      return formatDateLong(range.from)
    case 'week':
      return `${formatDate(range.from)} – ${formatDate(range.to)}`
    default:
      return formatMonthYear(range.from)
  }
}

function appointmentStartMinutes(appointment: Appointment): number {
  return timeLabelToMinutes(formatTime(appointment.start_at)) ?? 0
}

function appointmentEndMinutes(appointment: Appointment): number {
  return appointmentStartMinutes(appointment) + APPOINTMENT_DURATION_MINUTES
}

// Acomoda citas solapadas del mismo dia en carriles para que todas se vean.
export function positionAppointmentsForDay(
  appointments: Appointment[],
  dayDate: string,
  rangeStart: number,
  rangeEnd: number
): PositionedAppointment[] {
  const items = appointments
    .filter(appointment => toDateInput(appointment.start_at) === dayDate)
    .map((appointment) => {
      const rawStart = appointmentStartMinutes(appointment)
      const rawEnd = Math.max(rawStart + 15, appointmentEndMinutes(appointment))
      const start = Math.max(rangeStart, Math.min(rawStart, rangeEnd - 15))
      const end = Math.max(start + 15, Math.min(rawEnd, rangeEnd))
      return { appointment, start, end }
    })
    .sort((left, right) => left.start - right.start
      || left.end - right.end
      || left.appointment.id.localeCompare(right.appointment.id))

  const positioned: PositionedAppointment[] = []
  let index = 0
  while (index < items.length) {
    const group = [items[index]!]
    let groupEnd = items[index]!.end
    index++
    while (index < items.length && items[index]!.start < groupEnd) {
      group.push(items[index]!)
      groupEnd = Math.max(groupEnd, items[index]!.end)
      index++
    }

    const laneEnds: number[] = []
    const lanes = group.map((item) => {
      let lane = laneEnds.findIndex(end => end <= item.start)
      if (lane === -1) {
        lane = laneEnds.length
        laneEnds.push(item.end)
      } else {
        laneEnds[lane] = item.end
      }
      return { item, lane }
    })

    for (const { item, lane } of lanes) {
      positioned.push({
        appointment: item.appointment,
        top: ((item.start - rangeStart) / 60) * HOUR_HEIGHT,
        height: Math.max(((item.end - item.start) / 60) * HOUR_HEIGHT, 26),
        lane,
        lanes: laneEnds.length
      })
    }
  }

  return positioned
}
