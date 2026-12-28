<script setup lang="ts">
import type { Consultation, Pet } from '~/types/api'
import { petSexIconClass, speciesIcon } from '~/utils/catalog'
import { formatCurrency, formatDateTime } from '~/utils/format'

const props = defineProps<{
  consultation: Consultation
  pet: Pet | null
}>()

const petIcon = computed(() => props.pet ? (speciesIcon[props.pet.species] ?? 'i-lucide-paw-print') : 'i-lucide-paw-print')
const petIconClass = computed(() => props.pet ? petSexIconClass[props.pet.sex] : 'bg-primary/10 text-primary')
</script>

<template>
  <UCard :ui="{ body: 'p-5 sm:p-6' }">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex items-start gap-4">
        <span
          class="flex size-14 shrink-0 items-center justify-center rounded-2xl"
          :class="petIconClass"
        >
          <UIcon
            :name="petIcon"
            class="size-7"
          />
        </span>
        <div class="min-w-0">
          <p class="text-xs font-semibold uppercase tracking-wide text-primary">
            Consulta clínica
          </p>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-highlighted">
            {{ consultation.pet_name }}
          </h1>
          <p class="mt-1 text-sm text-toned">
            {{ formatDateTime(consultation.consulted_at) }} · {{ consultation.veterinarian_name }}
          </p>
          <p class="text-sm text-toned">
            Propietario: {{ consultation.owner_name }}
          </p>
        </div>
      </div>
      <div class="text-right">
        <p class="text-xs font-medium uppercase tracking-wide text-toned">
          Total
        </p>
        <p class="font-mono text-2xl font-bold tabular-nums text-highlighted">
          {{ formatCurrency(consultation.total) }}
        </p>
        <UButton
          :to="`/mascotas/${consultation.pet_id}`"
          label="Ver ficha"
          icon="i-lucide-paw-print"
          color="neutral"
          variant="subtle"
          size="sm"
          class="mt-2"
        />
      </div>
    </div>
  </UCard>
</template>
