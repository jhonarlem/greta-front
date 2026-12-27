import type { Ref } from 'vue'
import type { ClinicSettings, Municipality, Paginated, SelectOption } from '~/types/api'

interface UseClinicMunicipalitiesOptions {
  enabled: Ref<boolean>
  currentSettings: () => ClinicSettings | null
  selectedId: () => string
}

export function useClinicMunicipalities(options: UseClinicMunicipalitiesOptions) {
  const { enabled, currentSettings, selectedId } = options
  const api = useApi()

  const municipalityOptions = ref<SelectOption<string>[]>([])
  const municipalitySearch = ref('')
  const searchDebounced = useDebouncedRef(municipalitySearch, 300)
  const municipalitiesLoading = ref(false)
  let requestId = 0

  function prependOption(options: SelectOption<string>[], option?: SelectOption<string>) {
    if (option && !options.some(existing => existing.value === option.value)) {
      options.unshift(option)
    }
  }

  function currentOption(): SelectOption<string> | undefined {
    const current = currentSettings()
    if (!current) return undefined
    return { label: current.municipality_label, value: current.municipality_id }
  }

  function selectedOption(): SelectOption<string> | undefined {
    const id = selectedId()
    if (!id) return undefined
    return municipalityOptions.value.find(option => option.value === id)
  }

  async function loadMunicipalities(searchTerm = '') {
    const currentRequest = ++requestId
    const selected = selectedOption()
    municipalitiesLoading.value = true
    try {
      const response = await api.get<Paginated<Municipality>>('/municipalities', {
        page: 1,
        ...(searchTerm ? { search: searchTerm } : {})
      })
      if (currentRequest !== requestId) return
      const options: SelectOption<string>[] = response.data.map(municipality => ({
        label: municipality.label,
        value: municipality.id
      }))
      prependOption(options, selected)
      prependOption(options, currentOption())
      municipalityOptions.value = options
    } catch {
      if (currentRequest !== requestId) return
      const options: SelectOption<string>[] = []
      prependOption(options, selected)
      prependOption(options, currentOption())
      municipalityOptions.value = options
    } finally {
      if (currentRequest === requestId) municipalitiesLoading.value = false
    }
  }

  // Conserva la opcion actual si la configuracion llega despues de la primera carga.
  watch(() => currentSettings()?.municipality_id, () => {
    const option = currentOption()
    if (!option) return
    if (!municipalityOptions.value.some(existing => existing.value === option.value)) {
      municipalityOptions.value = [option, ...municipalityOptions.value]
    }
  })

  watch(searchDebounced, (value) => {
    if (!enabled.value) return
    void loadMunicipalities(value)
  })

  onMounted(() => {
    if (enabled.value) void loadMunicipalities()
  })

  return {
    municipalityOptions,
    municipalitySearch,
    municipalitiesLoading
  }
}
