import type { Paginated, Pet, PetStatus, Species } from '~/types/api'

export async function usePetsList() {
  const api = useApi()
  const page = ref(1)
  const searchInput = ref('')
  const search = useDebouncedRef(searchInput)
  const speciesFilter = ref<Species | undefined>()
  const statusFilter = ref<PetStatus | undefined>()

  watch([search, speciesFilter, statusFilter], () => {
    page.value = 1
  })

  const hasFilters = computed(() => Boolean(search.value || speciesFilter.value || statusFilter.value))

  const { data, pending, error, refresh } = await useAsyncData(
    'pets-list',
    () => {
      const query: Record<string, unknown> = { page: page.value }
      if (search.value) query.search = search.value
      if (speciesFilter.value) query.species = speciesFilter.value
      if (statusFilter.value) query.status = statusFilter.value
      return api.get<Paginated<Pet>>('/pets', query)
    },
    { watch: [page, search, speciesFilter, statusFilter] }
  )

  return {
    page,
    searchInput,
    speciesFilter,
    statusFilter,
    hasFilters,
    data,
    pending,
    error,
    refresh
  }
}
