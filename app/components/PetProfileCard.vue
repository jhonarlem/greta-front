<script setup lang="ts">
import type { Pet } from '~/types/api'

withDefaults(defineProps<{
  pet: Pet | null
  loading?: boolean
}>(), {
  loading: false
})

const emit = defineEmits<{
  edit: []
}>()

const auth = useAuthStore()
</script>

<template>
  <UCard :ui="{ body: 'p-5 sm:p-6' }">
    <div
      v-if="loading && !pet"
      class="space-y-4"
    >
      <div class="flex items-start gap-4">
        <USkeleton class="size-14 rounded-2xl" />
        <div class="flex-1 space-y-2">
          <USkeleton class="h-7 w-48" />
          <USkeleton class="h-4 w-72" />
          <USkeleton class="h-4 w-56" />
        </div>
      </div>
      <div class="grid gap-3 border-t border-default pt-5 sm:grid-cols-4">
        <USkeleton
          v-for="i in 4"
          :key="i"
          class="h-12 w-full"
        />
      </div>
    </div>

    <template v-else-if="pet">
      <div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex items-start gap-4">
          <span
            class="flex size-14 shrink-0 items-center justify-center rounded-2xl"
            :class="petSexIconClass[pet.sex]"
          >
            <UIcon
              :name="speciesIcon[pet.species] ?? 'i-lucide-paw-print'"
              class="size-7"
            />
          </span>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-2xl font-bold tracking-tight text-highlighted">
                {{ pet.name }}
              </h1>
              <UBadge
                :label="petStatusLabel(pet.status)"
                :color="petStatusColor(pet.status)"
                variant="subtle"
              />
            </div>
            <p class="mt-1 text-sm text-toned">
              {{ speciesLabel(pet.species) }}<span v-if="pet.breed"> · {{ pet.breed }}</span>
              · {{ sexLabel(pet.sex) }} · {{ ageLabel(pet.birth_date_approx) }}
            </p>
            <p class="mt-1 text-sm text-toned">
              Propietario: <span class="font-medium text-highlighted">{{ pet.owner_name }}</span>
              · {{ pet.owner_document_number }}
            </p>
          </div>
        </div>

        <div
          v-if="pet.status !== 'fallecida'"
          class="flex flex-wrap gap-2"
        >
          <UButton
            :to="`/citas?nueva=1&pet_id=${pet.id}`"
            icon="i-lucide-calendar-plus"
            label="Agendar cita"
            color="neutral"
            variant="subtle"
            size="sm"
          />
          <UButton
            v-if="auth.canManage"
            :to="`/consultas/nueva?pet_id=${pet.id}`"
            icon="i-lucide-stethoscope"
            label="Nueva consulta"
            size="sm"
          />
          <UButton
            v-if="auth.canManage"
            :to="`/tratamientos?nueva=1&pet_id=${pet.id}`"
            icon="i-lucide-syringe"
            label="Tratamiento"
            color="neutral"
            variant="subtle"
            size="sm"
          />
          <UButton
            icon="i-lucide-pencil"
            label="Editar"
            color="neutral"
            variant="subtle"
            size="sm"
            @click="emit('edit')"
          />
        </div>
      </div>

      <div class="mt-6 grid gap-3 border-t border-default pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-toned">
            Peso actual
          </p>
          <p class="mt-1 text-sm font-semibold text-highlighted">
            {{ pet.current_weight_kg ? `${formatQuantity(pet.current_weight_kg)} kg` : 'Sin registrar' }}
          </p>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-toned">
            Color
          </p>
          <p class="mt-1 text-sm font-semibold text-highlighted">
            {{ pet.color || 'Sin registrar' }}
          </p>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-toned">
            Microchip
          </p>
          <p class="mt-1 text-sm font-semibold text-highlighted">
            {{ pet.microchip_number || 'Sin registrar' }}
          </p>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-toned">
            Esterilizado
          </p>
          <p class="mt-1 text-sm font-semibold text-highlighted">
            {{ pet.neutered ? 'Sí' : 'No' }}
          </p>
        </div>
      </div>
    </template>
  </UCard>
</template>
