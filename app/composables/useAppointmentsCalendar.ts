import type { Appointment, AppointmentStatus, Paginated } from '~/types/api'
import type { CalendarView } from '~/utils/calendar'
import { calendarRange, shiftCalendarDate } from '~/utils/calendar'

interface UseAppointmentsCalendarOptions {
  view?: CalendarView
  date?: string
}

export async function useAppointmentsCalendar(options: UseAppointmentsCalendarOptions = {}) {
  const api = useApi()
  const view = ref<CalendarView>(options.view ?? 'week')
  const anchorDate = ref(options.date ?? todayInput())
  const statusFilter = ref<AppointmentStatus | undefined>()
  const range = computed(() => calendarRange(view.value, anchorDate.value))

  async function fetchAppointments(): Promise<Appointment[]> {
    const appointments: Appointment[] = []
    let page = 1
    let lastPage: number
    do {
      const query: Record<string, unknown> = {
        from: range.value.from,
        to: range.value.to,
        page
      }
      if (statusFilter.value) query.status = statusFilter.value
      const response = await api.get<Paginated<Appointment>>('/appointments', query)
      appointments.push(...response.data)
      lastPage = response.last_page
      page++
    } while (page <= lastPage)
    return appointments
  }

  const { data, pending, error, refresh } = await useAsyncData(
    'appointments-calendar',
    fetchAppointments,
    { watch: [range, statusFilter] }
  )

  const appointments = computed(() => data.value ?? [])

  function previousPeriod() {
    anchorDate.value = shiftCalendarDate(anchorDate.value, view.value, -1)
  }

  function nextPeriod() {
    anchorDate.value = shiftCalendarDate(anchorDate.value, view.value, 1)
  }

  function goToday() {
    anchorDate.value = todayInput()
  }

  function openDay(date: string) {
    anchorDate.value = date
    view.value = 'day'
  }

  return {
    view,
    anchorDate,
    range,
    statusFilter,
    appointments,
    pending,
    error,
    refresh,
    previousPeriod,
    nextPeriod,
    goToday,
    openDay
  }
}
