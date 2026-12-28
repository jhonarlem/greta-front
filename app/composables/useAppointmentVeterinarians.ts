import type { Appointment, SelectOption, Veterinarian } from '~/types/api'

interface UseAppointmentVeterinariansOptions {
  currentAppointment: () => Appointment | null
}

export function useAppointmentVeterinarians(options: UseAppointmentVeterinariansOptions) {
  const { currentAppointment } = options
  const auth = useAuthStore()
  const api = useApi()

  const vetOptions = ref<SelectOption<string>[]>([])
  const vetsLoading = ref(false)

  function fetchAll<T>(path: string, query: Record<string, unknown> = {}): Promise<T[]> {
    return fetchAllPages<T>(api, path, query)
  }

  function vetLabel(veterinarian: Veterinarian): string {
    return veterinarian.specialty
      ? `${veterinarian.user_name} · ${veterinarian.specialty}`
      : veterinarian.user_name
  }

  // Devuelve el id del veterinario autenticado para preseleccionarlo al crear.
  async function loadVets(): Promise<string | undefined> {
    vetsLoading.value = true
    try {
      if (auth.isVeterinario) {
        const response = await api.get<{ data: Veterinarian }>('/veterinarians/me')
        const veterinarian = response.data
        vetOptions.value = [{ label: vetLabel(veterinarian), value: veterinarian.id }]
        return veterinarian.id
      }

      const veterinarians = await fetchAll<Veterinarian>('/veterinarians', { active: true })
      const options: SelectOption<string>[] = veterinarians.map(veterinarian => ({
        label: vetLabel(veterinarian),
        value: veterinarian.id
      }))
      const current = currentAppointment()
      if (current && !options.some(option => option.value === current.veterinarian_id)) {
        options.unshift({
          label: current.veterinarian_name,
          value: current.veterinarian_id
        })
      }
      vetOptions.value = options
      return undefined
    } catch {
      vetOptions.value = []
      return undefined
    } finally {
      vetsLoading.value = false
    }
  }

  return { vetOptions, vetsLoading, loadVets }
}
