<script setup lang="ts">
import type { HistoryEvent } from '~/types/api'

const props = defineProps<{
  event: HistoryEvent | null
}>()

const open = defineModel<boolean>({ default: false })

const { loading, error, consultation, treatment } = useHistoryEventDetail({
  open,
  event: () => props.event
})

const modalTitle = computed(() => props.event?.type === 'preventivo'
  ? 'Detalle del tratamiento'
  : 'Detalle de la consulta')

const modalDescription = computed(() => props.event
  ? [props.event.title, props.event.veterinarian_name].filter(Boolean).join(' · ')
  : undefined)
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    :title="modalTitle"
    :description="modalDescription"
    :ui="{ footer: 'justify-end', content: 'max-w-3xl', body: 'max-h-[70vh] overflow-y-auto', description: 'text-toned' }"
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

      <HistoryConsultationDetail
        v-else-if="event?.type === 'consulta' && consultation"
        :consultation="consultation"
      />

      <HistoryTreatmentDetail
        v-else-if="event?.type === 'preventivo' && treatment"
        :treatment="treatment"
        :status="event.status"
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
