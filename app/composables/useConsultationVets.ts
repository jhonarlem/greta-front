import type { SelectOption, Veterinarian } from '~/types/api'

interface UseConsultationVetsOptions {
  activeOnly?: boolean
}

function vetLabel(veterinarian: Veterinarian): string {
  const name = veterinarian.specialty
    ? `${veterinarian.user_name} · ${veterinarian.specialty}`
    : veterinarian.user_name
  return veterinarian.is_active ? name : `${name} (Inactivo)`
}

export function useConsultationVets(options: UseConsultationVetsOptions = {}) {
  const api = useApi()
  const vetOptions = ref<SelectOption<string>[]>([])
  const vetsLoading = ref(false)

  function fetchAll<T>(path: string, query: Record<string, unknown> = {}): Promise<T[]> {
    return fetchAllPages<T>(api, path, query)
  }

  async function loadVets() {
    vetsLoading.value = true
    try {
      const query = options.activeOnly ? { active: true } : {}
      const veterinarians = await fetchAll<Veterinarian>('/veterinarians', query)
      vetOptions.value = veterinarians.map(veterinarian => ({
        label: vetLabel(veterinarian),
        value: veterinarian.id
      }))
    } catch {
      vetOptions.value = []
    } finally {
      vetsLoading.value = false
    }
  }

  return { vetOptions, vetsLoading, loadVets }
}
