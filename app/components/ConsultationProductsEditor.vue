<script setup lang="ts">
import type { SelectOption } from '~/types/api'
import type { ConsultationProductLine } from '~/utils/consultation'
import {
  MAX_CONSULTATION_PRODUCTS,
  emptyConsultationProductLine,
  normalizeConsultationText
} from '~/utils/consultation'

defineProps<{
  options: SelectOption<string>[]
  loading: boolean
}>()

const emit = defineEmits<{
  search: [term: string]
}>()

const lines = defineModel<ConsultationProductLine[]>('lines', { required: true })
const searches = defineModel<string[]>('searches', { required: true })

const canAdd = computed(() => lines.value.length < MAX_CONSULTATION_PRODUCTS)

function addLine() {
  if (!canAdd.value) return
  lines.value.push(emptyConsultationProductLine())
  searches.value.push('')
}

function removeLine(index: number) {
  lines.value.splice(index, 1)
  searches.value.splice(index, 1)
}

function updateSearch(index: number, value: string) {
  searches.value[index] = value
  emit('search', value)
}

function focusLine(index: number) {
  emit('search', searches.value[index] ?? '')
}
</script>

<template>
  <div>
    <div class="mb-2 flex items-center justify-between gap-3">
      <div>
        <p class="text-sm font-semibold text-highlighted">
          Productos usados
        </p>
        <p class="text-xs text-toned">
          Se descuentan del inventario al guardar.
        </p>
      </div>
      <UButton
        label="Agregar producto"
        icon="i-lucide-plus"
        color="neutral"
        variant="subtle"
        size="sm"
        :disabled="!canAdd"
        @click="addLine"
      />
    </div>

    <div
      v-if="!lines.length"
      class="rounded-lg border border-dashed border-default px-4 py-3 text-sm text-toned"
    >
      Sin productos. Puedes registrar la consulta solo con los servicios.
    </div>

    <div
      v-for="(line, index) in lines"
      :key="index"
      class="mt-2 grid gap-3 rounded-xl border border-default p-3 sm:grid-cols-[minmax(0,1fr)_130px_minmax(0,1fr)_auto] sm:items-end"
    >
      <UFormField
        label="Producto"
        :name="`product_${index}`"
        required
      >
        <USelectMenu
          :model-value="line.product_id"
          :search-term="searches[index] ?? ''"
          :items="options"
          :loading="loading"
          value-key="value"
          ignore-filter
          clear
          icon="i-lucide-package"
          placeholder="Selecciona un producto"
          :search-input="{ placeholder: 'Buscar producto...', icon: 'i-lucide-search' }"
          class="w-full"
          @update:model-value="value => line.product_id = value ?? ''"
          @update:search-term="value => updateSearch(index, value)"
          @focus="focusLine(index)"
        />
      </UFormField>

      <UFormField
        label="Cantidad"
        :name="`quantity_${index}`"
        required
      >
        <UInput
          :model-value="line.quantity"
          type="number"
          min="0.01"
          step="0.01"
          class="w-full"
          :ui="{ base: 'font-mono tabular-nums' }"
          @update:model-value="value => line.quantity = normalizeConsultationText(value)"
        />
      </UFormField>

      <UFormField
        label="Vía de administración"
        :name="`route_${index}`"
      >
        <UInput
          v-model="line.administration_route"
          class="w-full"
        />
      </UFormField>

      <UButton
        icon="i-lucide-trash-2"
        color="error"
        variant="ghost"
        class="justify-self-end sm:mb-0.5"
        :aria-label="`Quitar producto ${index + 1}`"
        @click="removeLine(index)"
      />
    </div>
  </div>
</template>
