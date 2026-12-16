<script setup lang="ts">
withDefaults(defineProps<{
  collapsed?: boolean
  subtitle?: string
}>(), {
  collapsed: false
})
</script>

<template>
  <NuxtLink
    to="/"
    class="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    aria-label="Greta, ir al inicio"
  >
    <AppIcon class="size-9" />
    <span
      v-if="!collapsed"
      class="flex min-w-0 flex-col items-start text-left leading-none"
    >
      <span class="truncate text-lg font-extrabold tracking-tight text-highlighted">Greta</span>
      <span class="mt-1 truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{{ subtitle || 'Clínica veterinaria' }}</span>
    </span>
  </NuxtLink>
</template>
