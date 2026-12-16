<template>
  <div class="relative flex min-h-screen flex-col overflow-hidden bg-elevated/60">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,var(--ui-primary)_0,transparent_35%),radial-gradient(circle_at_bottom_right,var(--ui-primary)_0,transparent_30%)] opacity-[0.08]" />

    <main class="relative flex flex-1 items-center justify-center px-4 py-10">
      <div class="w-full max-w-md">
        <slot />
      </div>
    </main>

    <footer class="relative px-4 pb-6">
      <p class="text-center text-xs text-dimmed">
        Hecho con 💙 para la materia Ingeniería Web · CUN
      </p>
    </footer>
  </div>
</template>
