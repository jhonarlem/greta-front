<script setup lang="ts">
const props = defineProps<{
  treatmentId: string | null
}>()

const open = defineModel<boolean>('open', { default: false })

const { loading, error, treatment } = usePreventiveTreatmentDetail({
  open,
  treatmentId: () => props.treatmentId
})

const modalDescription = computed(() => treatment.value
  ? `${treatment.value.biological_name} · ${treatment.value.pet_name}`
  : undefined)
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    title="Detalle del tratamiento"
    :description="modalDescription"
    :ui="{
      footer: 'justify-end',
      content: 'max-w-3xl',
      body: 'max-h-[70vh] overflow-y-auto',
      description: 'text-toned'
    }"
  >
    <template #body>
      <div
        v-if="loading"
        class="space-y-3"
      >
        <USkeleton
          v-for="i in 4"
          :key="i"
          class="h-16 w-full rounded-xl"
        />
      </div>

      <UAlert
        v-else-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="error"
      />

      <HistoryTreatmentDetail
        v-else-if="treatment"
        :treatment="treatment"
      />
    </template>

    <template #footer>
      <UButton
        label="Cerrar"
        icon="i-lucide-x"
        color="neutral"
        variant="subtle"
        @click="open = false"
      />
    </template>
  </UModal>
</template>
