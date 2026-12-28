import type { Consultation } from '~/types/api'
import {
  emptyConsultationForm,
  validateConsultationForm
} from '~/utils/consultation'
import { buildConsultationStorePayload } from '~/utils/consultation-payload'
import type {
  ConsultationFormState,
  ConsultationPreventiveLine,
  ConsultationProductLine
} from '~/utils/consultation'

interface UseConsultationFormOptions {
  presetPetId?: () => string | undefined
  onSaved: (consultation: Consultation) => void
}

export function useConsultationForm(options: UseConsultationFormOptions) {
  const { presetPetId, onSaved } = options
  const auth = useAuthStore()
  const api = useApi()
  const apiError = useApiError()

  const form = reactive<ConsultationFormState>(emptyConsultationForm())
  const lines = ref<ConsultationProductLine[]>([])
  const preventiveLines = ref<ConsultationPreventiveLine[]>([])
  const productSearches = ref<string[]>([])
  const preventiveProductSearches = ref<string[]>([])
  const saving = ref(false)
  const formError = ref('')

  const canAssignVeterinarian = computed(() => auth.isAdmin)

  const {
    petOptions,
    petSearch,
    petsLoading,
    loadPets,
    ensurePetOption
  } = useConsultationPets({
    selectedIds: () => (form.pet_id ? [form.pet_id] : []),
    activeOnly: true
  })

  const {
    vetOptions,
    vetsLoading,
    loadVets
  } = useConsultationVets({ activeOnly: true })

  const {
    productOptions,
    productsLoading,
    loadProducts
  } = useConsultationProducts({
    selectedIds: () => [
      ...lines.value.map(line => line.product_id),
      ...preventiveLines.value.map(line => line.product_id)
    ].filter(Boolean)
  })

  const productSearch = ref('')
  const productSearchDebounced = useDebouncedRef(productSearch, 300)

  watch(productSearchDebounced, (value) => {
    void loadProducts(value)
  })

  function searchProducts(term: string) {
    productSearch.value = term
  }

  onMounted(() => {
    const presetPet = presetPetId?.()
    if (presetPet) {
      void ensurePetOption(presetPet).then((allowed) => {
        if (allowed) form.pet_id = presetPet
      })
    }

    void loadPets('')
    void loadProducts('')
    if (canAssignVeterinarian.value) void loadVets()
  })

  async function save() {
    formError.value = ''
    const validationError = validateConsultationForm(form, lines.value, preventiveLines.value, {
      requireVeterinarian: canAssignVeterinarian.value
    })
    if (validationError) {
      formError.value = validationError
      return
    }

    const payload = buildConsultationStorePayload(form, lines.value, preventiveLines.value, {
      includeVeterinarian: canAssignVeterinarian.value
    })

    saving.value = true
    try {
      const response = await api.post<{ data: Consultation }>('/consultations', payload)
      onSaved(response.data)
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos registrar la consulta.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    lines,
    preventiveLines,
    productSearches,
    preventiveProductSearches,
    petOptions,
    petSearch,
    petsLoading,
    vetOptions,
    vetsLoading,
    productOptions,
    productsLoading,
    saving,
    formError,
    canAssignVeterinarian,
    searchProducts,
    save
  }
}
