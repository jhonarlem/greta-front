import type { ElectronicStatus, Paginated, Sale, SaleStatus } from '~/types/api'

function monthStart(): string {
  return `${todayInput().slice(0, 8)}01`
}

export async function useSalesList() {
  const api = useApi()
  const apiError = useApiError()
  const page = ref(1)
  const statusFilter = ref<SaleStatus | undefined>()
  const electronicFilter = ref<ElectronicStatus | undefined>()
  const from = ref(monthStart())
  const to = ref(todayInput())

  watch([statusFilter, electronicFilter, from, to], () => {
    page.value = 1
  }, { flush: 'sync' })

  const hasFilters = computed(() => Boolean(
    statusFilter.value
    || electronicFilter.value
    || from.value
    || to.value
  ))

  const { data, pending, error, refresh } = await useAsyncData(
    'sales-list',
    () => {
      const query: Record<string, unknown> = { page: page.value }
      if (statusFilter.value) query.status = statusFilter.value
      if (electronicFilter.value) query.electronic_status = electronicFilter.value
      if (from.value) query.from = from.value
      if (to.value) query.to = to.value
      return api.get<Paginated<Sale>>('/sales', query)
    },
    { watch: [page, statusFilter, electronicFilter, from, to] }
  )

  const errorMessage = computed(() => error.value
    ? apiError.message(error.value, 'No pudimos cargar las ventas.')
    : '')

  function clearFilters() {
    statusFilter.value = undefined
    electronicFilter.value = undefined
    from.value = ''
    to.value = ''
  }

  return {
    page,
    statusFilter,
    electronicFilter,
    from,
    to,
    hasFilters,
    data,
    pending,
    errorMessage,
    refresh,
    clearFilters
  }
}
