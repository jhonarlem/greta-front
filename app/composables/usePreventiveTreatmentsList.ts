import type { Paginated, PreventiveTreatment, PreventiveTreatmentType } from '~/types/api'

export async function usePreventiveTreatmentsList() {
  const api = useApi()
  const apiError = useApiError()
  const page = ref(1)
  const petFilter = ref<string | undefined>()
  const veterinarianFilter = ref<string | undefined>()
  const typeFilter = ref<PreventiveTreatmentType | undefined>()
  const from = ref('')
  const to = ref('')

  watch([petFilter, veterinarianFilter, typeFilter, from, to], () => {
    page.value = 1
  }, { flush: 'sync' })

  const hasFilters = computed(() => Boolean(
    petFilter.value
    || veterinarianFilter.value
    || typeFilter.value
    || from.value
    || to.value
  ))

  const { data, pending, error, refresh } = await useAsyncData(
    'preventive-treatments',
    () => {
      const query: Record<string, unknown> = { page: page.value }
      if (petFilter.value) query.pet_id = petFilter.value
      if (veterinarianFilter.value) query.veterinarian_id = veterinarianFilter.value
      if (typeFilter.value) query.type = typeFilter.value
      if (from.value) query.from = from.value
      if (to.value) query.to = to.value
      return api.get<Paginated<PreventiveTreatment>>('/preventive-treatments', query)
    },
    { watch: [page, petFilter, veterinarianFilter, typeFilter, from, to] }
  )

  const errorMessage = computed(() => error.value
    ? apiError.message(error.value, 'No pudimos cargar los tratamientos.')
    : '')

  return {
    page,
    petFilter,
    veterinarianFilter,
    typeFilter,
    from,
    to,
    hasFilters,
    data,
    pending,
    errorMessage,
    refresh
  }
}
