<script setup lang="ts">
import { usePreventiveAlerts } from '~/composables/usePreventiveAlerts'
import { usePreventiveTreatmentsList } from '~/composables/usePreventiveTreatmentsList'

definePageMeta({
  title: 'Tratamientos'
})

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const tab = ref<'alerts' | 'treatments'>(route.query.tab === 'alerts' ? 'alerts' : 'treatments')

const [
  {
    days: alertDays,
    page: alertPage,
    data: alertsData,
    pending: alertsPending,
    errorMessage: alertsErrorMessage,
    refresh: refreshAlerts
  },
  {
    page: treatmentsPage,
    petFilter,
    veterinarianFilter,
    typeFilter,
    from,
    to,
    hasFilters: treatmentsHasFilters,
    data: treatmentsData,
    pending: treatmentsPending,
    errorMessage: treatmentsErrorMessage,
    refresh: refreshTreatments
  }
] = await Promise.all([
  usePreventiveAlerts(),
  usePreventiveTreatmentsList()
])

const formOpen = ref(false)
const presetPetId = ref<string | undefined>()
const detailOpen = ref(false)
const detailTreatmentId = ref<string | null>(null)

function openCreate(petId?: string) {
  if (!auth.canManage) return
  presetPetId.value = petId
  formOpen.value = true
}

function openDetail(id: string) {
  detailTreatmentId.value = id
  detailOpen.value = true
}

async function handleSaved() {
  toast.add({
    title: 'Tratamiento registrado',
    color: 'success',
    icon: 'i-lucide-circle-check'
  })
  await Promise.all([refreshAlerts(), refreshTreatments()])
}

onMounted(() => {
  if (route.query.nueva !== '1' || !auth.canManage) return
  const petId = typeof route.query.pet_id === 'string' ? route.query.pet_id : undefined
  openCreate(petId)
  const query = { ...route.query }
  delete query.nueva
  delete query.pet_id
  void router.replace({ query })
})
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Tratamientos preventivos"
      description="Vacunas, desparasitaciones y alertas de próximas dosis de todos los pacientes."
    >
      <UButton
        v-if="auth.canManage"
        label="Nuevo tratamiento"
        icon="i-lucide-plus"
        color="primary"
        @click="openCreate()"
      />
    </PageHeader>

    <UTabs
      v-model="tab"
      :items="[
        { label: 'Todos los tratamientos', value: 'treatments', icon: 'i-lucide-list' },
        { label: 'Próximas dosis', value: 'alerts', icon: 'i-lucide-bell-ring' }
      ]"
      :content="false"
      class="w-full"
    />

    <PreventiveAlertsPanel
      v-if="tab === 'alerts'"
      v-model:days="alertDays"
      v-model:page="alertPage"
      :data="alertsData"
      :loading="alertsPending"
      :error-message="alertsErrorMessage"
      @view="alert => openDetail(alert.id)"
    />

    <PreventiveTreatmentsPanel
      v-else
      v-model:pet-id="petFilter"
      v-model:veterinarian-id="veterinarianFilter"
      v-model:type="typeFilter"
      v-model:from="from"
      v-model:to="to"
      v-model:page="treatmentsPage"
      :data="treatmentsData"
      :loading="treatmentsPending"
      :error-message="treatmentsErrorMessage"
      :can-manage="auth.canManage"
      :has-filters="treatmentsHasFilters"
      @create="openCreate()"
      @view="treatment => openDetail(treatment.id)"
    />

    <PreventiveTreatmentFormModal
      v-if="formOpen"
      v-model:open="formOpen"
      :preset-pet-id="presetPetId"
      @saved="handleSaved"
    />

    <PreventiveTreatmentDetailModal
      v-if="detailOpen"
      v-model:open="detailOpen"
      :treatment-id="detailTreatmentId"
    />
  </div>
</template>
