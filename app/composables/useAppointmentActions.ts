import type { Appointment, AppointmentStatus } from '~/types/api'
import {
  appointmentActionMeta,
  availableAppointmentTransitions,
  isTerminalAppointment
} from '~/utils/appointment'

interface UseAppointmentActionsOptions {
  onChanged: () => Promise<void>
}

export function useAppointmentActions(options: UseAppointmentActionsOptions) {
  const { onChanged } = options
  const api = useApi()
  const apiError = useApiError()
  const toast = useToast()

  const updating = ref(false)
  const confirmOpen = ref(false)
  const pendingAction = ref<{ appointment: Appointment, status: AppointmentStatus } | null>(null)

  const actionMeta = computed(() => pendingAction.value
    ? appointmentActionMeta[pendingAction.value.status]
    : undefined)

  const confirmTitle = computed(() => actionMeta.value?.confirmTitle || 'Confirmar cambio de estado')
  const confirmIcon = computed(() => actionMeta.value?.icon || 'i-lucide-circle-alert')
  const confirmLabel = computed(() => actionMeta.value?.label || 'Confirmar')
  const confirmDescription = computed(() => {
    const pending = pendingAction.value
    if (!pending) return ''
    return `${pending.appointment.pet_name} · ${formatDate(pending.appointment.start_at)} `
      + `${formatTimeAmPm(pending.appointment.start_at)} pasará a `
      + `${appointmentStatusLabel(pending.status).toLowerCase()}.`
  })

  async function applyStatus(appointment: Appointment, status: AppointmentStatus): Promise<boolean> {
    updating.value = true
    try {
      await api.patch(`/appointments/${appointment.id}`, { status })
      const meta = appointmentActionMeta[status]
      toast.add({
        title: meta?.successTitle ?? 'Estado de la cita actualizado',
        color: 'success',
        icon: 'i-lucide-circle-check'
      })
      await onChanged()
      return true
    } catch (err) {
      toast.add({
        title: 'No se pudo cambiar el estado',
        description: apiError.message(err),
        color: 'error',
        icon: 'i-lucide-circle-alert'
      })
      return false
    } finally {
      updating.value = false
    }
  }

  function requestStatusChange(appointment: Appointment, status: AppointmentStatus) {
    if (isTerminalAppointment(appointment.status)) return
    if (!availableAppointmentTransitions(appointment).includes(status)) return

    const meta = appointmentActionMeta[status]
    if (meta?.destructive) {
      pendingAction.value = { appointment, status }
      confirmOpen.value = true
      return
    }
    void applyStatus(appointment, status)
  }

  async function confirmStatusChange() {
    const pending = pendingAction.value
    if (!pending) return
    const succeeded = await applyStatus(pending.appointment, pending.status)
    if (succeeded) {
      confirmOpen.value = false
      pendingAction.value = null
    }
  }

  return {
    updating,
    confirmOpen,
    confirmTitle,
    confirmIcon,
    confirmLabel,
    confirmDescription,
    requestStatusChange,
    confirmStatusChange
  }
}
