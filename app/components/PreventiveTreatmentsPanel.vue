<script setup lang="ts">
import type { Paginated, PreventiveTreatment, PreventiveTreatmentType } from '~/types/api'

defineProps<{
  data?: Paginated<PreventiveTreatment>
  loading: boolean
  errorMessage: string
  canManage: boolean
  hasFilters: boolean
}>()

const emit = defineEmits<{
  create: []
  view: [treatment: PreventiveTreatment]
}>()

const petId = defineModel<string | undefined>('petId')
const veterinarianId = defineModel<string | undefined>('veterinarianId')
const typeFilter = defineModel<PreventiveTreatmentType | undefined>('type')
const from = defineModel<string>('from', { default: '' })
const to = defineModel<string>('to', { default: '' })
const page = defineModel<number>('page', { required: true })
</script>

<template>
  <div class="space-y-4">
    <UAlert
      v-if="errorMessage"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="errorMessage"
    />

    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <PreventiveTreatmentFilters
        v-model:pet-id="petId"
        v-model:veterinarian-id="veterinarianId"
        v-model:type="typeFilter"
        v-model:from="from"
        v-model:to="to"
        :has-filters="hasFilters"
      />

      <PreventiveTreatmentsTable
        :treatments="data?.data ?? []"
        :loading="loading"
        :has-filters="hasFilters"
        :can-manage="canManage"
        @create="emit('create')"
        @view="treatment => emit('view', treatment)"
      />

      <template
        v-if="data && data.total > data.per_page"
        #footer
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-toned">
            {{ data.total }} tratamientos
          </p>
          <UPagination
            v-model:page="page"
            :total="data.total"
            :items-per-page="data.per_page"
          />
        </div>
      </template>
    </UCard>
  </div>
</template>
