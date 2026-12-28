<script setup lang="ts">
import type { DropdownMenuItem, NavigationMenuItem } from '@nuxt/ui'
import type { Role } from '~/types/api'

const auth = useAuthStore()
const route = useRoute()
const { displayName: clinicSubtitle } = useClinicSettings()

const isActive = (path: string) => path === '/' ? route.path === '/' : route.path.startsWith(path)

function buildItems(items: { label: string, icon: string, to: string, roles?: Role[] }[]): NavigationMenuItem[] {
  return items
    .filter(item => !item.roles || (auth.user && item.roles.includes(auth.user.role)))
    .map((item) => {
      const active = isActive(item.to)
      return {
        label: item.label,
        icon: item.icon,
        to: item.to,
        active,
        ui: active
          ? undefined
          : {
              link: 'text-toned',
              linkLeadingIcon: 'text-muted'
            }
      }
    })
}

const menuItems = computed<NavigationMenuItem[][]>(() => {
  const clinical = buildItems([
    { label: 'Inicio', icon: 'i-lucide-layout-dashboard', to: '/' },
    { label: 'Agenda', icon: 'i-lucide-calendar-days', to: '/citas' },
    { label: 'Mascotas', icon: 'i-lucide-paw-print', to: '/mascotas' },
    { label: 'Consultas', icon: 'i-lucide-stethoscope', to: '/consultas', roles: ['admin', 'veterinario'] },
    { label: 'Tratamientos', icon: 'i-lucide-syringe', to: '/tratamientos', roles: ['admin', 'veterinario'] }
  ])

  const commercial = buildItems([
    { label: 'Ventas', icon: 'i-lucide-receipt', to: '/ventas' },
    { label: 'Productos', icon: 'i-lucide-package', to: '/productos', roles: ['admin', 'veterinario'] }
  ])

  const admin = buildItems([
    { label: 'Terceros', icon: 'i-lucide-contact', to: '/terceros', roles: ['admin'] },
    { label: 'Veterinarios', icon: 'i-lucide-briefcase-medical', to: '/veterinarios', roles: ['admin', 'veterinario'] },
    { label: 'Usuarios', icon: 'i-lucide-user-cog', to: '/usuarios', roles: ['admin'] },
    { label: 'Configuración', icon: 'i-lucide-settings', to: '/configuracion', roles: ['admin'] }
  ])

  return [clinical, commercial, admin].filter(group => group.length)
})

const userMenu = computed<DropdownMenuItem[][]>(() => [
  [{
    label: auth.user?.name ?? 'Mi cuenta',
    type: 'label'
  }, {
    label: auth.user?.email ?? '',
    type: 'label',
    class: 'text-xs -mt-2'
  }],
  [{
    label: 'Mi perfil',
    icon: 'i-lucide-user-round',
    to: '/perfil'
  }, {
    label: 'Cerrar sesión',
    icon: 'i-lucide-log-out',
    color: 'error',
    onSelect: () => auth.logout()
  }]
])

const pageTitle = computed(() => {
  const flat = menuItems.value.flat()
  const match = flat.find(item => item.to && isActive(String(item.to)))
  return match?.label ?? (route.meta.title as string | undefined) ?? 'Greta'
})
</script>

<template>
  <UDashboardGroup>
    <UDashboardSidebar
      collapsible
      resizable
      :min-size="14"
      :default-size="18"
      :max-size="24"
      :ui="{ footer: 'border-t border-default py-3' }"
    >
      <template #header="{ collapsed }">
        <AppLogo
          :collapsed="collapsed"
          :subtitle="clinicSubtitle"
        />
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="menuItems"
          orientation="vertical"
          :tooltip="collapsed"
          :popover="collapsed"
        />
      </template>

      <template #footer="{ collapsed }">
        <UDropdownMenu
          :items="userMenu"
          :content="{ align: 'start' }"
          :ui="{ content: 'w-56' }"
        >
          <UButton
            color="neutral"
            variant="ghost"
            class="w-full"
            :block="collapsed"
            :square="collapsed"
          >
            <UAvatar
              :alt="auth.user?.name"
              :text="initials(auth.user?.name)"
              size="sm"
              color="primary"
            />
            <span
              v-if="!collapsed"
              class="flex min-w-0 flex-col items-start text-left"
            >
              <span class="truncate text-sm font-semibold text-highlighted">{{ auth.user?.name }}</span>
              <span class="truncate text-xs text-muted">{{ roleLabel(auth.user?.role) }}</span>
            </span>
            <UIcon
              v-if="!collapsed"
              name="i-lucide-chevrons-up-down"
              class="ms-auto size-4 text-dimmed"
            />
          </UButton>
        </UDropdownMenu>
      </template>
    </UDashboardSidebar>

    <UDashboardPanel id="main-panel">
      <template #header>
        <UDashboardNavbar :title="pageTitle">
          <template #leading>
            <UDashboardSidebarCollapse />
          </template>

          <template #right>
            <UColorModeButton />
            <UDropdownMenu :items="userMenu">
              <UButton
                color="neutral"
                variant="ghost"
                class="rounded-full"
                :square="true"
              >
                <UAvatar
                  :alt="auth.user?.name"
                  :text="initials(auth.user?.name)"
                  size="xs"
                  color="primary"
                />
              </UButton>
            </UDropdownMenu>
          </template>
        </UDashboardNavbar>
      </template>

      <template #body>
        <slot />
      </template>
    </UDashboardPanel>
  </UDashboardGroup>
</template>
