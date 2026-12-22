<script setup lang="ts">
import type { TimelineItem } from '@nuxt/ui'
import type { HistoryEvent } from '~/types/api'

type TimelineColor = 'primary' | 'success' | 'warning' | 'error' | 'info'

interface HistoryTimelineItem extends TimelineItem {
  event: HistoryEvent
}

const props = defineProps<{
  events: HistoryEvent[]
}>()

const emit = defineEmits<{
  select: [event: HistoryEvent]
}>()

// Color del indicador segun el tipo de registro y el estado de la proxima dosis.
function eventColor(event: HistoryEvent): TimelineColor {
  if (event.type === 'consulta') return 'primary'
  switch (event.status) {
    case 'vigente': return 'success'
    case 'proxima': return 'warning'
    case 'vencida': return 'error'
    default: return 'info'
  }
}

const indicatorClasses = {
  primary: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
  info: 'text-info'
} as const

function indicatorClass(item: TimelineItem): string {
  const historyItem = item as HistoryTimelineItem
  return indicatorClasses[eventColor(historyItem.event)]
}

const timelineItems = computed<HistoryTimelineItem[]>(() => props.events.map(event => ({
  value: `${event.type}-${event.id}`,
  date: event.type === 'consulta' ? formatDateTime(event.date) : formatDate(event.date),
  title: [event.title, event.veterinarian_name].filter(Boolean).join(' · '),
  icon: event.type === 'consulta' ? 'i-lucide-stethoscope' : 'i-lucide-syringe',
  avatar: { color: eventColor(event) },
  event
})))

function handleSelect(_event: Event, item: TimelineItem) {
  const historyItem = item as HistoryTimelineItem
  if (historyItem.event) emit('select', historyItem.event)
}
</script>

<template>
  <UTimeline
    :items="timelineItems"
    :ui="{ item: '-mx-3 cursor-pointer rounded-xl px-3 py-2.5 transition hover:bg-elevated' }"
    @select="handleSelect"
  >
    <template #indicator="{ item }">
      <UIcon
        :name="item.icon"
        class="size-4"
        :class="indicatorClass(item)"
      />
    </template>
  </UTimeline>
</template>
