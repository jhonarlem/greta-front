<script setup lang="ts">
import type { Pet } from '~/types/api'

const props = defineProps<{
  pet: Pet | null
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  saved: [message: string]
}>()

const {
  form,
  birthDate,
  todayDate,
  saving,
  formError,
  editing,
  canAssignOwner,
  ownerOptions,
  ownerSearch,
  ownersLoading,
  save
} = usePetForm({
  open,
  pet: () => props.pet,
  onSaved: message => emit('saved', message)
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    :title="editing ? 'Editar mascota' : 'Nueva mascota'"
    :description="editing ? 'Actualiza los datos del paciente.' : 'Registra un nuevo paciente en la clínica.'"
    :ui="{ footer: 'justify-end', content: 'max-w-2xl' }"
  >
    <template #body>
      <form
        id="pet-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="save"
      >
        <UFormField
          v-if="canAssignOwner"
          label="Propietario"
          name="owner_id"
          required
          class="sm:col-span-2"
        >
          <USelectMenu
            v-model="form.owner_id"
            v-model:search-term="ownerSearch"
            :items="ownerOptions"
            value-key="value"
            ignore-filter
            icon="i-lucide-user-round"
            :loading="ownersLoading"
            :placeholder="ownersLoading ? 'Cargando propietarios...' : 'Busca un propietario...'"
            :search-input="{ placeholder: 'Buscar propietario...', icon: 'i-lucide-search' }"
            class="w-full"
          />
        </UFormField>

        <div
          v-else-if="editing && pet"
          class="rounded-lg bg-elevated px-3 py-2 text-sm text-toned sm:col-span-2"
        >
          Propietario:
          <span class="font-medium text-highlighted">{{ pet.owner_name }}</span>
          · {{ pet.owner_document_number }}
        </div>

        <UFormField
          label="Nombre"
          name="name"
          required
        >
          <UInput
            v-model="form.name"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          label="Especie"
          name="species"
          required
        >
          <USelectMenu
            v-model="form.species"
            :items="speciesOptions"
            value-key="value"
            icon="i-lucide-paw-print"
            :search-input="{ placeholder: 'Buscar especie...', icon: 'i-lucide-search' }"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Raza"
          name="breed"
        >
          <UInput
            v-model="form.breed"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Sexo"
          name="sex"
          required
        >
          <USelect
            v-model="form.sex"
            :items="sexOptions"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Fecha de nacimiento"
          name="birth_date_approx"
        >
          <DatePicker
            v-model="birthDate"
            :max-value="todayDate"
          />
        </UFormField>

        <UFormField
          label="Color"
          name="color"
        >
          <UInput
            v-model="form.color"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Peso actual (kg)"
          name="current_weight_kg"
        >
          <UInput
            v-model="form.current_weight_kg"
            type="number"
            step="0.01"
            min="0.1"
            max="200"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Microchip"
          name="microchip_number"
        >
          <UInput
            v-model="form.microchip_number"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Esterilizado"
          name="neutered"
          class="sm:col-span-2"
        >
          <USwitch v-model="form.neutered" />
        </UFormField>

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
        color="neutral"
        variant="subtle"
        icon="i-lucide-x"
        @click="open = false"
      />
      <UButton
        type="submit"
        form="pet-form"
        :label="editing ? 'Guardar cambios' : 'Registrar mascota'"
        :loading="saving"
        color="primary"
        icon="i-lucide-save"
      />
    </template>
  </UModal>
</template>
