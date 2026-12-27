<script setup lang="ts">
import type { ThirdParty } from '~/types/api'

const props = defineProps<{
  thirdParty: ThirdParty | null
  initialUserId?: string
}>()

const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  saved: [message: string, description?: string]
}>()

const {
  form,
  saving,
  formError,
  emailError,
  createAccount,
  editing,
  accountLocked,
  linkedEmailChanged,
  isNit,
  nameLabel,
  canCreateAccount,
  accountHint,
  municipalityOptions,
  municipalitySearch,
  municipalitiesLoading,
  userSelectOptions,
  usersLoading,
  tributeSelectOptions,
  fiscalCodes,
  fiscalSelectOptions,
  handleUserSelected,
  updateRole,
  consultarDian,
  save
} = useThirdPartyForm({
  open,
  thirdParty: () => props.thirdParty,
  initialUserId: () => props.initialUserId,
  onSaved: (message, description) => emit('saved', message, description)
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="false"
    :title="thirdParty ? 'Editar tercero' : 'Nuevo tercero'"
    :description="thirdParty ? 'Actualiza los datos del tercero.' : 'Registra un propietario, proveedor o empleado.'"
    :ui="{ footer: 'justify-end', content: 'max-w-4xl' }"
  >
    <template #body>
      <form
        id="third-party-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="save"
      >
        <div class="grid gap-4 sm:col-span-2 sm:grid-cols-2 sm:items-end">
          <UFormField
            label="Tipo de identificación"
            name="document_type"
            required
          >
            <USelect
              v-model="form.document_type"
              :items="documentTypeOptions"
              class="w-full"
            />
          </UFormField>

          <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-2">
            <UFormField
              label="Número de documento"
              name="document_number"
              required
              class="min-w-0 flex-1"
            >
              <UInput
                v-model="form.document_number"
                class="w-full"
                required
              />
            </UFormField>
            <UFormField
              v-if="isNit"
              label="DV"
              name="dv"
              required
              class="w-12 shrink-0"
            >
              <UInput
                v-model="form.dv"
                readonly
                title="Calculado automáticamente"
                class="w-full text-center"
              />
            </UFormField>
            <UButton
              type="button"
              label="Consultar DIAN"
              icon="i-lucide-search"
              color="primary"
              class="shrink-0"
              @click="consultarDian"
            />
          </div>
        </div>
        <UFormField
          label="Tipo de persona"
          name="organization_type"
          required
        >
          <USelect
            v-model="form.organization_type"
            :items="organizationTypeOptions"
            class="w-full"
          />
        </UFormField>

        <UFormField
          v-if="isNit"
          label="Razón social"
          name="company"
          required
        >
          <UInput
            v-model="form.company"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          :label="nameLabel"
          name="name"
          required
        >
          <UInput
            v-model="form.name"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          label="Correo"
          required
          :error="emailError"
          :hint="linkedEmailChanged ? 'Al guardar, la cuenta vinculada usará este correo para iniciar sesión.' : undefined"
        >
          <UInput
            v-model="form.email"
            type="email"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          label="Celular"
          required
        >
          <UInput
            v-model="form.cellphone"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          label="Cuenta de acceso"
          name="user_id"
        >
          <USelectMenu
            v-model="form.user_id"
            :items="userSelectOptions"
            value-key="value"
            icon="i-lucide-user-round"
            :loading="usersLoading"
            :placeholder="usersLoading ? 'Cargando cuentas...' : 'Busca una cuenta...'"
            :search-input="{ placeholder: 'Buscar cuenta...' }"
            :disabled="accountLocked"
            class="w-full"
            @update:model-value="handleUserSelected"
          />
        </UFormField>

        <UFormField
          v-if="!editing"
          label="Cuenta nueva"
        >
          <div class="flex min-h-9 flex-col justify-center gap-0.5">
            <USwitch
              v-model="createAccount"
              label="Crear cuenta de acceso"
              :disabled="!canCreateAccount"
            />
            <p
              class="text-xs"
              :class="canCreateAccount ? 'text-muted' : 'text-error'"
            >
              {{ accountHint }}
            </p>
          </div>
        </UFormField>

        <UFormField
          label="Municipio"
          required
        >
          <USelectMenu
            v-model="form.municipality_id"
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
        </UFormField>

        <UFormField
          label="Dirección"
          :style="{ order: isNit && !editing ? 2 : undefined }"
          required
        >
          <UInput
            v-model="form.street"
            class="w-full"
            required
          />
        </UFormField>

        <UFormField
          label="Tipo de tributo"
          name="tribute"
          required
        >
          <USelect
            v-model="form.tribute"
            :items="tributeSelectOptions"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Responsabilidades fiscales"
          name="fiscal_responsibilities"
        >
          <USelectMenu
            v-model="fiscalCodes"
            :items="fiscalSelectOptions"
            value-key="value"
            multiple
            icon="i-lucide-landmark"
            placeholder="Selecciona responsabilidades fiscales..."
            :search-input="{ placeholder: 'Buscar responsabilidad...', icon: 'i-lucide-search' }"
            class="w-full"
          />
        </UFormField>

        <!-- En NIT este bloque se coloca al final de la fila junto a Direccion -->
        <div :style="{ order: isNit && !editing ? 2 : undefined }">
          <p class="mb-2 text-sm font-medium text-highlighted">
            Tipo de tercero <span class="text-error">*</span>
          </p>
          <div class="flex flex-wrap gap-4">
            <UCheckbox
              :model-value="form.is_owner"
              label="Propietario"
              @update:model-value="updateRole('is_owner', $event === true)"
            />
            <UCheckbox
              :model-value="form.is_supplier"
              label="Proveedor"
              @update:model-value="updateRole('is_supplier', $event === true)"
            />
            <UCheckbox
              :model-value="form.is_employee"
              label="Empleado"
              @update:model-value="updateRole('is_employee', $event === true)"
            />
          </div>
        </div>

        <UAlert
          v-if="formError"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="formError"
          class="sm:col-span-2"
        />
      </form>
    </template>

    <template #footer>
      <UButton
        label="Cancelar"
        color="neutral"
        variant="subtle"
        icon="i-lucide-x"
        @click="open = false"
      />
      <UButton
        type="submit"
        form="third-party-form"
        :label="thirdParty ? 'Guardar cambios' : 'Crear tercero'"
        :loading="saving"
        color="primary"
        icon="i-lucide-save"
      />
    </template>
  </UModal>
</template>
