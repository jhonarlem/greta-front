<script setup lang="ts">
import { es } from '@nuxt/ui/locale'

const route = useRoute()

useSeoMeta({
  title: () => (route.meta.title as string | undefined) ?? '',
  titleTemplate: title => title ? `${title} · Greta` : 'Greta · Gestión veterinaria',
  description: 'Greta es el sistema de gestión clínica y comercial para tu veterinaria: agenda, mascotas, historia clínica, inventario y ventas en un solo lugar.'
})
</script>

<template>
  <UApp :locale="es">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
