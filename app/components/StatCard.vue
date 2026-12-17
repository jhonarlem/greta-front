<script setup lang="ts">
withDefaults(defineProps<{
  label: string
  value: string | number
  icon: string
  hint?: string
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral'
  to?: string
  loading?: boolean
}>(), {
  color: 'primary',
  loading: false
})

const colorClasses: Record<string, string> = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  error: 'bg-error/10 text-error',
  info: 'bg-info/10 text-info',
  neutral: 'bg-elevated text-muted'
}
</script>

<template>
  <UCard
    :to="to"
    :ui="{ body: 'p-4 sm:p-5' }"
    :class="to ? 'transition hover:ring-primary/40 hover:shadow-sm' : ''"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="truncate text-[13px] font-medium text-muted">
          {{ label }}
        </p>
        <USkeleton
          v-if="loading"
          class="mt-2 h-7 w-16"
        />
        <p
          v-else
          class="mt-1 text-2xl font-bold tracking-tight text-highlighted"
        >
          {{ value }}
        </p>
      </div>
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-xl"
        :class="colorClasses[color]"
      >
        <UIcon
          :name="icon"
          class="size-5"
        />
      </span>
    </div>
    <p
      v-if="hint"
      class="mt-3 text-xs text-dimmed"
    >
      {{ hint }}
    </p>
  </UCard>
</template>
