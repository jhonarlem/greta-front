<script setup lang="ts">
withDefaults(defineProps<{
  autocomplete?: string
  required?: boolean
  size?: 'sm' | 'md' | 'lg'
}>(), {
  autocomplete: 'new-password',
  required: false
})

const model = defineModel<string>({ default: '' })
const visible = ref(false)
</script>

<template>
  <UInput
    v-model="model"
    :type="visible ? 'text' : 'password'"
    icon="i-lucide-lock"
    :autocomplete="autocomplete"
    :required="required"
    :size="size"
    class="w-full"
  >
    <template #trailing>
      <UButton
        type="button"
        color="neutral"
        variant="link"
        size="xs"
        :icon="visible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
        :aria-label="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        @click="visible = !visible"
      />
    </template>
  </UInput>
</template>
