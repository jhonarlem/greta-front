import type { Appointment, AppointmentStatus } from '~/types/api'
import { minutesToTimeAmPm, toDateInput, todayInput } from '~/utils/format'

// Horario de atencion de la clinica: 8:00 a. m. a 6:00 p. m.
export const CLINIC_START_HOUR = 8
export const CLINIC_END_HOUR = 18
export const CLINIC_START_MINUTES = CLINIC_START_HOUR * 60
export const CLINIC_END_MINUTES = CLINIC_END_HOUR * 60
export const APPOINTMENT_DURATION_MINUTES = 30

export interface AppointmentStartTimeOption {
  label: string
  value: string
}

interface AppointmentActionMeta {
  label: string
  icon: string
  color: 'primary' | 'success' | 'error'
  destructive: boolean
  confirmTitle: string
  successTitle: string
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function timeLabelToMinutes(value: string | null | undefined): number | null {
  const match = /^(\d{2}):(\d{2})/.exec(value ?? '')
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

export function minutesToTimeLabel(value: number): string {
  const normalized = ((value % 1440) + 1440) % 1440
  return `${pad(Math.floor(normalized / 60))}:${pad(normalized % 60)}`
}

// Solo se ofrecen inicios dentro del horario de atencion con duracion de 30 minutos.
export const appointmentStartTimeOptions: AppointmentStartTimeOption[] = Array.from(
  { length: (CLINIC_END_MINUTES - CLINIC_START_MINUTES) / APPOINTMENT_DURATION_MINUTES },
  (_, index) => {
    const minutes = CLINIC_START_MINUTES + index * APPOINTMENT_DURATION_MINUTES
    return {
      label: minutesToTimeAmPm(minutes),
      value: minutesToTimeLabel(minutes)
    }
  }
)

export const appointmentTransitions: Record<AppointmentStatus, AppointmentStatus[]> = {
  programada: ['en_atencion', 'cancelada', 'no_asistio'],
  en_atencion: ['completada'],
  completada: [],
  cancelada: [],
  no_asistio: []
}

export const appointmentActionMeta: Partial<Record<AppointmentStatus, AppointmentActionMeta>> = {
  en_atencion: {
    label: 'Iniciar atención',
    icon: 'i-lucide-play',
    color: 'primary',
    destructive: false,
    confirmTitle: '',
    successTitle: 'Cita en atención'
  },
  completada: {
    label: 'Completar cita',
    icon: 'i-lucide-circle-check',
    color: 'success',
    destructive: false,
    confirmTitle: '',
    successTitle: 'Cita completada'
  },
  cancelada: {
    label: 'Cancelar cita',
    icon: 'i-lucide-calendar-x',
    color: 'error',
    destructive: true,
    confirmTitle: 'Cancelar cita',
    successTitle: 'Cita cancelada'
  },
  no_asistio: {
    label: 'No asistió',
    icon: 'i-lucide-user-x',
    color: 'error',
    destructive: true,
    confirmTitle: 'Marcar cita como no asistió',
    successTitle: 'Cita marcada como no asistió'
  }
}

export const appointmentStatusDotClasses: Record<AppointmentStatus, string> = {
  programada: 'bg-info',
  en_atencion: 'bg-warning',
  completada: 'bg-success',
  cancelada: 'bg-error',
  no_asistio: 'bg-no-show'
}

export function isTerminalAppointment(status: AppointmentStatus): boolean {
  return appointmentTransitions[status].length === 0
}

export function isAppointmentToday(
  startAt: string | null | undefined,
  today = todayInput()
): boolean {
  return Boolean(startAt) && toDateInput(startAt) === today
}

// Atender o marcar no asistio solo se permite el dia de la cita; cancelar sigue disponible.
export function availableAppointmentTransitions(
  appointment: Pick<Appointment, 'status' | 'start_at'>,
  today = todayInput()
): AppointmentStatus[] {
  const transitions = appointmentTransitions[appointment.status] ?? []
  if (isAppointmentToday(appointment.start_at, today)) return transitions
  return transitions.filter(status => status === 'cancelada')
}

export function appointmentCalendarClasses(status: AppointmentStatus): string {
  switch (status) {
    case 'programada':
      return 'bg-info/15 text-info hover:bg-info/25'
    case 'en_atencion':
      return 'bg-warning/20 text-warning hover:bg-warning/30'
    case 'completada':
      return 'bg-success/15 text-success hover:bg-success/25'
    case 'cancelada':
      return 'bg-error/10 text-error hover:bg-error/20'
    case 'no_asistio':
      return 'bg-no-show/15 text-no-show hover:bg-no-show/25'
    default:
      return 'bg-elevated text-toned hover:bg-elevated/80'
  }
}

export function appointmentDurationLabel(startAt: string, endAt: string): string {
  const minutes = Math.max(0, Math.round((new Date(endAt).getTime() - new Date(startAt).getTime()) / 60000))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!rest) return `${hours} h`
  return `${hours} h ${rest} min`
}
