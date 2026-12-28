export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()

  if (to.path === '/login') {
    if (!auth.isAuthenticated) return
    if (!auth.user) {
      try {
        await auth.fetchMe()
      } catch {
        auth.reset()
        return
      }
    }
    return navigateTo('/')
  }

  if (!auth.isAuthenticated) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }

  const clinic = useClinicSettings()
  if (!auth.user) {
    if (import.meta.server) {
      try {
        await Promise.all([auth.fetchMe(), clinic.load()])
      } catch {
        auth.reset()
        return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
      }
    } else {
      const clinicRequest = clinic.load()
      try {
        await auth.fetchMe()
      } catch {
        auth.reset()
        return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
      }
      void clinicRequest
    }
    return
  }

  if (import.meta.server) {
    await clinic.load()
  } else {
    void clinic.load()
  }
})
