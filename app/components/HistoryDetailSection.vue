<script setup lang="ts">
type SectionColor = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'

withDefaults(defineProps<{
  title: string
  icon: string
  color?: SectionColor
  flush?: boolean
}>(), {
  color: 'primary',
  flush: false
})

const colorClasses: Record<SectionColor, string> = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  success: 'bg-success/10 text-success',
  info: 'bg-info/10 text-info',
  warning: 'bg-warning/10 text-warning',
  error: 'bg-error/10 text-error',
  neutral: 'bg-elevated text-toned'
}
</script>

<template>
  <section class="overflow-hidden rounded-xl border border-default bg-elevated/20">
    <div class="flex items-center gap-2.5 border-b border-default px-4 py-3">
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-lg"
        :class="colorClasses[color]"
      >
        <UIcon
          :name="icon"
          class="size-4"
        />
      </span>
      <h3 class="text-sm font-semibold text-highlighted">
        {{ title }}
      </h3>
      <div
        v-if="$slots.actions"
        class="ms-auto"
      >
        <slot name="actions" />
      </div>
    </div>
    <div :class="flush ? '' : 'p-4'">
      <slot />
    </div>
  </section>
</template>
