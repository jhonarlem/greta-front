<script setup lang="ts">
import type { DropdownMenuItem, TableColumn } from '@nuxt/ui'
import type { Pet } from '~/types/api'

defineProps<{
  pets: Pet[]
  loading: boolean
  canCreate: boolean
  hasFilters: boolean
}>()

const emit = defineEmits<{
  create: []
  edit: [pet: Pet]
  activate: [pet: Pet]
  deactivate: [pet: Pet]
  deceased: [pet: Pet]
}>()

const auth = useAuthStore()

const columns: TableColumn<Pet>[] = [
  { accessorKey: 'name', header: 'Mascota' },
  { accessorKey: 'owner_name', header: 'Propietario' },
  { id: 'age', header: 'Edad' },
  { accessorKey: 'current_weight_kg', header: 'Peso' },
  { accessorKey: 'status', header: 'Estado' },
  { id: 'actions', header: 'Acciones', meta: { class: { th: 'text-right', td: 'text-right' } } }
]

function rowActions(pet: Pet): DropdownMenuItem[][] {
  const items: DropdownMenuItem[] = [
    {
      label: 'Ver carné e historia',
      icon: 'i-lucide-file-heart',
      color: 'primary',
      to: `/mascotas/${pet.id}`
    }
  ]

  if (pet.status !== 'fallecida') {
    items.push({
      label: 'Editar',
      icon: 'i-lucide-pencil',
      color: 'warning',
      onSelect: () => emit('edit', pet)
    })
  }

  if (auth.isAdmin) {
    if (pet.status === 'inactiva') {
      items.push({
        label: 'Activar',
        icon: 'i-lucide-circle-check',
        color: 'success',
        onSelect: () => emit('activate', pet)
      })
    } else if (pet.status === 'activa') {
      items.push({
        label: 'Desactivar',
        icon: 'i-lucide-ban',
        color: 'error',
        onSelect: () => emit('deactivate', pet)
      })
    }
  }

  if (pet.status !== 'fallecida') {
    items.push({
      label: 'Marcar como fallecida',
      icon: 'i-lucide-heart-crack',
      color: 'error',
      onSelect: () => emit('deceased', pet)
    })
  }

  return [items]
}
</script>

<template>
  <UTable
    :data="pets"
    :columns="columns"
    :loading="loading"
  >
    <template #name-cell="{ row }">
      <div class="flex items-center gap-3">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-full"
          :class="petSexIconClass[row.original.sex]"
        >
          <UIcon
            :name="speciesIcon[row.original.species] ?? 'i-lucide-paw-print'"
            class="size-4.5"
          />
        </span>
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-highlighted">
            {{ row.original.name }}
          </p>
          <p class="truncate text-xs text-toned">
            {{ speciesLabel(row.original.species) }}<span
              v-if="row.original.breed"
            > · {{ row.original.breed }}</span>
          </p>
        </div>
      </div>
    </template>

    <template #owner_name-cell="{ row }">
      <div class="min-w-0">
        <p class="truncate text-sm text-highlighted">
          {{ row.original.owner_name }}
        </p>
        <p class="truncate text-xs text-toned">
          {{ row.original.owner_document_number }}
        </p>
      </div>
    </template>

    <template #age-cell="{ row }">
      <span class="text-sm text-toned">{{ ageLabel(row.original.birth_date_approx) }}</span>
    </template>

    <template #current_weight_kg-cell="{ row }">
      <span class="text-sm text-toned">
        {{ row.original.current_weight_kg ? `${formatQuantity(row.original.current_weight_kg)} kg` : '—' }}
      </span>
    </template>

    <template #status-cell="{ row }">
      <UBadge
        :label="petStatusLabel(row.original.status)"
        :color="petStatusColor(row.original.status)"
        variant="subtle"
      />
    </template>

    <template #actions-cell="{ row }">
      <div class="flex justify-end">
        <UDropdownMenu
          :items="rowActions(row.original)"
          :content="{ align: 'end' }"
        >
          <UButton
            icon="i-lucide-ellipsis-vertical"
            color="neutral"
            variant="ghost"
            size="xs"
            :aria-label="`Acciones para ${row.original.name}`"
          />
        </UDropdownMenu>
      </div>
    </template>

    <template #empty>
      <EmptyState
        icon="i-lucide-paw-print"
        title="No hay mascotas"
        :description="hasFilters
          ? 'No encontramos mascotas con esos filtros.'
          : 'Registra la primera mascota para empezar a llevar su historia clínica.'"
      >
        <UButton
          v-if="canCreate && !hasFilters"
          label="Nueva mascota"
          icon="i-lucide-plus"
          color="primary"
          size="sm"
          @click="emit('create')"
        />
      </EmptyState>
    </template>
  </UTable>
</template>
