<script setup lang="ts">
import type { Appointment } from '~/types/api'
import type { CalendarSlot } from '~/utils/calendar'

const props = defineProps<{
  appointment: Appointment | null
  presetSlot?: CalendarSlot
  presetPetId?: string
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  saved: [message: string]
}>()

const {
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
} = useAppointmentForm({
  open,
  appointment: () => props.appointment,
  presetSlot: () => props.presetSlot,
  presetPetId: () => props.presetPetId,
  onSaved: message => emit('saved', message)
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    :title="editing ? 'Editar cita' : 'Nueva cita'"
    :description="editing ? 'Actualiza el horario o el motivo de la cita.' : 'Agenda una cita para una mascota.'"
    :ui="{ footer: 'justify-end', content: 'max-w-2xl' }"
  >
    <template #body>
      <form
        id="appointment-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="save"
      >
        <UFormField
          label="Mascota"
          name="pet_id"
          required
        >
          <USelectMenu
            v-model="form.pet_id"
            v-model:search-term="petSearch"
            :items="petOptions"
            :loading="petsLoading"
            value-key="value"
            ignore-filter
            icon="i-lucide-paw-print"
            :disabled="!canAssignPet"
            :placeholder="petsLoading ? 'Cargando mascotas...' : 'Busca una mascota...'"
            :search-input="{ placeholder: 'Buscar mascota...', icon: 'i-lucide-search' }"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Veterinario"
          name="veterinarian_id"
          required
        >
          <USelectMenu
            v-model="form.veterinarian_id"
            :items="vetOptions"
            :loading="vetsLoading"
            value-key="value"
            icon="i-lucide-stethoscope"
            :disabled="!canAssignVeterinarian"
            :placeholder="vetsLoading ? 'Cargando veterinarios...' : 'Selecciona un veterinario'"
            :search-input="{ placeholder: 'Buscar veterinario...', icon: 'i-lucide-search' }"
            class="w-full"
          />
        </UFormField>

        <div class="grid gap-4 sm:col-span-2 sm:grid-cols-2">
          <UFormField
            label="Fecha"
            name="date"
            required
          >
            <DatePicker v-model="dateValue" />
          </UFormField>

          <UFormField
            label="Hora de inicio"
            name="start_time"
            required
            hint="Duración: 30 min"
          >
            <USelect
              v-model="form.start_time"
              :items="timeOptions"
              :loading="availabilityLoading"
              :disabled="!canPickTime"
              icon="i-lucide-clock"
              :placeholder="timePlaceholder"
              class="w-full"
            />
          </UFormField>
        </div>

        <UFormField
          label="Motivo"
          name="reason"
          required
          class="sm:col-span-2"
        >
          <UTextarea
            v-model="form.reason"
            :rows="3"
            class="w-full"
          />
        </UFormField>

        <UAlert
          v-if="editing && !canAssignPet"
          color="info"
          variant="subtle"
          icon="i-lucide-info"
          title="Solo puedes cambiar el horario y el motivo."
          class="sm:col-span-2"
        />

        <UAlert
          v-if="formError"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="formError"
          class="sm:col-span-2"
        />
      </form>
    </template>

    <template #footer>
      <UButton
        label="Cancelar"
        icon="i-lucide-x"
        color="neutral"
        variant="subtle"
        @click="open = false"
      />
      <UButton
        type="submit"
        form="appointment-form"
        :label="editing ? 'Guardar cambios' : 'Agendar cita'"
        :loading="saving"
        color="primary"
        icon="i-lucide-save"
      />
    </template>
  </UModal>
</template>
