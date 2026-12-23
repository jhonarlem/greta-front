import type { DateValue } from '@internationalized/date'
import type { Ref } from 'vue'
import type { Appointment } from '~/types/api'
import type { CalendarSlot } from '~/utils/calendar'
import { addDaysToInput } from '~/utils/calendar'
import {
  APPOINTMENT_DURATION_MINUTES,
  CLINIC_END_MINUTES,
  CLINIC_START_MINUTES,
  appointmentStartTimeOptions,
  minutesToTimeLabel,
  timeLabelToMinutes
} from '~/utils/appointment'
import { dateTimeInputToIso } from '~/utils/format'

interface UseAppointmentFormOptions {
  open: Ref<boolean>
  appointment: () => Appointment | null
  presetSlot?: () => CalendarSlot | undefined
  presetPetId?: () => string | undefined
  onSaved: (message: string) => void
}

export function useAppointmentForm(options: UseAppointmentFormOptions) {
  const { open, appointment, presetSlot, presetPetId, onSaved } = options
  const auth = useAuthStore()
  const api = useApi()
  const apiError = useApiError()

  const emptyForm = () => ({
    pet_id: '',
    veterinarian_id: '',
    date: '',
    start_time: '',
    reason: ''
  })

  const form = reactive(emptyForm())
  const saving = ref(false)
  const formError = ref('')
  const preferredStartTime = ref('')

  const editing = computed(() => Boolean(appointment()))
  const dateValue = computed<DateValue | undefined>({
    get: () => toCalendarDate(form.date),
    set: (value) => {
      form.date = calendarDateToInput(value)
    }
  })

  // En edicion el veterinario no puede reasignar mascota ni veterinario.
  const canAssignPet = computed(() => !editing.value || auth.isAdmin)
  const canAssignVeterinarian = computed(() => !auth.isVeterinario && (!editing.value || auth.isAdmin))

  const {
    availableTimes,
    availabilityLoading,
    timeOptions,
    canPickTime,
    timePlaceholder
  } = useAppointmentAvailability({
    open,
    date: () => form.date,
    veterinarianId: () => form.veterinarian_id,
    petId: () => form.pet_id,
    currentAppointment: appointment
  })

  const {
    petOptions,
    petSearch,
    petsLoading,
    loadPets,
    ensurePetOption,
    resetSearch
  } = useAppointmentPets({
    open,
    selectedPetId: () => form.pet_id,
    currentAppointment: appointment
  })

  const { vetOptions, vetsLoading, loadVets } = useAppointmentVeterinarians({
    currentAppointment: appointment
  })

  watch(availableTimes, (times) => {
    if (!times) return
    if (preferredStartTime.value) {
      if (!form.start_time && times.includes(preferredStartTime.value)) {
        form.start_time = preferredStartTime.value
      }
      preferredStartTime.value = ''
    }
    if (form.start_time && !times.includes(form.start_time)) {
      form.start_time = ''
    }
  })

  function defaultSlot(dateInput?: string, startMinutes?: number): CalendarSlot {
    let date = dateInput || todayInput()
    let start = startMinutes
    if (start === undefined) {
      const nowMinutes = timeLabelToMinutes(formatTime(new Date().toISOString())) ?? CLINIC_START_MINUTES
      start = Math.ceil((nowMinutes + 1) / 30) * 30
      if (start < CLINIC_START_MINUTES) start = CLINIC_START_MINUTES
      if (start >= CLINIC_END_MINUTES) {
        date = addDaysToInput(date, 1)
        start = CLINIC_START_MINUTES
      }
    } else {
      start = Math.floor(start / 30) * 30
    }
    const normalizedStart = ((start % 1440) + 1440) % 1440
    return {
      date,
      startMinutes: normalizedStart,
      endMinutes: Math.min(normalizedStart + APPOINTMENT_DURATION_MINUTES, 24 * 60 - 1)
    }
  }

  watch(open, (isOpen) => {
    if (!isOpen) {
      preferredStartTime.value = ''
      return
    }
    formError.value = ''
    resetSearch()

    const current = appointment()
    if (current) {
      const currentTime = formatTime(current.start_at)
      preferredStartTime.value = ''
      Object.assign(form, {
        pet_id: current.pet_id,
        veterinarian_id: current.veterinarian_id,
        date: toDateInput(current.start_at),
        start_time: appointmentStartTimeOptions.some(option => option.value === currentTime)
          ? currentTime
          : '',
        reason: current.reason
      })
    } else {
      const preset = presetSlot?.()
      const slot = preset ?? defaultSlot()
      const startTime = minutesToTimeLabel(slot.startMinutes)
      preferredStartTime.value = appointmentStartTimeOptions.some(option => option.value === startTime)
        ? startTime
        : ''
      Object.assign(form, {
        pet_id: presetPetId?.() || '',
        veterinarian_id: '',
        date: slot.date,
        start_time: '',
        reason: ''
      })
    }

    void loadVets().then((selfVetId) => {
      if (selfVetId && !current) form.veterinarian_id = selfVetId
    })
    void loadPets().then(() => {
      if (!current && form.pet_id) void ensurePetOption(form.pet_id)
    })
  }, { immediate: true })

  async function save() {
    formError.value = ''
    const current = appointment()

    if (current && current.status !== 'programada') {
      formError.value = 'Solo se pueden editar citas programadas.'
      return
    }
    if (current && !auth.isAdmin && !auth.isVeterinario) {
      formError.value = 'Solo puedes cancelar tu cita.'
      return
    }
    if (!form.pet_id) {
      formError.value = 'Selecciona una mascota.'
      return
    }
    if (!form.veterinarian_id) {
      formError.value = 'Selecciona un veterinario.'
      return
    }
    if (!form.date) {
      formError.value = 'Selecciona la fecha de la cita.'
      return
    }
    if (!form.start_time) {
      formError.value = availabilityLoading.value
        ? 'Espera a que carguen las horas disponibles.'
        : 'Selecciona la hora de inicio.'
      return
    }

    const startMinutes = timeLabelToMinutes(form.start_time)
    if (startMinutes === null) {
      formError.value = 'Selecciona la hora de inicio.'
      return
    }
    if (startMinutes % 60 !== 0 && startMinutes % 60 !== 30) {
      formError.value = 'La hora de inicio debe ser en punto o media hora.'
      return
    }
    if (startMinutes < CLINIC_START_MINUTES
      || startMinutes + APPOINTMENT_DURATION_MINUTES > CLINIC_END_MINUTES) {
      formError.value = 'El horario de atención es de 8:00 a. m. a 6:00 p. m.'
      return
    }
    if (availableTimes.value && !availableTimes.value.includes(form.start_time)) {
      formError.value = 'Esa hora ya no está disponible. Selecciona otra.'
      return
    }

    const reason = form.reason.trim()
    if (!reason) {
      formError.value = 'El motivo es obligatorio.'
      return
    }

    const startAt = dateTimeInputToIso(form.date, form.start_time)
    const endAt = dateTimeInputToIso(
      form.date,
      minutesToTimeLabel(startMinutes + APPOINTMENT_DURATION_MINUTES)
    )
    if (!startAt || !endAt) {
      formError.value = 'La fecha y hora de la cita no son válidas.'
      return
    }
    if (!auth.isAdmin && new Date(startAt).getTime() < Date.now()) {
      formError.value = 'No puedes agendar una cita en el pasado.'
      return
    }

    const payload: Record<string, unknown> = {
      start_at: startAt,
      end_at: endAt,
      reason
    }
    if (!current || auth.isAdmin) {
      payload.pet_id = form.pet_id
      payload.veterinarian_id = form.veterinarian_id
    }

    saving.value = true
    try {
      if (current) {
        await api.patch(`/appointments/${current.id}`, payload)
        onSaved('Cita actualizada')
      } else {
        await api.post('/appointments', payload)
        onSaved('Cita agendada')
      }
      open.value = false
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos guardar la cita.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    dateValue,
    editing,
    timeOptions,
    availabilityLoading,
    canPickTime,
    timePlaceholder,
    petOptions,
    petSearch,
    petsLoading,
    vetOptions,
    vetsLoading,
    canAssignPet,
    canAssignVeterinarian,
    saving,
    formError,
    save
  }
}
