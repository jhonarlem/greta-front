import type { Paginated, Role, User } from '~/types/api'

export function useUsersList() {
  const api = useApi()
  const page = ref(1)
  const searchInput = ref('')
  const search = useDebouncedRef(searchInput)
  const roleFilter = ref<Role | undefined>()
  const activeFilter = ref<boolean | undefined>()

  watch([search, roleFilter, activeFilter], () => {
    page.value = 1
  })

  const hasFilters = computed(() => Boolean(
    search.value
    || roleFilter.value
    || activeFilter.value !== undefined
  ))

  const { data, pending, error, refresh } = useLazyAsyncData(
    'users-list',
    () => {
      const query: Record<string, unknown> = { page: page.value }
      if (search.value) query.search = search.value
      if (roleFilter.value) query.role = roleFilter.value
      if (activeFilter.value !== undefined) query.active = activeFilter.value
      return api.get<Paginated<User>>('/users', query)
    },
    { watch: [page, search, roleFilter, activeFilter] }
  )

  return {
    page,
    searchInput,
    roleFilter,
    activeFilter,
    hasFilters,
    data,
    pending,
    error,
    refresh
  }
}
