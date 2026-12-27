<script setup lang="ts">
definePageMeta({
  title: 'Configuración'
})

const auth = useAuthStore()
const clinic = useClinicSettings()
const canEdit = computed(() => auth.isAdmin)

const pending = computed(() => clinic.pending.value && !clinic.settings.value)
const loadError = computed(() => !clinic.pending.value && !clinic.settings.value)

const {
  form,
  saving,
  formError,
  save
} = useClinicSettingsForm({ canEdit })

const {
  municipalityOptions,
  municipalitySearch,
  municipalitiesLoading
} = useClinicMunicipalities({
  enabled: canEdit,
  currentSettings: () => clinic.settings.value,
  selectedId: () => form.municipality_id
})

onMounted(async () => {
  if (!clinic.settings.value) await clinic.load(true)
})
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Configuración de la clínica"
      description="Datos de la veterinaria, contacto, información fiscal y facturación electrónica."
    />

    <UAlert
      v-if="loadError"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      title="No pudimos cargar la configuración de la clínica. Intenta recargar la página."
    />

    <UAlert
      v-if="!canEdit"
      color="info"
      variant="subtle"
      icon="i-lucide-info"
      title="Solo un administrador puede modificar la configuración."
    />

    <div
      v-if="pending"
      class="space-y-4"
    >
      <USkeleton class="h-64 w-full" />
      <USkeleton class="h-72 w-full" />
    </div>

    <form
      v-else-if="clinic.settings.value"
      class="space-y-5"
      @submit.prevent="save"
    >
      <div class="grid gap-5 xl:grid-cols-3">
        <div class="space-y-5 xl:col-span-2">
          <ClinicIdentityCard
            v-model:business-name="form.business_name"
            v-model:trade-name="form.trade_name"
            v-model:nit="form.nit"
            v-model:dv="form.dv"
            v-model:economic-activity="form.economic_activity"
            v-model:organization-type="form.organization_type"
            v-model:registration-code="form.registration_code"
            :disabled="!canEdit"
          />

          <ClinicContactCard
            v-model:address="form.address"
            v-model:phone="form.phone"
            v-model:email="form.email"
            v-model:municipality-id="form.municipality_id"
            v-model:municipality-search="municipalitySearch"
            v-model:logo-url="form.logo_url"
            :disabled="!canEdit"
            :municipality-label="clinic.settings.value.municipality_label"
            :municipality-options="municipalityOptions"
            :municipalities-loading="municipalitiesLoading"
          />
        </div>

        <ClinicBillingCard
          v-model:electronic-invoicing-enabled="form.is_electronic_invoicing_enabled"
          v-model:vat-responsible="form.is_vat_responsible"
          v-model:fiscal-responsibilities="form.fiscal_responsibilities"
          :disabled="!canEdit"
        />
      </div>

      <UAlert
        v-if="formError"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="formError"
      />

      <div
        v-if="canEdit"
        class="flex justify-end"
      >
        <UButton
          type="submit"
          label="Guardar cambios"
          icon="i-lucide-save"
          color="primary"
          :loading="saving"
        />
      </div>
    </form>
  </div>
</template>
