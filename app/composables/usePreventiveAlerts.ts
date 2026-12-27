import type { Paginated, PreventiveAlert } from '~/types/api'

export async function usePreventiveAlerts() {
  const api = useApi()
  const apiError = useApiError()
  const days = ref(15)
  const page = ref(1)

  watch(days, () => {
    page.value = 1
  }, { flush: 'sync' })

  const { data, pending, error, refresh } = await useAsyncData(
    'preventive-alerts',
    () => api.get<Paginated<PreventiveAlert>>('/preventive-treatments/alerts', {
      days: days.value,
      page: page.value
    }),
    { watch: [days, page] }
  )

  const errorMessage = computed(() => error.value
    ? apiError.message(error.value, 'No pudimos cargar las alertas.')
    : '')

  return {
    days,
    page,
    data,
    pending,
    errorMessage,
    refresh
  }
}
