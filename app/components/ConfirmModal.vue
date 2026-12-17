<script setup lang="ts">
withDefaults(defineProps<{
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  color?: 'primary' | 'error' | 'warning' | 'neutral'
  loading?: boolean
}>(), {
  confirmLabel: 'Confirmar',
  cancelLabel: 'Cancelar',
  color: 'primary',
  loading: false
})

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  confirm: []
}>()
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title"
    :description="description"
    :ui="{ footer: 'justify-end' }"
  >
    <template #footer>
      <UButton
        :label="cancelLabel"
        color="neutral"
        variant="ghost"
        :disabled="loading"
        @click="open = false"
      />
      <UButton
        :label="confirmLabel"
        :color="color"
        :loading="loading"
        @click="emit('confirm')"
      />
    </template>
  </UModal>
</template>
