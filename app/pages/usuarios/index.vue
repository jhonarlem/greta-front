<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { User } from '~/types/api'
import { useUsersList } from '~/composables/useUsersList'

definePageMeta({
  title: 'Usuarios'
})

const auth = useAuthStore()
if (!auth.isAdmin) {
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

const {
  page,
  searchInput,
  roleFilter,
  activeFilter,
  hasFilters,
  data,
  pending,
  error,
  refresh
} = useUsersList()

const formOpen = ref(false)
const editing = ref<User | null>(null)
const passwordOpen = ref(false)
const passwordTarget = ref<User | null>(null)

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(user: User) {
  editing.value = user
  formOpen.value = true
}

function openPassword(user: User) {
  passwordTarget.value = user
  passwordOpen.value = true
}

async function handleSaved(message: string) {
  notifySuccess(message)
  await refresh()
}

function handlePasswordSaved() {
  notifySuccess('Contraseña actualizada')
}

const deleteOpen = ref(false)
const deleteTarget = ref<User | null>(null)
const deleting = ref(false)

function askDelete(user: User) {
  deleteTarget.value = user
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await api.delete(`/users/${deleteTarget.value.id}`)
    notifySuccess('Usuario desactivado')
    deleteOpen.value = false
    await refresh()
  } catch (err) {
    notifyError('No se pudo desactivar', err)
  } finally {
    deleting.value = false
  }
}

const activateOpen = ref(false)
const activateTarget = ref<User | null>(null)
const activating = ref(false)

function askActivate(user: User) {
  activateTarget.value = user
  activateOpen.value = true
}

async function confirmActivate() {
  if (!activateTarget.value) return
  activating.value = true
  try {
    await api.patch(`/users/${activateTarget.value.id}`, {
      name: activateTarget.value.name,
      email: activateTarget.value.email,
      role: activateTarget.value.role,
      is_active: true
    })
    notifySuccess('Usuario activado')
    activateOpen.value = false
    await refresh()
  } catch (err) {
    notifyError('No se pudo activar', err)
  } finally {
    activating.value = false
  }
}

function rowActions(user: User): DropdownMenuItem[][] {
  const items: DropdownMenuItem[] = [
    { label: 'Editar', icon: 'i-lucide-pencil', color: 'warning', onSelect: () => openEdit(user) },
    { label: 'Cambiar contraseña', icon: 'i-lucide-key-round', color: 'primary', onSelect: () => openPassword(user) }
  ]
  if (!user.is_active) {
    items.push({
      label: 'Activar',
      icon: 'i-lucide-user-check',
      color: 'success',
      onSelect: () => askActivate(user)
    })
  } else if (user.id !== auth.user?.id) {
    items.push({
      label: 'Desactivar',
      icon: 'i-lucide-user-x',
      color: 'error',
      onSelect: () => askDelete(user)
    })
  }
  return [items]
}

const columns = [
  { accessorKey: 'name', header: 'Usuario' },
  { accessorKey: 'role', header: 'Rol' },
  { accessorKey: 'is_active', header: 'Estado' },
  { accessorKey: 'created_at', header: 'Creado' },
  { id: 'actions', header: 'Acciones', meta: { class: { th: 'text-right', td: 'text-right' } } }
]
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      title="Usuarios"
      description="Cuentas con acceso al sistema."
    >
      <UButton
        label="Nuevo usuario"
        icon="i-lucide-user-plus"
        @click="openCreate"
      />
    </PageHeader>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="apiError.message(error, 'No pudimos cargar los usuarios.')"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <UserFilters
        v-model:search="searchInput"
        v-model:role="roleFilter"
        v-model:active="activeFilter"
      />

      <UTable
        :data="data?.data ?? []"
        :columns="columns"
        :loading="pending"
      >
        <template #name-cell="{ row }">
          <div class="flex items-center gap-3">
            <UAvatar
              :alt="row.original.name"
              :text="initials(row.original.name)"
              size="sm"
              color="primary"
            />
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-highlighted">
                {{ row.original.name }}
              </p>
              <p class="truncate text-xs text-muted">
                {{ row.original.email }}
              </p>
            </div>
          </div>
        </template>

        <template #role-cell="{ row }">
          <UBadge
            :label="roleLabel(row.original.role)"
            :color="roleColor(row.original.role)"
            variant="subtle"
          />
        </template>

        <template #is_active-cell="{ row }">
          <UBadge
            :label="row.original.is_active ? 'Activo' : 'Inactivo'"
            :color="row.original.is_active ? 'success' : 'error'"
            variant="subtle"
          />
        </template>

        <template #created_at-cell="{ row }">
          <span class="text-sm text-toned">{{ formatDate(row.original.created_at) }}</span>
        </template>

        <template #actions-cell="{ row }">
          <div class="flex justify-end">
            <UDropdownMenu
              :items="rowActions(row.original)"
              :content="{ align: 'end' }"
            >
              <UButton
                icon="i-lucide-ellipsis-vertical"
                color="neutral"
                variant="ghost"
                size="xs"
                :aria-label="`Acciones para ${row.original.name}`"
              />
            </UDropdownMenu>
          </div>
        </template>

        <template #empty>
          <EmptyState
            icon="i-lucide-user-cog"
            title="No hay usuarios"
            :description="hasFilters
              ? 'No encontramos usuarios con esos filtros.'
              : 'Crea la primera cuenta de acceso al sistema.'"
          >
            <UButton
              v-if="!hasFilters"
              label="Nuevo usuario"
              icon="i-lucide-plus"
              color="primary"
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
          <p class="text-sm text-toned">
            {{ data.total }} usuarios
          </p>
          <UPagination
            v-model:page="page"
            :total="data.total"
            :items-per-page="data.per_page"
          />
        </div>
      </template>
    </UCard>

    <UserFormModal
      v-model="formOpen"
      :user="editing"
      :current-user-id="auth.user?.id"
      @saved="handleSaved"
    />

    <UserPasswordModal
      v-model="passwordOpen"
      :user="passwordTarget"
      @saved="handlePasswordSaved"
    />

    <ConfirmModal
      v-model="deleteOpen"
      title="Desactivar usuario"
      :description="`${deleteTarget?.name ?? 'El usuario'} no podrá volver a iniciar sesión hasta que lo reactives. También se cerraran todas sus sesiones activas.`"
      confirm-label="Desactivar"
      confirm-icon="i-lucide-user-x"
      color="error"
      :loading="deleting"
      @confirm="confirmDelete"
    />

    <ConfirmModal
      v-model="activateOpen"
      title="Activar usuario"
      :description="`${activateTarget?.name ?? 'El usuario'} podrá volver a iniciar sesión con su cuenta.`"
      confirm-label="Activar"
      confirm-icon="i-lucide-user-check"
      color="success"
      :loading="activating"
      @confirm="confirmActivate"
    />
  </div>
</template>
