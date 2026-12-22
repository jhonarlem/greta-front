<script setup lang="ts">
definePageMeta({
  title: 'Mascotas'
})

const apiError = useApiError()
const route = useRoute()

const {
  page,
  searchInput,
  speciesFilter,
  statusFilter,
  hasFilters,
  data,
  pending,
  error,
  refresh
} = await usePetsList()

const {
  canCreate,
  formOpen,
  editing,
  openCreate,
  openEdit,
  handleSaved,
  deleteOpen,
  deleting,
  askDelete,
  confirmDelete,
  activateOpen,
  activating,
  askActivate,
  confirmActivate,
  deceasedOpen,
  markingDeceased,
  askDeceased,
  confirmDeceased,
  inactiveDescription,
  activeDescription,
  deceasedDescription
} = usePetListActions({ onChanged: refresh })

onMounted(() => {
  if (route.query.nueva === '1' && canCreate.value) openCreate()
})
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Mascotas"
      description="Pacientes registrados en la clínica. Abre una mascota para ver su carné y su historia clínica."
    >
      <UButton
        v-if="canCreate"
        label="Nueva mascota"
        icon="i-lucide-plus"
        color="primary"
        @click="openCreate"
      />
    </PageHeader>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="apiError.message(error, 'No pudimos cargar las mascotas.')"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <PetFilters
        v-model:search="searchInput"
        v-model:species="speciesFilter"
        v-model:status="statusFilter"
      />

      <PetTable
        :pets="data?.data ?? []"
        :loading="pending"
        :can-create="canCreate"
        :has-filters="hasFilters"
        @create="openCreate"
        @edit="openEdit"
        @activate="askActivate"
        @deactivate="askDelete"
        @deceased="askDeceased"
      />

      <template
        v-if="data && data.total > data.per_page"
        #footer
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-toned">
            {{ data.total }} mascotas
          </p>
          <UPagination
            v-model:page="page"
            :total="data.total"
            :items-per-page="data.per_page"
          />
        </div>
      </template>
    </UCard>

    <PetFormModal
      v-model="formOpen"
      :pet="editing"
      @saved="handleSaved"
    />

    <ConfirmModal
      v-model="deleteOpen"
      title="Desactivar mascota"
      :description="inactiveDescription"
      confirm-label="Desactivar"
      confirm-icon="i-lucide-archive"
      color="error"
      :loading="deleting"
      @confirm="confirmDelete"
    />

    <ConfirmModal
      v-model="activateOpen"
      title="Activar mascota"
      :description="activeDescription"
      confirm-label="Activar"
      confirm-icon="i-lucide-circle-check"
      color="success"
      :loading="activating"
      @confirm="confirmActivate"
    />

    <ConfirmModal
      v-model="deceasedOpen"
      title="Marcar mascota como fallecida"
      :description="deceasedDescription"
      confirm-label="Marcar como fallecida"
      confirm-icon="i-lucide-heart-crack"
      color="error"
      :loading="markingDeceased"
      @confirm="confirmDeceased"
    />
  </div>
</template>
