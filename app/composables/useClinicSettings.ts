import type { ClinicSettings } from '~/types/api'
import { titleCase } from '~/utils/format'

export function useClinicSettings() {
  const api = useApi()
  const settings = useState<ClinicSettings | null>('clinic-settings', () => null)
  const pending = useState<boolean>('clinic-settings-pending', () => false)
  const loaded = useState<boolean>('clinic-settings-loaded', () => false)

  const businessName = computed(() => settings.value?.business_name || settings.value?.trade_name || '')

  const displayName = computed(() => businessName.value ? titleCase(businessName.value) : 'Clínica veterinaria')

  async function load(force = false) {
    if (!force && (loaded.value || pending.value)) return settings.value

    pending.value = true
    try {
      const response = await api.get<{ data: ClinicSettings }>('/settings')
      settings.value = response.data
      loaded.value = true
      return settings.value
    } catch {
      return settings.value
    } finally {
      pending.value = false
    }
  }

  function set(value: ClinicSettings) {
    settings.value = value
    loaded.value = true
  }

  return { settings, pending, loaded, load, set, businessName, displayName }
}
