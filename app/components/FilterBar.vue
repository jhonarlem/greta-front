<script setup lang="ts">
type FilterColumns = 3 | 4 | 5

withDefaults(defineProps<{
  hasFilters?: boolean
  columns?: FilterColumns
}>(), {
  hasFilters: false,
  columns: 4
})

const emit = defineEmits<{
  clear: []
}>()

const gridClasses: Record<FilterColumns, string> = {
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
}
</script>

<template>
  <div class="flex flex-col gap-3 border-b border-default p-4 xl:flex-row xl:items-end">
    <div
      class="grid flex-1 gap-3"
      :class="gridClasses[columns]"
    >
      <slot />
    </div>
    <UButton
      v-if="hasFilters"
      label="Limpiar filtros"
      icon="i-lucide-filter-x"
      color="neutral"
      variant="subtle"
      size="sm"
      class="w-fit shrink-0"
      @click="emit('clear')"
    />
  </div>
</template>
