<script setup lang="ts">
withDefaults(defineProps<{
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  confirmIcon?: string
  cancelIcon?: string
  color?: 'primary' | 'success' | 'error' | 'warning' | 'neutral'
  loading?: boolean
}>(), {
  confirmLabel: 'Confirmar',
  cancelLabel: 'Cancelar',
  cancelIcon: 'i-lucide-x',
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
    :dismissible="false"
    :title="title"
    :description="description"
    :ui="{ footer: 'justify-end' }"
  >
    <template #footer>
      <UButton
        :label="cancelLabel"
        :icon="cancelIcon"
        color="neutral"
        variant="subtle"
        :disabled="loading"
        @click="open = false"
      />
      <UButton
        :label="confirmLabel"
        :icon="confirmIcon"
        :color="color"
        :loading="loading"
        @click="emit('confirm')"
      />
    </template>
  </UModal>
</template>
