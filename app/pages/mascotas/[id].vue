<script setup lang="ts">
definePageMeta({
  title: 'Ficha de la mascota'
})

const route = useRoute()
const petId = computed(() => String(route.params.id))

const {
  pet,
  petPending,
  petErrorMessage,
  treatments,
  cardPending,
  cardErrorMessage,
  summary,
  events,
  historyPending,
  historyErrorMessage,
  historyTotal,
  historyPerPage,
  historyType,
  historyFrom,
  historyTo,
  historyPage,
  tab,
  editOpen,
  eventModalOpen,
  selectedEvent,
  openEvent,
  handleSaved
} = await usePetDetail(petId)

useHead({
  title: computed(() => pet.value ? `${pet.value.name} · Ficha` : 'Ficha de la mascota')
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex items-center gap-2">
      <UButton
        to="/mascotas"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        size="sm"
        label="Mascotas"
      />
    </div>

    <UAlert
      v-if="petErrorMessage"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="petErrorMessage"
    />

    <template v-else>
      <PetProfileCard
        :pet="pet"
        :loading="petPending"
        @edit="editOpen = true"
      />

      <div class="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Consultas"
          :value="summary?.consultations ?? 0"
          icon="i-lucide-stethoscope"
          color="info"
          :loading="historyPending"
        />
        <StatCard
          label="Tratamientos preventivos"
          :value="summary?.preventive_treatments ?? 0"
          icon="i-lucide-syringe"
          color="primary"
          :loading="historyPending"
        />
        <StatCard
          label="Próxima dosis"
          :value="summary?.next_dose_date ? formatDate(summary.next_dose_date) : '—'"
          icon="i-lucide-calendar-clock"
          color="warning"
          :hint="summary?.next_dose_status ? preventiveStatusLabel(summary.next_dose_status) : undefined"
          :loading="historyPending"
        />
      </div>

      <UTabs
        v-model="tab"
        :items="[
          { label: 'Carné de vacunación', value: 'card', icon: 'i-lucide-book-heart' },
          { label: 'Historia clínica', value: 'history', icon: 'i-lucide-history' }
        ]"
        :content="false"
        class="w-full"
      />

      <PetCardPanel
        v-if="tab === 'card'"
        :pet-id="petId"
        :treatments="treatments"
        :loading="cardPending"
        :error="cardErrorMessage"
      />

      <PetHistoryPanel
        v-else
        v-model:type="historyType"
        v-model:from="historyFrom"
        v-model:to="historyTo"
        v-model:page="historyPage"
        :events="events"
        :total="historyTotal"
        :per-page="historyPerPage"
        :loading="historyPending"
        :error="historyErrorMessage"
        @select="openEvent"
      />
    </template>

    <PetFormModal
      v-model="editOpen"
      :pet="pet"
      @saved="handleSaved"
    />

    <HistoryEventModal
      v-model="eventModalOpen"
      :event="selectedEvent"
    />
  </div>
</template>
