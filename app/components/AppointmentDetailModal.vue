<script setup lang="ts">
import type { Appointment, AppointmentStatus } from '~/types/api'
import {
  appointmentActionMeta,
  appointmentDurationLabel,
  availableAppointmentTransitions
} from '~/utils/appointment'

const props = defineProps<{
  appointment: Appointment | null
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  edit: []
  status: [status: AppointmentStatus]
}>()

const auth = useAuthStore()

const canManageAppointments = computed(() => auth.isAdmin || auth.isVeterinario)
const canEdit = computed(() => Boolean(
  props.appointment
  && props.appointment.status === 'programada'
  && canManageAppointments.value
))

const availableStatuses = computed<AppointmentStatus[]>(() => {
  const current = props.appointment
  if (!current) return []
  if (auth.isPropietario) {
    return current.status === 'programada' ? ['cancelada'] : []
  }
  if (!canManageAppointments.value) return []
  return availableAppointmentTransitions(current)
})

const statusActions = computed(() => availableStatuses.value
  .map((status) => {
    const meta = appointmentActionMeta[status]
    return meta ? { status, ...meta } : null
  })
  .filter(action => action !== null))

const statusIconClasses: Record<AppointmentStatus, string> = {
  programada: 'bg-info/10 text-info',
  en_atencion: 'bg-warning/10 text-warning',
  completada: 'bg-success/10 text-success',
  cancelada: 'bg-error/10 text-error',
  no_asistio: 'bg-no-show/10 text-no-show'
}
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    title="Detalle de la cita"
    :description="appointment
      ? `${formatDate(appointment.start_at)} · ${formatTimeAmPm(appointment.start_at)} – ${formatTimeAmPm(appointment.end_at)}`
      : undefined"
    :ui="{ footer: 'flex-wrap justify-end gap-2', content: 'max-w-2xl', body: 'max-h-[70vh] overflow-y-auto' }"
  >
    <template #body>
      <div
        v-if="appointment"
        class="space-y-4"
      >
        <div class="flex items-start gap-4 rounded-xl border border-default bg-elevated/30 p-4">
          <span
            class="flex size-11 shrink-0 items-center justify-center rounded-xl"
            :class="statusIconClasses[appointment.status]"
          >
            <UIcon
              name="i-lucide-calendar-clock"
              class="size-5"
            />
          </span>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge
                :label="appointmentStatusLabel(appointment.status)"
                :color="appointmentStatusColor(appointment.status)"
                variant="subtle"
              />
            </div>
            <h3 class="mt-2 text-base font-semibold text-highlighted">
              {{ appointment.pet_name }}
            </h3>
            <p class="mt-1 text-sm text-toned">
              {{ appointment.owner_name }} · {{ appointment.veterinarian_name }}
            </p>
          </div>
        </div>

        <HistoryDetailSection
          title="Horario y duración"
          icon="i-lucide-clock"
          color="primary"
        >
          <div class="grid gap-4 sm:grid-cols-4">
            <DetailField
              label="Fecha"
              :value="formatDate(appointment.start_at)"
            />
            <DetailField
              label="Inicio"
              :value="formatTimeAmPm(appointment.start_at)"
            />
            <DetailField
              label="Fin"
              :value="formatTimeAmPm(appointment.end_at)"
            />
            <DetailField
              label="Duración"
              :value="appointmentDurationLabel(appointment.start_at, appointment.end_at)"
            />
          </div>
        </HistoryDetailSection>

        <HistoryDetailSection
          title="Motivo"
          icon="i-lucide-notebook-pen"
          color="warning"
        >
          <p class="text-sm text-highlighted">
            {{ appointment.reason }}
          </p>
        </HistoryDetailSection>
      </div>
    </template>

    <template #footer>
      <UButton
        v-if="canEdit"
        label="Editar cita"
        icon="i-lucide-pencil"
        color="neutral"
        variant="subtle"
        @click="emit('edit')"
      />
      <UButton
        v-for="action in statusActions"
        :key="action.status"
        :label="action.label"
        :icon="action.icon"
        :color="action.color"
        :variant="action.destructive ? 'subtle' : 'solid'"
        @click="emit('status', action.status)"
      />
      <UButton
        label="Cerrar"
        icon="i-lucide-x"
        color="neutral"
        variant="subtle"
        @click="open = false"
      />
    </template>
  </UModal>
</template>
