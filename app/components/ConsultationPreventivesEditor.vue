<script setup lang="ts">
import type { SelectOption } from '~/types/api'
import type { ConsultationPreventiveLine } from '~/utils/consultation'
import { preventiveTypeOptions } from '~/utils/catalog'
import { MAX_CONSULTATION_PREVENTIVES, emptyConsultationPreventiveLine } from '~/utils/consultation'
import { todayInput } from '~/utils/format'

defineProps<{
  options: SelectOption<string>[]
  loading: boolean
}>()

const emit = defineEmits<{
  search: [term: string]
}>()

const lines = defineModel<ConsultationPreventiveLine[]>('lines', { required: true })
const searches = defineModel<string[]>('searches', { required: true })

const canAdd = computed(() => lines.value.length < MAX_CONSULTATION_PREVENTIVES)

function addLine() {
  if (!canAdd.value) return
  lines.value.push(emptyConsultationPreventiveLine())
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
          Tratamientos preventivos (opcional)
        </p>
        <p class="text-xs text-toned">
          Vacunas o desparasitaciones aplicadas durante la consulta. Si no indicas fecha, se usa la fecha de la
          consulta.
        </p>
      </div>
      <UButton
        label="Agregar preventivo"
        icon="i-lucide-syringe"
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
      Sin tratamientos preventivos en esta consulta.
    </div>

    <div
      v-for="(line, index) in lines"
      :key="index"
      class="mt-2 space-y-3 rounded-xl border border-default p-3"
    >
      <div class="flex items-center justify-between">
        <p class="text-sm font-semibold text-highlighted">
          Preventivo {{ index + 1 }}
        </p>
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          size="xs"
          :aria-label="`Quitar preventivo ${index + 1}`"
          @click="removeLine(index)"
        />
      </div>

      <div class="grid gap-3 sm:grid-cols-3">
        <UFormField
          label="Tipo"
          :name="`preventive_type_${index}`"
          required
        >
          <USelect
            v-model="line.type"
            :items="preventiveTypeOptions"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Producto del inventario"
          :name="`preventive_product_${index}`"
          hint="Opcional"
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
            placeholder="Sin producto manual"
            :search-input="{ placeholder: 'Buscar producto...', icon: 'i-lucide-search' }"
            class="w-full"
            @update:model-value="value => line.product_id = value ?? ''"
            @update:search-term="value => updateSearch(index, value)"
            @focus="focusLine(index)"
          />
        </UFormField>

        <UFormField
          label="Biológico"
          :name="`preventive_biological_${index}`"
          :required="!line.product_id"
          :hint="line.product_id ? 'Se toma del producto' : undefined"
        >
          <UInput
            v-model="line.biological_name"
            :disabled="Boolean(line.product_id)"
            class="w-full"
          />
        </UFormField>
      </div>

      <div class="grid gap-3 sm:grid-cols-3">
        <UFormField
          label="Laboratorio"
          :name="`preventive_laboratory_${index}`"
          :required="line.type === 'vacuna'"
          :hint="line.type === 'vacuna' ? undefined : 'Opcional'"
        >
          <UInput
            v-model="line.laboratory"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Lote"
          :name="`preventive_lot_${index}`"
          :required="line.type === 'vacuna'"
          :hint="line.type === 'vacuna' ? undefined : 'Opcional'"
        >
          <UInput
            v-model="line.lot"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Vencimiento del lote"
          :name="`preventive_lot_expiration_${index}`"
          hint="Opcional"
        >
          <IsoDatePicker
            v-model="line.lot_expiration_date"
            :min-date="line.application_date || undefined"
          />
        </UFormField>
      </div>

      <div class="grid gap-3 sm:grid-cols-3">
        <UFormField
          label="Fecha de aplicación"
          :name="`preventive_application_${index}`"
          hint="Opcional"
        >
          <IsoDatePicker
            v-model="line.application_date"
            :max-date="todayInput()"
          />
        </UFormField>

        <UFormField
          label="Próxima dosis"
          :name="`preventive_next_dose_${index}`"
          hint="Opcional"
        >
          <IsoDatePicker
            v-model="line.next_dose_date"
            :min-date="line.application_date || undefined"
          />
        </UFormField>

        <UFormField
          label="Dosis administrada"
          :name="`preventive_dose_${index}`"
          hint="Opcional"
        >
          <UInput
            v-model="line.administered_dose"
            class="w-full"
          />
        </UFormField>
      </div>

      <UFormField
        label="Notas"
        :name="`preventive_notes_${index}`"
        hint="Opcional"
      >
        <UInput
          v-model="line.notes"
          class="w-full"
        />
      </UFormField>
    </div>
  </div>
</template>
