<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

useHead({
  title: computed(() =>
    props.error.statusCode === 404
      ? 'Página no encontrada · Greta'
      : `Error ${props.error.statusCode || 500} · Greta`
  )
})

function goHome() {
  clearError({ redirect: '/' })
}

function goBack() {
  if (window.history.length > 1) {
    clearError()
    window.history.back()
  } else {
    goHome()
  }
}
</script>

<template>
  <UApp>
    <div class="flex min-h-screen flex-col items-center justify-center gap-6 bg-elevated/40 px-6 text-center">
      <AppIcon class="size-16" />
      <div>
        <p class="text-4xl font-black uppercase tracking-wide text-primary sm:text-5xl">
          Error {{ error.statusCode }}
        </p>
        <h1 class="mt-3 text-2xl font-bold text-highlighted">
          {{ error.statusCode === 404 ? 'No encontramos esta página' : 'Algo salió mal' }}
        </h1>
        <p class="mt-2 max-w-md text-base text-toned">
          {{ error.statusCode === 404 ? 'La página que buscas no existe o fue movida.' : 'Intenta de nuevo. Si el problema continúa, contacta al administrador.' }}
        </p>
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        <UButton
          label="Regresar"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="subtle"
          @click="goBack"
        />
        <UButton
          label="Ir al inicio"
          icon="i-lucide-house"
          @click="goHome"
        />
      </div>
    </div>
  </UApp>
</template>
