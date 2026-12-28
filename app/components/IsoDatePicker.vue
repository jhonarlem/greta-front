<script setup lang="ts">
import type { DateValue } from '@internationalized/date'
import { calendarDateToInput, toCalendarDate } from '~/utils/format'

const props = withDefaults(defineProps<{
  minDate?: string
  maxDate?: string
  disabled?: boolean
}>(), {
  disabled: false
})

const model = defineModel<string>({ default: '' })

// DatePicker de Nuxt UI trabaja con CalendarDate; este envoltorio conserva el texto ISO yyyy-mm-dd.
const dateValue = computed<DateValue | undefined>({
  get: () => toCalendarDate(model.value),
  set: (value) => {
    model.value = calendarDateToInput(value)
  }
})

const minValue = computed(() => toCalendarDate(props.minDate))
const maxValue = computed(() => toCalendarDate(props.maxDate))
</script>

<template>
  <DatePicker
    v-model="dateValue"
    :min-value="minValue"
    :max-value="maxValue"
    :disabled="disabled"
  />
</template>
