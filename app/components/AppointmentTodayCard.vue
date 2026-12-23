<script setup lang="ts">
import type { Appointment, AppointmentStatus } from '~/types/api'

withDefaults(defineProps<{
  appointments: Appointment[]
  total: number
  loading?: boolean
}>(), {
  loading: false
})

const emit = defineEmits<{
  changed: []
}>()

const router = useRouter()
const detailOpen = ref(false)
const selectedAppointment = ref<Appointment | null>(null)

function openDetail(appointment: Appointment) {
  selectedAppointment.value = appointment
  detailOpen.value = true
}

const {
  updating,
  confirmOpen,
  confirmTitle,
  confirmIcon,
  confirmLabel,
  confirmDescription,
  requestStatusChange,
  confirmStatusChange
} = useAppointmentActions({
  onChanged: async () => {
    emit('changed')
  }
})

function handleEdit() {
  const appointment = selectedAppointment.value
  detailOpen.value = false
  if (!appointment) return
  void router.push({
    path: '/citas',
    query: {
      fecha: toDateInput(appointment.start_at),
      editar: appointment.id
    }
  })
}

function handleStatus(status: AppointmentStatus) {
  const appointment = selectedAppointment.value
  detailOpen.value = false
  if (appointment) requestStatusChange(appointment, status)
}
</script>

<template>
  <div>
    <UCard class="h-full">
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold text-highlighted">
              Agenda de hoy
            </h2>
            <p class="text-sm text-toned">
              {{ total }} citas programadas
            </p>
          </div>
          <UButton
            to="/citas"
            label="Ver agenda"
            color="neutral"
            variant="ghost"
            trailing-icon="i-lucide-arrow-right"
            size="sm"
          />
        </div>
      </template>

      <div
        v-if="loading"
        class="space-y-3"
      >
        <USkeleton
          v-for="i in 3"
          :key="i"
          class="h-16 w-full"
        />
      </div>

      <EmptyState
        v-else-if="!appointments.length"
        icon="i-lucide-calendar-check"
        title="Sin citas para hoy"
        description="Cuando agenden una cita aparecerá aquí con su horario y estado."
      >
        <UButton
          to="/citas?nueva=1"
          label="Agendar cita"
          icon="i-lucide-plus"
          size="md"
        />
      </EmptyState>

      <div
        v-else
        class="space-y-2.5"
      >
        <button
          v-for="appointment in appointments"
          :key="appointment.id"
          type="button"
          class="group relative flex w-full items-start gap-3 overflow-hidden rounded-xl border border-default bg-elevated/30 p-3 text-left
            transition hover:border-primary/30 hover:bg-elevated/60 sm:items-center"
          @click="openDetail(appointment)"
        >
          <div
            class="flex min-w-[6.5rem] shrink-0 flex-col items-center justify-center rounded-lg px-2.5 py-1.5 text-center"
            :class="appointmentCalendarClasses(appointment.status)"
          >
            <span class="whitespace-nowrap text-[13px] font-bold leading-tight">
              {{ formatTimeAmPm(appointment.start_at) }}
            </span>
            <span class="text-[10px] leading-tight opacity-80">30 min</span>
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p class="truncate text-sm font-semibold text-highlighted">
                {{ appointment.pet_name }}
              </p>
              <UBadge
                :label="appointmentStatusLabel(appointment.status)"
                :color="appointmentStatusColor(appointment.status)"
                variant="subtle"
                size="sm"
              />
            </div>
            <p class="mt-0.5 truncate text-sm text-toned">
              {{ appointment.reason }}
            </p>
            <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-toned">
              <span class="inline-flex min-w-0 items-center gap-1">
                <UIcon
                  name="i-lucide-user-round"
                  class="size-3.5 shrink-0"
                />
                <span class="truncate">{{ appointment.owner_name }}</span>
              </span>
              <span class="inline-flex min-w-0 items-center gap-1">
                <UIcon
                  name="i-lucide-stethoscope"
                  class="size-3.5 shrink-0"
                />
                <span class="truncate">{{ appointment.veterinarian_name }}</span>
              </span>
            </div>
          </div>
          <UIcon
            name="i-lucide-chevron-right"
            class="mt-1 size-4 shrink-0 text-toned transition group-hover:translate-x-0.5 group-hover:text-primary sm:mt-0"
          />
        </button>
      </div>
    </UCard>

    <AppointmentDetailModal
      v-model="detailOpen"
      :appointment="selectedAppointment"
      @edit="handleEdit"
      @status="handleStatus"
    />

    <ConfirmModal
      v-model="confirmOpen"
      :title="confirmTitle"
      :description="confirmDescription"
      :confirm-label="confirmLabel"
      :confirm-icon="confirmIcon"
      color="error"
      :loading="updating"
      @confirm="confirmStatusChange"
    />
  </div>
</template>
