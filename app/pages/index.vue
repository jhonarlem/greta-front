<script setup lang="ts">
import type { Appointment, Paginated, Pet, PreventiveAlert, Product, Sale } from '~/types/api'

definePageMeta({
  title: 'Inicio'
})

const auth = useAuthStore()
const api = useApi()
const { businessName } = useClinicSettings()

const clinicName = computed(() => businessName.value.toUpperCase())

async function safe<T>(promise: Promise<T>): Promise<T | null> {
  try {
    return await promise
  } catch {
    return null
  }
}

const today = todayInput()
const monthStart = `${today.slice(0, 8)}01`

const greeting = computed(() => {
  const hour = Number(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    hour: '2-digit',
    hour12: false
  }).format(new Date()))

  if (hour < 12) return 'Buenos días'
  if (hour < 18) return 'Buenas tardes'
  return 'Buenas noches'
})

const firstName = computed(() => {
  const name = auth.user?.name?.trim().split(/\s+/)[0] ?? ''
  return titleCase(name) || 'de nuevo'
})

const { data, pending, refresh } = await useAsyncData('dashboard-home', async () => {
  const [pets, appointments, alerts, lowStock, sales] = await Promise.all([
    safe(api.get<Paginated<Pet>>('/pets', { page: 1 })),
    safe(api.get<Paginated<Appointment>>('/appointments', { from: today, to: today, page: 1 })),
    safe(api.get<Paginated<PreventiveAlert>>('/preventive-treatments/alerts', { days: 15, page: 1 })),
    auth.canManage ? safe(api.get<Paginated<Product>>('/products', { low_stock: true, page: 1 })) : Promise.resolve(null),
    safe(api.get<Paginated<Sale>>('/sales', { from: monthStart, to: today, page: 1 }))
  ])

  return {
    petsTotal: pets?.total ?? 0,
    pets: pets?.data ?? [],
    appointmentsTotal: appointments?.total ?? 0,
    appointments: appointments?.data ?? [],
    alertsTotal: alerts?.total ?? 0,
    alerts: alerts?.data ?? [],
    lowStockTotal: lowStock?.total ?? 0,
    lowStock: lowStock?.data ?? [],
    salesTotal: sales?.total ?? 0,
    recentSales: sales?.data?.slice(0, 5) ?? []
  }
})

const todayLabel = formatDateLong(new Date().toISOString())
</script>

<template>
  <div class="space-y-6">
    <UCard
      :ui="{ body: 'p-0 sm:p-0' }"
      class="overflow-hidden"
    >
      <div class="relative isolate bg-linear-to-br from-primary/12 via-elevated to-elevated px-5 py-6 sm:px-7 sm:py-7">
        <div class="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-primary/10 blur-3xl" />
        <div class="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p class="text-sm font-medium text-primary">
              {{ todayLabel }}<span v-if="clinicName"> · {{ clinicName }}</span>
            </p>
            <h1 class="mt-1 text-2xl font-bold tracking-tight text-highlighted sm:text-3xl">
              {{ greeting }}, {{ firstName }}
            </h1>
            <p class="mt-2 max-w-xl text-sm text-muted">
              Este es el resumen de tu veterinaria. Revisa la agenda del día, las próximas dosis y el estado del inventario.
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <UButton
              to="/citas?nueva=1"
              icon="i-lucide-calendar-plus"
              label="Nueva cita"
              color="primary"
            />
            <UButton
              to="/mascotas?nueva=1"
              icon="i-lucide-plus"
              label="Nueva mascota"
              color="primary"
            />
            <UButton
              v-if="auth.canManage"
              to="/ventas?nueva=1"
              icon="i-lucide-receipt-text"
              label="Registrar venta"
              color="primary"
            />
            <UButton
              icon="i-lucide-refresh-cw"
              color="primary"
              variant="ghost"
              :loading="pending"
              aria-label="Actualizar inicio"
              @click="refresh()"
            />
          </div>
        </div>
      </div>
    </UCard>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Citas de hoy"
        :value="data?.appointmentsTotal ?? 0"
        icon="i-lucide-calendar-days"
        color="info"
        hint="Agenda programada para el día"
        to="/citas"
        :loading="pending"
      />
      <StatCard
        label="Mascotas"
        :value="data?.petsTotal ?? 0"
        icon="i-lucide-paw-print"
        color="primary"
        hint="Pacientes registrados"
        to="/mascotas"
        :loading="pending"
      />
      <StatCard
        label="Próximas dosis"
        :value="data?.alertsTotal ?? 0"
        icon="i-lucide-bell-ring"
        color="warning"
        hint="Vencen en los próximos 15 días"
        to="/tratamientos"
        :loading="pending"
      />
      <StatCard
        v-if="auth.canManage"
        label="Inventario bajo"
        :value="data?.lowStockTotal ?? 0"
        icon="i-lucide-package-minus"
        color="error"
        hint="Productos por debajo del mínimo"
        to="/productos?stock=bajo"
        :loading="pending"
      />
      <StatCard
        v-else
        label="Ventas del mes"
        :value="data?.salesTotal ?? 0"
        icon="i-lucide-receipt"
        color="success"
        hint="Ventas registradas este mes"
        to="/ventas"
        :loading="pending"
      />
    </div>

    <div class="grid gap-6 xl:grid-cols-3">
      <UCard class="xl:col-span-2">
        <template #header>
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="text-base font-semibold text-highlighted">
                Agenda de hoy
              </h2>
              <p class="text-sm text-muted">
                {{ data?.appointmentsTotal ?? 0 }} citas programadas
              </p>
            </div>
            <UButton
              to="/citas"
              label="Ver agenda"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-arrow-right"
              size="sm"
            />
          </div>
        </template>

        <div
          v-if="pending"
          class="space-y-3"
        >
          <USkeleton
            v-for="i in 3"
            :key="i"
            class="h-16 w-full"
          />
        </div>

        <EmptyState
          v-else-if="!data?.appointments?.length"
          icon="i-lucide-calendar-check"
          title="Sin citas para hoy"
          description="Cuando agenden una cita aparecerá aquí con su horario y estado."
        >
          <UButton
            to="/citas?nueva=1"
            label="Agendar cita"
            icon="i-lucide-plus"
            size="md"
          />
        </EmptyState>

        <div
          v-else
          class="divide-y divide-default"
        >
          <div
            v-for="appointment in data.appointments"
            :key="appointment.id"
            class="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="flex min-w-0 items-start gap-3">
              <div class="flex w-16 shrink-0 flex-col items-center rounded-lg bg-elevated px-2 py-1.5">
                <span class="text-sm font-bold text-highlighted">{{ formatTime(appointment.start_at) }}</span>
                <span class="text-[11px] text-dimmed">{{ formatTime(appointment.end_at) }}</span>
              </div>
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-highlighted">
                  {{ appointment.pet_name }}
                  <span class="font-normal text-muted">· {{ appointment.reason }}</span>
                </p>
                <p class="mt-0.5 truncate text-xs text-muted">
                  {{ appointment.owner_name }} · {{ appointment.veterinarian_name }}
                </p>
              </div>
            </div>
            <UBadge
              :label="appointmentStatusLabel(appointment.status)"
              :color="appointmentStatusColor(appointment.status)"
              variant="subtle"
              class="self-start sm:self-center"
            />
          </div>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-highlighted">
                Próximas dosis
              </h2>
              <p class="text-sm text-muted">
                Vacunas y desparasitaciones
              </p>
            </div>
            <UIcon
              name="i-lucide-bell-ring"
              class="size-5 text-warning"
            />
          </div>
        </template>

        <div
          v-if="pending"
          class="space-y-3"
        >
          <USkeleton
            v-for="i in 3"
            :key="i"
            class="h-14 w-full"
          />
        </div>

        <EmptyState
          v-else-if="!data?.alerts?.length"
          icon="i-lucide-bell-off"
          title="Todo al día"
          description="No hay dosis por vencer en los próximos 15 días."
        />

        <div
          v-else
          class="divide-y divide-default"
        >
          <div
            v-for="alert in data.alerts.slice(0, 5)"
            :key="alert.id"
            class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-highlighted">
                {{ alert.pet_name }}
              </p>
              <p class="truncate text-xs text-muted">
                {{ alert.owner_name }}
              </p>
              <p class="truncate text-xs text-muted">
                {{ alert.biological_name }}
              </p>
              <p class="mt-0.5 text-xs text-dimmed">
                Próxima dosis: {{ formatDate(alert.next_dose_date) }}
              </p>
            </div>
            <UBadge
              v-if="alert.days_until_next_dose !== null"
              :label="alert.days_until_next_dose <= 0 ? 'Vencida' : `${alert.days_until_next_dose} días`"
              :color="alert.days_until_next_dose <= 0 ? 'error' : alert.days_until_next_dose <= 7 ? 'warning' : 'neutral'"
              variant="subtle"
            />
          </div>
        </div>

        <template
          v-if="data?.alerts?.length"
          #footer
        >
          <UButton
            to="/tratamientos"
            label="Ver todas las alertas"
            color="neutral"
            variant="link"
            size="sm"
            trailing-icon="i-lucide-arrow-right"
            class="px-0"
          />
        </template>
      </UCard>
    </div>

    <div class="grid gap-6 xl:grid-cols-3">
      <UCard
        v-if="auth.canManage"
        class="xl:col-span-2"
      >
        <template #header>
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-highlighted">
                Inventario bajo
              </h2>
              <p class="text-sm text-muted">
                Productos que necesitan reposición
              </p>
            </div>
            <UButton
              to="/productos"
              label="Ver inventario"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-arrow-right"
              size="sm"
            />
          </div>
        </template>

        <EmptyState
          v-if="!pending && !data?.lowStock?.length"
          icon="i-lucide-package-check"
          title="Inventario saludable"
          description="Todos los productos están por encima del stock mínimo."
        />

        <div
          v-else
          class="divide-y divide-default"
        >
          <div
            v-for="product in data?.lowStock?.slice(0, 6) ?? []"
            :key="product.id"
            class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-highlighted">
                {{ product.name }}
              </p>
              <p class="text-xs text-muted">
                {{ product.sku }} · mínimo {{ formatQuantity(product.minimum_stock) }} {{ productUnitLabel(product.unit) }}
              </p>
            </div>
            <UBadge
              :label="`${formatQuantity(product.current_stock)} disponibles`"
              color="error"
              variant="subtle"
            />
          </div>
        </div>
      </UCard>

      <UCard :class="auth.canManage ? '' : 'xl:col-span-3'">
        <template #header>
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-highlighted">
                Ventas recientes
              </h2>
              <p class="text-sm text-muted">
                Últimos movimientos del mes
              </p>
            </div>
            <UButton
              to="/ventas"
              label="Ver ventas"
              color="neutral"
              variant="ghost"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
            />
          </div>
        </template>

        <EmptyState
          v-if="!pending && !data?.recentSales?.length"
          icon="i-lucide-receipt-text"
          title="Sin ventas todavía"
          description="Las ventas emitidas aparecerán en este resumen."
        />

        <div
          v-else
          class="divide-y divide-default"
        >
          <div
            v-for="sale in data?.recentSales ?? []"
            :key="sale.id"
            class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-highlighted">
                {{ sale.consecutive_number }}
              </p>
              <p class="truncate text-xs text-muted">
                {{ sale.owner?.name || sale.pet_name || 'Consumidor final' }}
              </p>
            </div>
            <div class="text-right">
              <p class="text-sm font-semibold text-highlighted">
                {{ formatCurrency(sale.total) }}
              </p>
              <UBadge
                :label="saleStatusLabel(sale.status)"
                :color="saleStatusColor(sale.status)"
                variant="subtle"
                size="sm"
              />
            </div>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>
