<script setup lang="ts">
import type { OrganizationType } from '~/types/api'

withDefaults(defineProps<{
  disabled?: boolean
}>(), {
  disabled: false
})

const businessName = defineModel<string>('businessName', { required: true })
const tradeName = defineModel<string>('tradeName', { required: true })
const nit = defineModel<string>('nit', { required: true })
const dv = defineModel<string>('dv', { required: true })
const economicActivity = defineModel<string>('economicActivity', { required: true })
const organizationType = defineModel<OrganizationType>('organizationType', { required: true })
const registrationCode = defineModel<string>('registrationCode', { required: true })
</script>

<template>
  <UCard>
    <template #header>
      <div class="flex items-center gap-2">
        <UIcon
          name="i-lucide-building-2"
          class="size-5 text-primary"
        />
        <h2 class="text-base font-semibold text-highlighted">
          Datos de la clínica
        </h2>
      </div>
    </template>

    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField
        label="Razón social"
        name="business_name"
        required
      >
        <UInput
          v-model="businessName"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Nombre comercial"
        name="trade_name"
        hint="Opcional"
      >
        <UInput
          v-model="tradeName"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="NIT"
        name="nit"
        required
      >
        <UInput
          v-model="nit"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Dígito de verificación"
        name="dv"
        hint="Opcional, entre 0 y 9"
      >
        <UInput
          v-model="dv"
          type="number"
          min="0"
          max="9"
          step="1"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Tipo de organización"
        name="organization_type"
        required
      >
        <USelect
          v-model="organizationType"
          :items="organizationTypeOptions"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Actividad económica"
        name="economic_activity"
        hint="Opcional"
      >
        <UInput
          v-model="economicActivity"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Matrícula mercantil"
        name="registration_code"
        hint="Opcional"
        class="sm:col-span-2"
      >
        <UInput
          v-model="registrationCode"
          icon="i-lucide-file-badge"
          :disabled="disabled"
          class="w-full"
        />
      </UFormField>
    </div>
  </UCard>
</template>
