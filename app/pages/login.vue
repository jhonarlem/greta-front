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
const apiError = useApiError()

const email = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)

async function submit() {
  if (submitting.value) return
  error.value = ''
  submitting.value = true
  try {
    await auth.login(email.value.trim(), password.value)
    const rawRedirect
      = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    const redirect
      = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
        ? rawRedirect
        : '/'
    await navigateTo(redirect, { replace: true })
  } catch (err) {
    error.value = apiError.message(
      err,
      'No pudimos iniciar sesión. Revisa tus credenciales.'
    )
  } finally {
    submitting.value = false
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
        Iniciar sesión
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
        <PasswordInput
          v-model="password"
          autocomplete="off"
          size="lg"
          required
        />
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
          :loading="submitting"
        >
          <span class="font-semibold">Entrar</span>
        </UButton>
      </div>
    </form>
  </UCard>
</template>
