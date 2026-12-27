import type { Ref } from 'vue'
import type { Appointment, AppointmentAvailability } from '~/types/api'
import { appointmentStartTimeOptions } from '~/utils/appointment'

interface UseAppointmentAvailabilityOptions {
  open: Ref<boolean>
  date: () => string
  veterinarianId: () => string
  petId: () => string
  currentAppointment: () => Appointment | null
}

export function useAppointmentAvailability(options: UseAppointmentAvailabilityOptions) {
  const { open, date, veterinarianId, petId, currentAppointment } = options
  const api = useApi()
  const availableTimes = ref<string[] | null>(null)
  const loading = ref(false)
  let requestId = 0

  const timeOptions = computed(() => {
    if (!availableTimes.value) return []
    return appointmentStartTimeOptions.filter(option => availableTimes.value!.includes(option.value))
  })

  const canPickTime = computed(() => Boolean(
    veterinarianId()
    && !loading.value
    && timeOptions.value.length
  ))

  const timePlaceholder = computed(() => {
    if (!veterinarianId()) return 'Selecciona un veterinario primero'
    if (loading.value) return 'Cargando horas...'
    if (availableTimes.value && !availableTimes.value.length) return 'Sin horas disponibles'
    return 'Selecciona una hora'
  })

  // Pide al backend solo las horas libres; el propietario no necesita ver la agenda.
  async function loadAvailability() {
    const currentDate = date()
    const veterinarian = veterinarianId()
    const pet = petId()
    const current = currentAppointment()
    const currentRequest = ++requestId
    if (!currentDate || !veterinarian) {
      availableTimes.value = null
      loading.value = false
      return
    }

    loading.value = true
    try {
      const query: Record<string, unknown> = {
        date: currentDate,
        veterinarian_id: veterinarian
      }
      if (pet) query.pet_id = pet
      if (current) query.exclude_appointment_id = current.id
      const response = await api.get<{ data: AppointmentAvailability }>('/appointments/availability', query)
      if (currentRequest !== requestId) return
      availableTimes.value = response.data.available_times
    } catch {
      if (currentRequest !== requestId) return
      availableTimes.value = appointmentStartTimeOptions.map(option => option.value)
    } finally {
      if (currentRequest === requestId) loading.value = false
    }
  }

  function resetAvailability() {
    requestId++
    availableTimes.value = null
    loading.value = false
  }

  watch([open, date, veterinarianId, petId], ([isOpen]) => {
    if (isOpen) void loadAvailability()
    else resetAvailability()
  }, { flush: 'post', immediate: true })

  onScopeDispose(() => {
    requestId++
  })

  return {
    availableTimes,
    availabilityLoading: loading,
    timeOptions,
    canPickTime,
    timePlaceholder
  }
}
