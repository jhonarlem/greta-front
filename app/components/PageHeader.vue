<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div class="min-w-0 space-y-1">
      <h1 class="text-balance text-2xl font-bold tracking-tight text-highlighted sm:text-[28px]">
        {{ title }}
      </h1>
      <p
        v-if="description"
        class="max-w-2xl text-pretty text-sm leading-relaxed text-toned"
      >
        {{ description }}
      </p>
    </div>

    <div
      v-if="$slots.default"
      class="flex flex-wrap items-center gap-2"
    >
      <slot />
    </div>
  </div>
</template>
