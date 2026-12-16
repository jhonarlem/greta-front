<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  title: 'Iniciar sesión'
})

useHead({
  title: 'Iniciar sesión'
})

const auth = useAuthStore()
const route = useRoute()
const toast = useToast()
const apiError = useApiError()

const email = ref('')
const password = ref('')
const error = ref('')
const showPassword = ref(false)

async function submit() {
  error.value = ''
  try {
    await auth.login(email.value.trim(), password.value)
    toast.add({
      title: 'Bienvenido a Greta',
      description: `Hola, ${titleCase(auth.user?.name) || 'de nuevo'}.`,
      color: 'success',
      icon: 'i-lucide-circle-check'
    })
    const rawRedirect
      = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    const redirect
      = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
        ? rawRedirect
        : '/'
    await navigateTo(redirect)
  } catch (err) {
    error.value = apiError.message(
      err,
      'No pudimos iniciar sesión. Revisa tus credenciales.'
    )
  }
}
</script>

<template>
  <UCard :ui="{ body: 'p-6 sm:p-8' }">
    <div class="mb-7">
      <div class="flex justify-center">
        <AppLogo />
      </div>
      <h1
        class="mt-6 text-center text-xl font-bold tracking-tight text-highlighted"
      >
        Inicia sesión
      </h1>
    </div>

    <form
      class="space-y-4"
      autocomplete="off"
      @submit.prevent="submit"
    >
      <UFormField
        label="Correo electrónico"
        name="email"
      >
        <UInput
          v-model="email"
          type="email"
          icon="i-lucide-mail"
          autocomplete="off"
          size="lg"
          class="w-full"
          required
        />
      </UFormField>

      <UFormField
        label="Contraseña"
        name="password"
      >
        <UInput
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          icon="i-lucide-lock"
          autocomplete="off"
          size="lg"
          class="w-full"
          required
        >
          <template #trailing>
            <UButton
              type="button"
              color="neutral"
              variant="link"
              size="xs"
              :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :aria-label="
                showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
              "
              @click="showPassword = !showPassword"
            />
          </template>
        </UInput>
      </UFormField>

      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="error"
      />

      <div class="flex justify-center">
        <UButton
          type="submit"
          icon="i-lucide-arrow-right"
          size="lg"
          :loading="auth.loading"
        >
          <span class="font-semibold">Entrar</span>
        </UButton>
      </div>
    </form>
  </UCard>
</template>
