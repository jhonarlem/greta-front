<script setup lang="ts">
withDefaults(defineProps<{
  disabled?: boolean
}>(), {
  disabled: false
})

const model = defineModel<string>({ default: '' })

function formatInput(raw: string): string {
  const cleaned = raw.replace(/[^\d,]/g, '')
  const [integerRaw = '', ...decimalParts] = cleaned.split(',')
  const fraction = decimalParts.join('').slice(0, 2)
  const digits = integerRaw.replace(/^0+(?=\d)/, '')
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const hasComma = cleaned.includes(',')
  if (!grouped && !hasComma) return ''
  const integerPart = grouped || '0'
  return hasComma ? `${integerPart},${fraction}` : integerPart
}

function handleUpdate(value: string | number) {
  model.value = formatInput(String(value ?? ''))
}

function handleBlur() {
  if (model.value.endsWith(',')) model.value = model.value.slice(0, -1)
}

watch(model, (value) => {
  const formatted = formatInput(value ?? '')
  if (formatted !== value) model.value = formatted
}, { immediate: true })
</script>

<template>
  <UInput
    :model-value="model"
    :disabled="disabled"
    inputmode="decimal"
    class="w-full"
    :ui="{ base: 'text-right font-mono tabular-nums' }"
    @update:model-value="handleUpdate"
    @blur="handleBlur"
  >
    <template #leading>
      <span class="text-toned">$</span>
    </template>
  </UInput>
</template>
