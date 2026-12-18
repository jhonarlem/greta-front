<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { DocumentType, Paginated, ThirdParty } from '~/types/api'
import { isProtectedThirdParty } from '~/utils/third-party'

definePageMeta({
  title: 'Terceros'
})

const auth = useAuthStore()
if (!auth.isAdmin) {
  await navigateTo('/')
}

const api = useApi()
const apiError = useApiError()
const toast = useToast()
const route = useRoute()

function notifySuccess(title: string, description?: string) {
  toast.add({ title, description, color: 'success', icon: 'i-lucide-circle-check' })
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
const roleFilter = ref<string | undefined>()
const documentFilter = ref<DocumentType | undefined>()
const activeFilter = ref<boolean | undefined>()

watch([search, roleFilter, documentFilter, activeFilter], () => {
  page.value = 1
})

const { data, pending, error, refresh } = await useAsyncData(
  'third-parties-list',
  () => {
    const query: Record<string, unknown> = { page: page.value }
    if (search.value) query.search = search.value
    if (roleFilter.value) query.role = roleFilter.value
    if (documentFilter.value) query.document_type = documentFilter.value
    if (activeFilter.value !== undefined) query.active = activeFilter.value
    return api.get<Paginated<ThirdParty>>('/third-parties', query)
  },
  { watch: [page, search, roleFilter, documentFilter, activeFilter] }
)

const formOpen = ref(false)
const editing = ref<ThirdParty | null>(null)
const initialUserId = ref('')

function openCreate(userId = '') {
  editing.value = null
  initialUserId.value = userId
  formOpen.value = true
}

function openEdit(thirdParty: ThirdParty) {
  if (isProtectedThirdParty(thirdParty)) return
  editing.value = thirdParty
  initialUserId.value = ''
  formOpen.value = true
}

async function handleSaved(message: string, description?: string) {
  notifySuccess(message, description)
  await refresh()
}

const deleteOpen = ref(false)
const deleteTarget = ref<ThirdParty | null>(null)
const deleting = ref(false)

function askDelete(thirdParty: ThirdParty) {
  if (isProtectedThirdParty(thirdParty)) return
  deleteTarget.value = thirdParty
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await api.delete(`/third-parties/${deleteTarget.value.id}`)
    notifySuccess('Tercero desactivado')
    deleteOpen.value = false
    await refresh()
  } catch (err) {
    notifyError('No se pudo desactivar', err)
  } finally {
    deleting.value = false
  }
}

const activateOpen = ref(false)
const activateTarget = ref<ThirdParty | null>(null)
const activating = ref(false)

function askActivate(thirdParty: ThirdParty) {
  if (isProtectedThirdParty(thirdParty)) return
  activateTarget.value = thirdParty
  activateOpen.value = true
}

async function confirmActivate() {
  if (!activateTarget.value) return
  activating.value = true
  try {
    const party = activateTarget.value
    await api.patch(`/third-parties/${party.id}`, {
      user_id: party.user_id,
      document_type: party.document_type,
      document_number: party.document_number,
      dv: party.dv,
      company: party.company,
      name: party.name,
      email: party.email,
      cellphone: party.cellphone,
      municipality_id: party.municipality_id,
      street: party.street,
      organization_type: party.organization_type,
      tribute: party.tribute,
      fiscal_responsibilities: party.fiscal_responsibilities,
      is_owner: party.is_owner,
      is_supplier: party.is_supplier,
      is_employee: party.is_employee,
      is_active: true
    })
    notifySuccess('Tercero activado')
    activateOpen.value = false
    await refresh()
  } catch (err) {
    notifyError('No se pudo activar', err)
  } finally {
    activating.value = false
  }
}

function rowActions(thirdParty: ThirdParty): DropdownMenuItem[][] {
  const items: DropdownMenuItem[] = [{
    label: 'Editar',
    icon: 'i-lucide-pencil',
    color: 'warning',
    onSelect: () => openEdit(thirdParty)
  }]
  if (!thirdParty.is_active) {
    items.push({
      label: 'Activar',
      icon: 'i-lucide-user-check',
      color: 'success',
      onSelect: () => askActivate(thirdParty)
    })
  } else {
    items.push({
      label: 'Desactivar',
      icon: 'i-lucide-user-x',
      color: 'error',
      onSelect: () => askDelete(thirdParty)
    })
  }
  return [items]
}

const columns = [
  { accessorKey: 'name', header: 'Tercero' },
  { id: 'roles', header: 'Roles' },
  { accessorKey: 'cellphone', header: 'Contacto' },
  { accessorKey: 'municipality_label', header: 'Municipio' },
  { accessorKey: 'is_active', header: 'Estado' },
  { id: 'actions', header: 'Acciones', meta: { class: { th: 'text-right', td: 'text-right' } } }
]

onMounted(() => {
  if (route.query.nuevo !== '1') return
  openCreate(typeof route.query.user_id === 'string' ? route.query.user_id : '')
})
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Terceros"
      description="Propietarios, proveedores y empleados con su información fiscal y de contacto."
    >
      <UButton
        label="Nuevo tercero"
        icon="i-lucide-user-plus"
        @click="openCreate()"
      />
    </PageHeader>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="apiError.message(error, 'No pudimos cargar los terceros.')"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <ThirdPartyFilters
        v-model:search="searchInput"
        v-model:role="roleFilter"
        v-model:document-type="documentFilter"
        v-model:active="activeFilter"
      />

      <UTable
        :data="data?.data ?? []"
        :columns="columns"
        :loading="pending"
      >
        <template #name-cell="{ row }">
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-highlighted">
              {{ row.original.name }}
            </p>
            <p class="truncate text-xs text-muted">
              {{ row.original.document_type }} {{ row.original.document_number }}
              <span v-if="row.original.company"> · {{ row.original.company }}</span>
            </p>
            <p
              v-if="row.original.user_id"
              class="mt-0.5 inline-flex items-center gap-1 text-xs text-primary"
            >
              <UIcon
                name="i-lucide-user-check"
                class="size-3.5"
              />
              Con cuenta de acceso
            </p>
          </div>
        </template>

        <template #roles-cell="{ row }">
          <div class="flex flex-wrap gap-1">
            <UBadge
              v-if="row.original.is_owner"
              label="Propietario"
              color="success"
              variant="subtle"
            />
            <UBadge
              v-if="row.original.is_supplier"
              label="Proveedor"
              color="info"
              variant="subtle"
            />
            <UBadge
              v-if="row.original.is_employee"
              label="Empleado"
              color="primary"
              variant="subtle"
            />
          </div>
        </template>

        <template #cellphone-cell="{ row }">
          <div>
            <p class="text-sm text-highlighted">
              {{ row.original.cellphone }}
            </p>
            <p
              v-if="row.original.email"
              class="text-xs text-muted"
            >
              {{ row.original.email }}
            </p>
          </div>
        </template>

        <template #municipality_label-cell="{ row }">
          <span class="text-sm text-muted">{{ row.original.municipality_label }}</span>
        </template>

        <template #is_active-cell="{ row }">
          <UBadge
            :label="row.original.is_active ? 'Activo' : 'Inactivo'"
            :color="row.original.is_active ? 'success' : 'error'"
            variant="subtle"
          />
        </template>

        <template #actions-cell="{ row }">
          <div class="flex justify-end">
            <UDropdownMenu
              v-if="!isProtectedThirdParty(row.original)"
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
            <span
              v-else
              class="text-xs text-dimmed"
            >
              Protegido
            </span>
          </div>
        </template>

        <template #empty>
          <EmptyState
            icon="i-lucide-contact"
            title="No hay terceros"
            description="Registra propietarios, proveedores o empleados de la veterinaria."
          >
            <UButton
              label="Nuevo tercero"
              icon="i-lucide-user-plus"
              size="sm"
              @click="openCreate()"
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
            {{ data.total }} terceros
          </p>
          <UPagination
            v-model:page="page"
            :total="data.total"
            :items-per-page="data.per_page"
          />
        </div>
      </template>
    </UCard>

    <ThirdPartyFormModal
      v-model="formOpen"
      :third-party="editing"
      :initial-user-id="initialUserId"
      @saved="handleSaved"
    />

    <ConfirmModal
      v-model="deleteOpen"
      title="Desactivar tercero"
      :description="`${deleteTarget?.name ?? 'El tercero'} quedará inactivo. Sus mascotas e historia clínica se conservan.`"
      confirm-label="Desactivar"
      confirm-icon="i-lucide-user-x"
      color="error"
      :loading="deleting"
      @confirm="confirmDelete"
    />

    <ConfirmModal
      v-model="activateOpen"
      title="Activar tercero"
      :description="`${activateTarget?.name ?? 'El tercero'} volverá a estar activo en el sistema.`"
      confirm-label="Activar"
      confirm-icon="i-lucide-user-check"
      color="success"
      :loading="activating"
      @confirm="confirmActivate"
    />
  </div>
</template>
