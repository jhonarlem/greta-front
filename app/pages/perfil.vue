<script setup lang="ts">
import type { Veterinarian } from '~/types/api'

definePageMeta({
  title: 'Mi perfil'
})

const auth = useAuthStore()
const api = useApi()
const apiError = useApiError()
const toast = useToast()

const { data: vetProfile } = await useAsyncData(
  'my-vet-profile',
  async () => {
    if (!auth.isVeterinario) return null
    try {
      const response = await api.get<{ data: Veterinarian }>('/veterinarians/me')
      return response.data
    } catch {
      return null
    }
  }
)

const editing = ref(false)
const saving = ref(false)
const error = ref('')
const specialty = ref(vetProfile.value?.specialty ?? '')

function startEdit() {
  specialty.value = vetProfile.value?.specialty ?? ''
  error.value = ''
  editing.value = true
}

async function saveSpecialty() {
  if (!vetProfile.value) return
  error.value = ''
  saving.value = true
  try {
    await api.patch(`/veterinarians/${vetProfile.value.id}`, { specialty: specialty.value || null })
    toast.add({ title: 'Especialidad actualizada', color: 'success', icon: 'i-lucide-circle-check' })
    editing.value = false
    await refreshNuxtData('my-vet-profile')
  } catch (err) {
    error.value = apiError.message(err, 'No pudimos actualizar tu especialidad.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Mi perfil"
      description="Consulta los datos de tu cuenta y tu perfil profesional."
    />

    <div class="grid gap-5 lg:grid-cols-3">
      <UCard class="lg:col-span-2">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
          <UAvatar
            :alt="auth.user?.name"
            :text="initials(auth.user?.name)"
            size="3xl"
            color="primary"
          />
          <div class="min-w-0">
            <h2 class="text-xl font-bold text-highlighted">
              {{ auth.user?.name }}
            </h2>
            <p class="text-sm text-muted">
              {{ auth.user?.email }}
            </p>
            <div class="mt-2 flex flex-wrap gap-2">
              <UBadge
                :label="roleLabel(auth.user?.role)"
                :color="roleColor(auth.user?.role)"
                variant="subtle"
              />
              <UBadge
                :label="auth.user?.is_active ? 'Activo' : 'Inactivo'"
                :color="auth.user?.is_active ? 'success' : 'neutral'"
                variant="subtle"
              />
            </div>
          </div>
        </div>

        <dl class="mt-6 grid gap-4 border-t border-default pt-5 sm:grid-cols-2">
          <div>
            <dt class="text-xs font-medium uppercase tracking-wide text-dimmed">
              Miembro desde
            </dt>
            <dd class="mt-1 text-sm font-semibold text-highlighted">
              {{ formatDate(auth.user?.created_at) }}
            </dd>
          </div>
          <div>
            <dt class="text-xs font-medium uppercase tracking-wide text-dimmed">
              Última actualización
            </dt>
            <dd class="mt-1 text-sm font-semibold text-highlighted">
              {{ formatDate(auth.user?.updated_at) }}
            </dd>
          </div>
        </dl>
      </UCard>

      <UCard>
        <template #header>
          <h2 class="text-base font-semibold text-highlighted">
            Sesión
          </h2>
        </template>
        <p class="text-sm text-muted">
          Cierra la sesión en este dispositivo.
        </p>
        <UButton
          label="Cerrar sesión"
          icon="i-lucide-log-out"
          color="error"
          variant="subtle"
          block
          class="mt-4"
          @click="auth.logout()"
        />
      </UCard>
    </div>

    <UCard v-if="auth.isVeterinario && vetProfile">
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-base font-semibold text-highlighted">
            Perfil veterinario
          </h2>
          <UButton
            v-if="!editing"
            label="Editar especialidad"
            icon="i-lucide-pencil"
            color="neutral"
            variant="subtle"
            size="sm"
            @click="startEdit"
          />
        </div>
      </template>

      <div class="grid gap-4 sm:grid-cols-3">
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-dimmed">
            Tarjeta profesional
          </p>
          <p class="mt-1 text-sm font-semibold text-highlighted">
            {{ vetProfile.professional_card }}
          </p>
        </div>
        <div class="sm:col-span-2">
          <p class="text-xs font-medium uppercase tracking-wide text-dimmed">
            Especialidad
          </p>
          <div
            v-if="!editing"
            class="mt-1 text-sm font-semibold text-highlighted"
          >
            {{ vetProfile.specialty || 'Sin registrar' }}
          </div>
          <div
            v-else
            class="mt-1 flex flex-col gap-2 sm:flex-row"
          >
            <UInput
              v-model="specialty"
              placeholder="Medicina interna, cirugía..."
              class="w-full"
            />
            <div class="flex gap-2">
              <UButton
                label="Guardar"
                color="primary"
                icon="i-lucide-save"
                :loading="saving"
                @click="saveSpecialty"
              />
              <UButton
                label="Cancelar"
                color="neutral"
                icon="i-lucide-x"
                variant="subtle"
                @click="editing = false"
              />
            </div>
          </div>
        </div>
      </div>

      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="error"
        class="mt-4"
      />
    </UCard>
  </div>
</template>
