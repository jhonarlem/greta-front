<script setup lang="ts">
defineProps<{
  label: string
  value?: string | number | null
}>()
</script>

<template>
  <div>
    <p class="text-xs font-medium uppercase tracking-wide text-toned">
      {{ label }}
    </p>
    <p class="mt-1 text-sm font-medium text-highlighted">
      <slot>{{ value ?? '—' }}</slot>
    </p>
  </div>
</template>
