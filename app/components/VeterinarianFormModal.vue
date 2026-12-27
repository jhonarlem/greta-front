<script setup lang="ts">
import type { Veterinarian } from '~/types/api'

const props = defineProps<{
  veterinarian: Veterinarian | null
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  saved: [message: string]
}>()

const {
  form,
  saving,
  formError,
  editing,
  canEditAll,
  userOptions,
  usersLoading,
  save
} = useVeterinarianForm({
  open,
  veterinarian: () => props.veterinarian,
  onSaved: message => emit('saved', message)
})

const modalDescription = computed(() => editing.value
  ? 'Actualiza el perfil del veterinario.'
  : 'Asocia un usuario con rol veterinario a un perfil profesional.')
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    :title="editing ? 'Editar veterinario' : 'Nuevo veterinario'"
    :description="modalDescription"
    :ui="{ footer: 'justify-end', content: 'max-w-xl' }"
  >
    <template #body>
      <form
        id="veterinarian-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="save"
      >
        <UFormField
          v-if="!editing"
          label="Usuario"
          name="user_id"
          required
          class="sm:col-span-2"
        >
          <USelectMenu
            v-model="form.user_id"
            :items="userOptions"
            value-key="value"
            icon="i-lucide-user-round"
            :loading="usersLoading"
            :placeholder="usersLoading ? 'Cargando usuarios...' : 'Selecciona un usuario veterinario'"
            :search-input="{ placeholder: 'Buscar usuario...' }"
            class="w-full"
          />
        </UFormField>

        <UFormField
          v-if="canEditAll"
          label="Tarjeta profesional"
          name="professional_card"
          required
        >
          <UInput
            v-model="form.professional_card"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          label="Especialidad"
          name="specialty"
          :class="canEditAll ? '' : 'sm:col-span-2'"
        >
          <UInput
            v-model="form.specialty"
            class="w-full"
          />
        </UFormField>

        <UAlert
          v-if="editing && !canEditAll"
          color="info"
          variant="subtle"
          icon="i-lucide-info"
          title="Solo puedes actualizar tu especialidad."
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
        color="neutral"
        variant="subtle"
        icon="i-lucide-x"
        @click="open = false"
      />
      <UButton
        type="submit"
        form="veterinarian-form"
        :label="editing ? 'Guardar cambios' : 'Crear perfil'"
        :loading="saving"
        color="primary"
        icon="i-lucide-save"
      />
    </template>
  </UModal>
</template>
