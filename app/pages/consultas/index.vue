<script setup lang="ts">
import { useConsultationsList } from '~/composables/useConsultationsList'

definePageMeta({
  title: 'Consultas'
})

const auth = useAuthStore()
const apiError = useApiError()
const route = useRoute()

const {
  page,
  petFilter,
  veterinarianFilter,
  from,
  to,
  hasFilters,
  data,
  pending,
  error
} = useConsultationsList()

function openCreate() {
  if (!auth.canManage) return
  void navigateTo('/consultas/nueva')
}

onMounted(() => {
  if (route.query.nueva !== '1' || !auth.canManage) return
  const petId = typeof route.query.pet_id === 'string' ? route.query.pet_id : undefined
  void navigateTo({
    path: '/consultas/nueva',
    query: petId ? { pet_id: petId } : {}
  })
})
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      title="Consultas"
      description="Registro clínico de cada atención. Las consultas no se editan ni eliminan y descuentan inventario."
    >
      <UButton
        v-if="auth.canManage"
        to="/consultas/nueva"
        label="Nueva consulta"
        icon="i-lucide-plus"
        color="primary"
      />
    </PageHeader>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="apiError.message(error, 'No pudimos cargar las consultas.')"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <ConsultationFilters
        v-model:pet-id="petFilter"
        v-model:veterinarian-id="veterinarianFilter"
        v-model:from="from"
        v-model:to="to"
      />

      <ConsultationTable
        :consultations="data?.data ?? []"
        :loading="pending"
        :has-filters="hasFilters"
        :can-manage="auth.canManage"
        @create="openCreate"
      />

      <template
        v-if="data && data.total > data.per_page"
        #footer
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-toned">
            {{ data.total }} consultas
          </p>
          <UPagination
            v-model:page="page"
            :total="data.total"
            :items-per-page="data.per_page"
          />
        </div>
      </template>
    </UCard>
  </div>
</template>
