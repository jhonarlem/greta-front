<script setup lang="ts">
import type { UiTone } from '~/utils/tone'
import { toneChipClasses } from '~/utils/tone'

withDefaults(defineProps<{
  title: string
  icon: string
  color?: UiTone
  flush?: boolean
}>(), {
  color: 'primary',
  flush: false
})
</script>

<template>
  <section class="overflow-hidden rounded-xl border border-default bg-default">
    <div class="flex items-center gap-3 border-b border-default px-4 py-3 sm:px-6">
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-lg"
        :class="toneChipClasses[color]"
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
    <div :class="flush ? '' : 'p-4 sm:p-6'">
      <slot />
    </div>
  </section>
</template>
