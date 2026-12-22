<script setup lang="ts">
import type { DateValue } from '@internationalized/date'

interface DateRangeLike {
  start?: DateValue
  end?: DateValue
}

withDefaults(defineProps<{
  maxValue?: DateValue
  minValue?: DateValue
  disabled?: boolean
}>(), {
  disabled: false
})

const model = defineModel<DateValue | undefined>()
const open = ref(false)

function isDateRange(value: DateValue | DateRangeLike): value is DateRangeLike {
  return 'start' in value || 'end' in value
}

function handleSelect(value: DateValue | DateRangeLike | DateValue[] | null | undefined) {
  let date: DateValue | undefined
  if (Array.isArray(value)) {
    date = value[0]
  } else if (value && isDateRange(value)) {
    date = value.start ?? value.end
  } else {
    date = value ?? undefined
  }
  model.value = date
  if (date) open.value = false
}
</script>

<template>
  <div class="w-full">
    <UPopover
      v-model:open="open"
      :content="{ align: 'start' }"
    >
      <UInputDate
        v-model="model"
        :max-value="maxValue"
        :min-value="minValue"
        :disabled="disabled"
        class="w-full"
      >
        <template #trailing>
          <UIcon
            name="i-lucide-calendar"
            class="size-4 text-dimmed"
          />
        </template>
      </UInputDate>

      <template #content>
        <UCalendar
          :model-value="model"
          :max-value="maxValue"
          :min-value="minValue"
          class="p-2"
          @update:model-value="handleSelect"
        />
      </template>
    </UPopover>
  </div>
</template>
