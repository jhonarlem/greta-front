<script setup lang="ts">
withDefaults(defineProps<{
  icon?: string
  title: string
  description?: string
}>(), {
  icon: 'i-lucide-inbox'
})
</script>

<template>
  <div class="flex flex-col items-center justify-center rounded-xl border border-dashed border-default px-6 py-12 text-center">
    <span class="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
      <UIcon
        :name="icon"
        class="size-6 text-primary"
      />
    </span>
    <h3 class="mt-4 text-sm font-semibold text-highlighted">
      {{ title }}
    </h3>
    <p
      v-if="description"
      class="mt-1 max-w-sm text-sm text-muted"
    >
      {{ description }}
    </p>
    <div
      v-if="$slots.default"
      class="mt-4"
    >
      <slot />
    </div>
  </div>
</template>
