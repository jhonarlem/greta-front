<script setup lang="ts">
import type { Role, User } from '~/types/api'
import { MIN_PASSWORD_LENGTH } from '~/utils/validation'

const props = defineProps<{
  user: User | null
  currentUserId?: string
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  saved: [message: string]
}>()

const api = useApi()
const apiError = useApiError()

const emptyForm = () => ({
  name: '',
  email: '',
  role: 'propietario' as Role,
  is_active: true,
  password: '',
  password_confirmation: ''
})

const form = reactive(emptyForm())
const saving = ref(false)
const formError = ref('')

const editing = computed(() => Boolean(props.user))
const editingSelf = computed(() => Boolean(props.user && props.user.id === props.currentUserId))

watch(open, (isOpen) => {
  if (!isOpen) return
  formError.value = ''
  Object.assign(form, props.user
    ? {
        name: props.user.name,
        email: props.user.email,
        role: props.user.role,
        is_active: props.user.is_active,
        password: '',
        password_confirmation: ''
      }
    : emptyForm())
}, { immediate: true })

async function save() {
  formError.value = ''
  if (!form.name.trim() || !form.email.trim()) {
    formError.value = 'El nombre y el correo son obligatorios.'
    return
  }
  if (!props.user && form.password.length < MIN_PASSWORD_LENGTH) {
    formError.value = 'La contraseña debe tener al menos 8 caracteres.'
    return
  }
  if (!props.user && form.password !== form.password_confirmation) {
    formError.value = 'Las contraseñas no coinciden.'
    return
  }

  saving.value = true
  try {
    if (props.user) {
      await api.patch(`/users/${props.user.id}`, {
        name: form.name.trim(),
        email: form.email.trim(),
        role: editingSelf.value ? props.user.role : form.role,
        is_active: editingSelf.value ? props.user.is_active : form.is_active
      })
      emit('saved', 'Usuario actualizado')
    } else {
      await api.post('/users', {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        is_active: form.is_active,
        password: form.password,
        password_confirmation: form.password_confirmation
      })
      emit('saved', 'Usuario creado')
    }
    open.value = false
  } catch (err) {
    formError.value = apiError.message(err, 'No pudimos guardar el usuario.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    :title="user ? 'Editar usuario' : 'Nuevo usuario'"
    :description="user ? 'Actualiza los datos y permisos del usuario.' : 'Crea una cuenta de acceso al sistema.'"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <form
        id="user-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="save"
      >
        <UFormField
          label="Nombre"
          name="name"
          required
          class="sm:col-span-2"
        >
          <UInput
            v-model="form.name"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          label="Correo"
          name="email"
          required
          class="sm:col-span-2"
        >
          <UInput
            v-model="form.email"
            type="email"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          label="Rol"
          name="role"
          required
          :hint="editingSelf ? 'No puedes cambiar tu propio rol.' : undefined"
        >
          <USelect
            v-model="form.role"
            :items="roleOptions"
            :disabled="editingSelf"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Activo"
          :hint="editingSelf ? 'No puedes desactivar tu propia cuenta.' : undefined"
        >
          <USwitch
            v-model="form.is_active"
            :disabled="editingSelf"
          />
        </UFormField>

        <template v-if="!editing">
          <UFormField
            label="Contraseña"
            name="password"
            required
          >
            <PasswordInput
              v-model="form.password"
              required
            />
          </UFormField>

          <UFormField
            label="Confirmar contraseña"
            name="password_confirmation"
            required
          >
            <PasswordInput
              v-model="form.password_confirmation"
              required
            />
          </UFormField>
        </template>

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
        form="user-form"
        :label="user ? 'Guardar cambios' : 'Crear usuario'"
        :loading="saving"
        color="primary"
        icon="i-lucide-save"
      />
    </template>
  </UModal>
</template>
