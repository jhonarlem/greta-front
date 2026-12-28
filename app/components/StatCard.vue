<script setup lang="ts">
import type { UiTone } from '~/utils/tone'
import { toneChipClasses } from '~/utils/tone'

withDefaults(defineProps<{
  label: string
  value: string | number
  icon: string
  hint?: string
  color?: UiTone
  to?: string
  loading?: boolean
}>(), {
  color: 'primary',
  loading: false
})
</script>

<template>
  <UCard
    :to="to"
    :ui="{ body: 'p-4 sm:p-5' }"
    class="h-full"
    :class="to ? 'transition hover:ring-primary/40 hover:shadow-sm' : ''"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="truncate text-sm font-medium text-toned">
          {{ label }}
        </p>
        <USkeleton
          v-if="loading"
          class="mt-2 h-8 w-20"
        />
        <p
          v-else
          class="mt-1 text-2xl font-bold tracking-tight tabular-nums text-highlighted sm:text-3xl"
        >
          {{ value }}
        </p>
      </div>
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-xl"
        :class="toneChipClasses[color]"
      >
        <UIcon
          :name="icon"
          class="size-5"
        />
      </span>
    </div>
    <p
      v-if="hint"
      class="mt-3 text-xs leading-relaxed text-toned"
    >
      {{ hint }}
    </p>
  </UCard>
</template>
