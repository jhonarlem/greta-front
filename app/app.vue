<script setup lang="ts">
useSeoMeta({
  titleTemplate: title => title ? `${title} · Greta` : 'Greta · Gestión veterinaria',
  description: 'Greta es el sistema de gestión clínica y comercial para tu veterinaria: agenda, mascotas, historia clínica, inventario y ventas en un solo lugar.'
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
