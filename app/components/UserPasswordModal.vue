<script setup lang="ts">
import type { User } from '~/types/api'
import { MIN_PASSWORD_LENGTH } from '~/utils/validation'

const props = defineProps<{
  user: User | null
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  saved: []
}>()

const api = useApi()
const apiError = useApiError()

const form = reactive({ password: '', password_confirmation: '' })
const saving = ref(false)
const formError = ref('')

watch(open, (isOpen) => {
  if (!isOpen) return
  form.password = ''
  form.password_confirmation = ''
  formError.value = ''
}, { immediate: true })

async function save() {
  if (!props.user) return
  formError.value = ''
  if (form.password.length < MIN_PASSWORD_LENGTH) {
    formError.value = 'La contraseña debe tener al menos 8 caracteres.'
    return
  }
  if (form.password !== form.password_confirmation) {
    formError.value = 'Las contraseñas no coinciden.'
    return
  }

  saving.value = true
  try {
    await api.put(`/users/${props.user.id}/password`, form)
    emit('saved')
    open.value = false
  } catch (err) {
    formError.value = apiError.message(err, 'No pudimos cambiar la contraseña.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    title="Cambiar contraseña"
    :description="`Nueva contraseña para ${user?.name ?? 'el usuario'}.`"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <form
        id="user-password-form"
        class="space-y-4"
        @submit.prevent="save"
      >
        <UFormField
          label="Contraseña"
          required
        >
          <PasswordInput
            v-model="form.password"
            required
          />
        </UFormField>
        <UFormField
          label="Confirmar contraseña"
          required
        >
          <PasswordInput
            v-model="form.password_confirmation"
            required
          />
        </UFormField>
        <UAlert
          v-if="formError"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="formError"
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
        form="user-password-form"
        label="Cambiar contraseña"
        :loading="saving"
        color="primary"
        icon="i-lucide-key-round"
      />
    </template>
  </UModal>
</template>
