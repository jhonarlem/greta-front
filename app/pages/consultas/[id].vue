<script setup lang="ts">
import { useConsultationDetail } from '~/composables/useConsultationDetail'

definePageMeta({
  title: 'Detalle de consulta'
})

const route = useRoute()
const consultationId = computed(() => String(route.params.id))

const { consultation, pet, pending, errorMessage } = await useConsultationDetail(consultationId)

useHead({
  title: computed(() => consultation.value ? `Consulta de ${consultation.value.pet_name}` : 'Detalle de consulta')
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex items-center gap-2">
      <UButton
        to="/consultas"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        size="sm"
        label="Consultas"
      />
    </div>

    <UAlert
      v-if="errorMessage"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="errorMessage"
    />

    <div
      v-else-if="pending"
      class="space-y-4"
    >
      <USkeleton class="h-32 w-full" />
      <USkeleton class="h-64 w-full" />
    </div>

    <template v-else-if="consultation">
      <ConsultationDetailHeader
        :consultation="consultation"
        :pet="pet"
      />
      <ConsultationDetailBody :consultation="consultation" />
    </template>
  </div>
</template>
