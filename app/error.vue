<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <UApp>
    <div class="flex min-h-screen flex-col items-center justify-center gap-6 bg-elevated/40 px-6 text-center">
      <AppIcon class="size-16" />
      <div>
        <p class="text-sm font-semibold uppercase tracking-wide text-primary">
          Error {{ error.statusCode }}
        </p>
        <h1 class="mt-2 text-2xl font-bold text-highlighted">
          {{ error.statusCode === 404 ? 'No encontramos esta página' : 'Algo salió mal' }}
        </h1>
        <p class="mt-2 max-w-md text-sm text-muted">
          {{ error.statusCode === 404 ? 'La página que buscas no existe o fue movida.' : 'Intenta de nuevo. Si el problema continúa, contacta al administrador.' }}
        </p>
      </div>
      <div class="flex gap-2">
        <UButton
          label="Volver al inicio"
          icon="i-lucide-house"
          @click="goHome"
        />
        <UButton
          label="Iniciar sesión"
          color="neutral"
          variant="soft"
          to="/login"
        />
      </div>
    </div>
  </UApp>
</template>
