import type { Consultation, Paginated } from '~/types/api'

export async function useConsultationsList() {
  const api = useApi()
  const page = ref(1)
  const petFilter = ref<string | undefined>()
  const veterinarianFilter = ref<string | undefined>()
  const from = ref('')
  const to = ref('')

  watch([petFilter, veterinarianFilter, from, to], () => {
    page.value = 1
  })

  const hasFilters = computed(() => Boolean(
    petFilter.value
    || veterinarianFilter.value
    || from.value
    || to.value
  ))

  const { data, pending, error, refresh } = await useAsyncData(
    'consultations-list',
    () => {
      const query: Record<string, unknown> = { page: page.value }
      if (petFilter.value) query.pet_id = petFilter.value
      if (veterinarianFilter.value) query.veterinarian_id = veterinarianFilter.value
      if (from.value) query.from = from.value
      if (to.value) query.to = to.value
      return api.get<Paginated<Consultation>>('/consultations', query)
    },
    { watch: [page, petFilter, veterinarianFilter, from, to] }
  )

  return {
    page,
    petFilter,
    veterinarianFilter,
    from,
    to,
    hasFilters,
    data,
    pending,
    error,
    refresh
  }
}
