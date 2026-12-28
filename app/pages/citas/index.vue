<script setup lang="ts">
import type { Appointment, AppointmentStatus } from '~/types/api'
import type { CalendarSlot } from '~/utils/calendar'

definePageMeta({
  title: 'Agenda'
})

const auth = useAuthStore()
const apiError = useApiError()
const toast = useToast()
const route = useRoute()
const router = useRouter()
const requestedDate = typeof route.query.fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(route.query.fecha)
  ? route.query.fecha
  : undefined

const {
  view,
  anchorDate,
  statusFilter,
  appointments,
  pending,
  error,
  refresh,
  openDay
} = useAppointmentsCalendar({
  view: requestedDate ? 'day' : 'week',
  date: requestedDate
})

const formOpen = ref(false)
const editing = ref<Appointment | null>(null)
const presetSlot = ref<CalendarSlot | undefined>()
const presetPetId = ref<string | undefined>()

function openCreate(slot?: CalendarSlot, petId?: string) {
  editing.value = null
  presetSlot.value = slot
  presetPetId.value = petId
  formOpen.value = true
}

function openEdit(appointment: Appointment) {
  if (appointment.status !== 'programada') return
  if (!auth.isAdmin && !auth.isVeterinario) return
  editing.value = appointment
  presetSlot.value = undefined
  presetPetId.value = undefined
  formOpen.value = true
}

async function handleSaved(message: string) {
  toast.add({ title: message, color: 'success', icon: 'i-lucide-circle-check' })
  await refresh()
}

const detailOpen = ref(false)
const selectedAppointment = ref<Appointment | null>(null)

function openDetail(appointment: Appointment) {
  selectedAppointment.value = appointment
  detailOpen.value = true
}

function handleCalendarCreate(slot: CalendarSlot) {
  openCreate(slot)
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
} = useAppointmentActions({ onChanged: refresh })

function handleDetailEdit() {
  const appointment = selectedAppointment.value
  detailOpen.value = false
  if (appointment) openEdit(appointment)
}

function handleDetailStatus(status: AppointmentStatus) {
  const appointment = selectedAppointment.value
  detailOpen.value = false
  if (appointment) requestStatusChange(appointment, status)
}

function openEditFromQuery() {
  const editId = typeof route.query.editar === 'string' ? route.query.editar : ''
  if (!editId || pending.value) return
  const appointment = appointments.value.find(item => item.id === editId)
  if (!appointment) return
  openEdit(appointment)
  const query = { ...route.query }
  delete query.editar
  void router.replace({ query })
}

onMounted(() => {
  if (route.query.nueva === '1') {
    openCreate(undefined, typeof route.query.pet_id === 'string' ? route.query.pet_id : undefined)
  }
})

watch([pending, appointments], openEditFromQuery, { immediate: true })
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Agenda"
      description="Calendario de citas por día, semana y mes. Haz clic en una cita para ver el detalle o en un horario libre para agendar."
    >
      <UButton
        label="Nueva cita"
        icon="i-lucide-calendar-plus"
        color="primary"
        @click="openCreate()"
      />
    </PageHeader>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="apiError.message(error, 'No pudimos cargar la agenda.')"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <AppointmentFilters
        v-model:view="view"
        v-model:anchor-date="anchorDate"
        v-model:status="statusFilter"
      />

      <AppointmentCalendar
        :appointments="appointments"
        :view="view"
        :anchor-date="anchorDate"
        :loading="pending"
        @select="openDetail"
        @create="handleCalendarCreate"
        @open-day="openDay"
      />
    </UCard>

    <AppointmentFormModal
      v-model="formOpen"
      :appointment="editing"
      :preset-slot="presetSlot"
      :preset-pet-id="presetPetId"
      @saved="handleSaved"
    />

    <AppointmentDetailModal
      v-model="detailOpen"
      :appointment="selectedAppointment"
      @edit="handleDetailEdit"
      @status="handleDetailStatus"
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
