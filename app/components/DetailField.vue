<script setup lang="ts">
defineProps<{
  label: string
  value?: string | number | null
}>()
</script>

<template>
  <div class="min-w-0">
    <p class="text-xs font-medium uppercase tracking-wide text-toned">
      {{ label }}
    </p>
    <p class="mt-1 break-words text-sm font-medium text-highlighted">
      <slot>{{ value ?? '—' }}</slot>
    </p>
  </div>
</template>
