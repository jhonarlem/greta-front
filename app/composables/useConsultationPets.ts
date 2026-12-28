import type { Paginated, Pet, SelectOption } from '~/types/api'

interface UseConsultationPetsOptions {
  selectedIds?: () => string[]
  activeOnly?: boolean
}

function petOption(pet: Pet): SelectOption<string> {
  return {
    label: `${pet.name} · ${pet.owner_name}`,
    value: pet.id
  }
}

export function useConsultationPets(options: UseConsultationPetsOptions = {}) {
  const api = useApi()
  const resultOptions = ref<SelectOption<string>[]>([])
  const knownOptions = ref<Record<string, SelectOption<string>>>({})
  const petSearch = ref('')
  const petSearchDebounced = useDebouncedRef(petSearch, 300)
  const petsLoading = ref(false)
  let requestId = 0

  const petOptions = computed(() => {
    const merged = [...resultOptions.value]
    for (const id of options.selectedIds?.() ?? []) {
      if (!id || merged.some(option => option.value === id)) continue
      const known = knownOptions.value[id]
      if (known) merged.unshift(known)
    }
    return merged
  })

  function remember(optionList: SelectOption<string>[]) {
    const next = { ...knownOptions.value }
    for (const option of optionList) next[option.value] = option
    knownOptions.value = next
  }

  async function loadPets(searchTerm = '') {
    const currentRequest = ++requestId
    petsLoading.value = true
    try {
      const query: Record<string, unknown> = { page: 1 }
      if (options.activeOnly) query.status = 'activa'
      if (searchTerm.trim()) query.search = searchTerm.trim()
      const response = await api.get<Paginated<Pet>>('/pets', query)
      if (currentRequest !== requestId) return
      const mapped = response.data.map(petOption)
      resultOptions.value = mapped
      remember(mapped)
    } catch {
      if (currentRequest !== requestId) return
      resultOptions.value = []
    } finally {
      if (currentRequest === requestId) petsLoading.value = false
    }
  }

  async function ensurePetOption(petId: string): Promise<boolean> {
    if (!petId) return false
    if (knownOptions.value[petId]) return true
    try {
      const response = await api.get<{ data: Pet }>(`/pets/${petId}`)
      if (options.activeOnly && response.data.status !== 'activa') return false
      remember([petOption(response.data)])
      return true
    } catch {
      // Si la mascota no existe, el guardado mostrara el error del backend.
      return false
    }
  }

  watch(petSearchDebounced, (value) => {
    void loadPets(value)
  })

  return {
    petOptions,
    petSearch,
    petsLoading,
    loadPets,
    ensurePetOption
  }
}
