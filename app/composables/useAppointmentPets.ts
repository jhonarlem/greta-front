import type { Ref } from 'vue'
import type { Appointment, Paginated, Pet, SelectOption } from '~/types/api'

interface UseAppointmentPetsOptions {
  open: Ref<boolean>
  selectedPetId: () => string
  currentAppointment: () => Appointment | null
}

export function useAppointmentPets(options: UseAppointmentPetsOptions) {
  const { open, selectedPetId, currentAppointment } = options
  const api = useApi()

  const petOptions = ref<SelectOption<string>[]>([])
  const petSearch = ref('')
  const petSearchDebounced = useDebouncedRef(petSearch, 300)
  const petsLoading = ref(false)
  let petRequestId = 0
  let skipNextPetLoad = false

  function prependOption(option?: SelectOption<string>) {
    if (option && !petOptions.value.some(existing => existing.value === option.value)) {
      petOptions.value.unshift(option)
    }
  }

  function currentPetOption(): SelectOption<string> | undefined {
    const current = currentAppointment()
    if (!current) return undefined
    return {
      label: `${current.pet_name} · ${current.owner_name}`,
      value: current.pet_id
    }
  }

  function selectedPetOption(): SelectOption<string> | undefined {
    const petId = selectedPetId()
    if (!petId) return undefined
    return petOptions.value.find(option => option.value === petId)
  }

  // Solo se ofrecen mascotas activas; al editar se conserva la mascota actual.
  async function loadPets(searchTerm = '') {
    const requestId = ++petRequestId
    const selected = selectedPetOption()
    petsLoading.value = true
    try {
      const query: Record<string, unknown> = { status: 'activa', page: 1 }
      if (searchTerm) query.search = searchTerm
      const response = await api.get<Paginated<Pet>>('/pets', query)
      if (requestId !== petRequestId) return
      const options: SelectOption<string>[] = response.data.map(pet => ({
        label: `${pet.name} · ${pet.owner_name}`,
        value: pet.id
      }))
      petOptions.value = options
      prependOption(selected)
      prependOption(currentPetOption())
    } catch {
      if (requestId !== petRequestId) return
      petOptions.value = []
      prependOption(selected)
      prependOption(currentPetOption())
    } finally {
      if (requestId === petRequestId) petsLoading.value = false
    }
  }

  async function ensurePetOption(petId: string) {
    if (!petId || petOptions.value.some(option => option.value === petId)) return
    try {
      const response = await api.get<{ data: Pet }>(`/pets/${petId}`)
      const pet = response.data
      prependOption({
        label: `${pet.name} · ${pet.owner_name}`,
        value: pet.id
      })
    } catch {
      // Si la mascota no existe, el guardado mostrara el error del backend.
    }
  }

  function resetSearch() {
    if (!petSearch.value) return
    skipNextPetLoad = true
    petSearch.value = ''
  }

  watch(petSearchDebounced, (value) => {
    if (!open.value) return
    if (skipNextPetLoad) {
      skipNextPetLoad = false
      return
    }
    loadPets(value)
  })

  return {
    petOptions,
    petSearch,
    petsLoading,
    loadPets,
    ensurePetOption,
    resetSearch
  }
}
