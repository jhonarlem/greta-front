import type { Paginated, SelectOption, ThirdParty } from '~/types/api'
import { filterSelectableThirdParties } from '~/utils/third-party'

interface UseSaleOwnersOptions {
  selectedIds?: () => string[]
}

export function useSaleOwners(options: UseSaleOwnersOptions = {}) {
  const auth = useAuthStore()
  const api = useApi()
  const resultOptions = ref<SelectOption<string>[]>([])
  const knownOptions = ref<Record<string, SelectOption<string>>>({})
  const ownerSearch = ref('')
  const ownerSearchDebounced = useDebouncedRef(ownerSearch, 300)
  const ownersLoading = ref(false)
  let requestId = 0

  const ownerOptions = computed(() => {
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

  async function loadOwners(searchTerm = '') {
    if (!auth.isAdmin) return
    const currentRequest = ++requestId
    ownersLoading.value = true
    try {
      const response = await api.get<Paginated<ThirdParty>>('/third-parties', {
        role: 'owner',
        active: true,
        page: 1,
        ...(searchTerm.trim() ? { search: searchTerm.trim() } : {})
      })
      if (currentRequest !== requestId) return
      const mapped = filterSelectableThirdParties(response.data).map(owner => ({
        label: `${owner.name} · ${owner.document_number}`,
        value: owner.id
      }))
      resultOptions.value = mapped
      remember(mapped)
    } catch {
      if (currentRequest !== requestId) return
      resultOptions.value = []
    } finally {
      if (currentRequest === requestId) ownersLoading.value = false
    }
  }

  watch(ownerSearchDebounced, (value) => {
    void loadOwners(value)
  })

  return {
    ownerOptions,
    ownerSearch,
    ownersLoading,
    loadOwners
  }
}
