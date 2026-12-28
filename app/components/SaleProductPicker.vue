<script setup lang="ts">
import type { SelectOption } from '~/types/api'

defineProps<{
  items: SelectOption<string>[]
  loading: boolean
}>()

const emit = defineEmits<{
  select: [productId: string]
}>()

const searchTerm = defineModel<string>('searchTerm', { default: '' })
const selected = ref('')

function handleSelect(productId: string | undefined) {
  selected.value = ''
  searchTerm.value = ''
  if (productId) emit('select', productId)
}
</script>

<template>
  <UFormField
    label="Agregar producto"
    name="product_picker"
    hint="Busca por nombre o código de barras y selecciona para agregarlo."
  >
    <USelectMenu
      v-model:search-term="searchTerm"
      :model-value="selected"
      :items="items"
      :loading="loading"
      value-key="value"
      ignore-filter
      icon="i-lucide-package"
      placeholder="Buscar producto por nombre o código"
      :search-input="{ placeholder: 'Nombre o código del producto...', icon: 'i-lucide-search' }"
      class="w-full"
      @update:model-value="handleSelect"
    />
  </UFormField>
</template>
