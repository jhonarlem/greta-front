<script setup lang="ts">
import type { Consultation } from '~/types/api'

definePageMeta({
  title: 'Nueva consulta'
})

const auth = useAuthStore()
if (!auth.canManage) {
  await navigateTo('/consultas')
}

const route = useRoute()
const toast = useToast()
const presetPetId = computed(() => (
  typeof route.query.pet_id === 'string' ? route.query.pet_id : undefined
))

async function handleSaved(consultation: Consultation) {
  toast.add({
    title: 'Consulta registrada',
    color: 'success',
    icon: 'i-lucide-circle-check'
  })
  await navigateTo(`/consultas/${consultation.id}`)
}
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

    <PageHeader
      title="Nueva consulta"
      description="Registra la atención en la historia clínica y descuenta los productos usados."
    />

    <ConsultationForm
      :preset-pet-id="presetPetId"
      @saved="handleSaved"
    />
  </div>
</template>
