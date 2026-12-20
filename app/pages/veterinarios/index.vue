<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { Paginated, Veterinarian } from '~/types/api'

definePageMeta({
  title: 'Veterinarios'
})

const auth = useAuthStore()
if (!auth.canManage) {
  await navigateTo('/')
}

const api = useApi()
const apiError = useApiError()
const toast = useToast()

function notifySuccess(title: string) {
  toast.add({ title, color: 'success', icon: 'i-lucide-circle-check' })
}

function notifyError(title: string, err: unknown) {
  toast.add({
    title,
    description: apiError.message(err),
    color: 'error',
    icon: 'i-lucide-circle-alert'
  })
}

const page = ref(1)
const searchInput = ref('')
const search = useDebouncedRef(searchInput)
const activeFilter = ref<boolean | undefined>()

watch([search, activeFilter], () => {
  page.value = 1
})

const { data, pending, error, refresh } = await useAsyncData(
  'veterinarians-list',
  () => {
    const query: Record<string, unknown> = { page: page.value }
    if (search.value) query.search = search.value
    if (activeFilter.value !== undefined) query.active = activeFilter.value
    return api.get<Paginated<Veterinarian>>('/veterinarians', query)
  },
  { watch: [page, search, activeFilter] }
)

const formOpen = ref(false)
const editing = ref<Veterinarian | null>(null)

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(veterinarian: Veterinarian) {
  editing.value = veterinarian
  formOpen.value = true
}

async function handleSaved(message: string) {
  notifySuccess(message)
  await refresh()
}

const deleteOpen = ref(false)
const deleteTarget = ref<Veterinarian | null>(null)
const deleting = ref(false)

function askDelete(veterinarian: Veterinarian) {
  deleteTarget.value = veterinarian
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await api.delete(`/veterinarians/${deleteTarget.value.id}`)
    notifySuccess('Veterinario desactivado')
    deleteOpen.value = false
    await refresh()
  } catch (err) {
    notifyError('No se pudo desactivar', err)
  } finally {
    deleting.value = false
  }
}

const activateOpen = ref(false)
const activateTarget = ref<Veterinarian | null>(null)
const activating = ref(false)

function askActivate(veterinarian: Veterinarian) {
  activateTarget.value = veterinarian
  activateOpen.value = true
}

async function confirmActivate() {
  if (!activateTarget.value) return
  activating.value = true
  try {
    // El PATCH exige tarjeta profesional; se reenvia el perfil actual con activo en true.
    const vet = activateTarget.value
    await api.patch(`/veterinarians/${vet.id}`, {
      professional_card: vet.professional_card,
      specialty: vet.specialty,
      is_active: true
    })
    notifySuccess('Veterinario activado')
    activateOpen.value = false
    await refresh()
  } catch (err) {
    notifyError('No se pudo activar', err)
  } finally {
    activating.value = false
  }
}

function rowActions(veterinarian: Veterinarian): DropdownMenuItem[][] {
  const items: DropdownMenuItem[] = []
  if (auth.isAdmin || veterinarian.user_id === auth.user?.id) {
    items.push({
      label: 'Editar',
      icon: 'i-lucide-pencil',
      color: 'warning',
      onSelect: () => openEdit(veterinarian)
    })
  }
  if (auth.isAdmin) {
    if (veterinarian.is_active) {
      items.push({
        label: 'Desactivar',
        icon: 'i-lucide-user-x',
        color: 'error',
        onSelect: () => askDelete(veterinarian)
      })
    } else {
      items.push({
        label: 'Activar',
        icon: 'i-lucide-user-check',
        color: 'success',
        onSelect: () => askActivate(veterinarian)
      })
    }
  }
  return [items]
}

const columns = [
  { accessorKey: 'user_name', header: 'Veterinario' },
  { accessorKey: 'professional_card', header: 'Tarjeta profesional' },
  { accessorKey: 'specialty', header: 'Especialidad' },
  { accessorKey: 'is_active', header: 'Estado' },
  { id: 'actions', header: 'Acciones', meta: { class: { th: 'text-right', td: 'text-right' } } }
]
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Veterinarios"
      description="Perfiles del equipo veterinario. Cada perfil se crea sobre un usuario con rol veterinario."
    >
      <UButton
        v-if="auth.isAdmin"
        label="Nuevo veterinario"
        icon="i-lucide-user-plus"
        @click="openCreate"
      />
    </PageHeader>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="apiError.message(error, 'No pudimos cargar los veterinarios.')"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <VeterinarianFilters
        v-model:search="searchInput"
        v-model:active="activeFilter"
      />

      <UTable
        :data="data?.data ?? []"
        :columns="columns"
        :loading="pending"
      >
        <template #user_name-cell="{ row }">
          <div class="flex items-center gap-3">
            <UAvatar
              :alt="row.original.user_name"
              :text="initials(row.original.user_name)"
              size="sm"
              color="info"
            />
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-highlighted">
                {{ row.original.user_name }}
              </p>
              <p class="truncate text-xs text-muted">
                {{ row.original.user_email }}
              </p>
            </div>
          </div>
        </template>

        <template #professional_card-cell="{ row }">
          <span class="text-sm text-muted">{{ row.original.professional_card }}</span>
        </template>

        <template #specialty-cell="{ row }">
          <span class="text-sm text-muted">{{ row.original.specialty || '—' }}</span>
        </template>

        <template #is_active-cell="{ row }">
          <UBadge
            :label="row.original.is_active ? 'Activo' : 'Inactivo'"
            :color="row.original.is_active ? 'success' : 'error'"
            variant="subtle"
          />
        </template>

        <template #actions-cell="{ row }">
          <div class="flex items-center justify-end">
            <UDropdownMenu
              v-if="auth.isAdmin || row.original.user_id === auth.user?.id"
              :items="rowActions(row.original)"
              :content="{ align: 'end' }"
            >
              <UButton
                icon="i-lucide-ellipsis-vertical"
                color="neutral"
                variant="ghost"
                size="xs"
                :aria-label="`Acciones para ${row.original.user_name}`"
              />
            </UDropdownMenu>
            <span
              v-else
              class="text-xs text-dimmed"
            >
              —
            </span>
          </div>
        </template>

        <template #empty>
          <EmptyState
            icon="i-lucide-briefcase-medical"
            title="No hay veterinarios"
            description="Crea el perfil de un usuario con rol veterinario para asignarle citas."
          >
            <UButton
              v-if="auth.isAdmin"
              label="Nuevo veterinario"
              icon="i-lucide-plus"
              size="sm"
              @click="openCreate"
            />
          </EmptyState>
        </template>
      </UTable>

      <template
        v-if="data && data.total > data.per_page"
        #footer
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-muted">
            {{ data.total }} veterinarios
          </p>
          <UPagination
            v-model:page="page"
            :total="data.total"
            :items-per-page="data.per_page"
          />
        </div>
      </template>
    </UCard>

    <VeterinarianFormModal
      v-model="formOpen"
      :veterinarian="editing"
      @saved="handleSaved"
    />

    <ConfirmModal
      v-model="deleteOpen"
      title="Desactivar veterinario"
      :description="`${deleteTarget?.user_name ?? 'El veterinario'} dejará de estar disponible para agendar citas.`"
      confirm-label="Desactivar"
      confirm-icon="i-lucide-user-x"
      color="error"
      :loading="deleting"
      @confirm="confirmDelete"
    />

    <ConfirmModal
      v-model="activateOpen"
      title="Activar veterinario"
      :description="`${activateTarget?.user_name ?? 'El veterinario'} volverá a estar disponible para agendar citas.`"
      confirm-label="Activar"
      confirm-icon="i-lucide-user-check"
      color="success"
      :loading="activating"
      @confirm="confirmActivate"
    />
  </div>
</template>
