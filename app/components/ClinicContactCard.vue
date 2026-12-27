<script setup lang="ts">
import type { SelectOption } from '~/types/api'

withDefaults(defineProps<{
  disabled?: boolean
  municipalityLabel: string
  municipalityOptions: SelectOption<string>[]
  municipalitiesLoading?: boolean
}>(), {
  disabled: false,
  municipalitiesLoading: false
})

const address = defineModel<string>('address', { required: true })
const phone = defineModel<string>('phone', { required: true })
const email = defineModel<string>('email', { required: true })
const municipalityId = defineModel<string>('municipalityId', { required: true })
const municipalitySearch = defineModel<string>('municipalitySearch', { required: true })
const logoUrl = defineModel<string>('logoUrl', { required: true })
</script>

<template>
  <UCard>
    <template #header>
      <div class="flex items-center gap-2">
        <UIcon
          name="i-lucide-contact-round"
          class="size-5 text-primary"
        />
        <h2 class="text-base font-semibold text-highlighted">
          Contacto y ubicación
        </h2>
      </div>
    </template>

    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField
        label="Dirección"
        name="address"
        required
        class="sm:col-span-2"
      >
        <UInput
          v-model="address"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Teléfono"
        name="phone"
        required
      >
        <UInput
          v-model="phone"
          type="tel"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Correo"
        name="email"
        required
      >
        <UInput
          v-model="email"
          type="email"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Municipio"
        name="municipality_id"
        required
        class="sm:col-span-2"
      >
        <USelectMenu
          v-if="!disabled"
          v-model="municipalityId"
          v-model:search-term="municipalitySearch"
          :items="municipalityOptions"
          :loading="municipalitiesLoading"
          value-key="value"
          ignore-filter
          icon="i-lucide-map-pin"
          placeholder="Busca un municipio..."
          :search-input="{ placeholder: 'Buscar municipio...', icon: 'i-lucide-search' }"
          class="w-full"
        />
        <UInput
          v-else
          :model-value="municipalityLabel"
          disabled
          icon="i-lucide-map-pin"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="URL del logo"
        name="logo_url"
        hint="Opcional"
        class="sm:col-span-2"
      >
        <UInput
          v-model="logoUrl"
          icon="i-lucide-image"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <div
        v-if="logoUrl"
        class="flex items-center gap-3 sm:col-span-2"
      >
        <img
          :src="logoUrl"
          alt="Vista previa del logo de la clínica"
          class="size-14 rounded-lg border border-default bg-default object-contain p-1"
        >
        <p class="text-xs text-toned">
          Vista previa del logo.
        </p>
      </div>
    </div>
  </UCard>
</template>
