import type { DateValue } from '@internationalized/date'
import type { PreventiveTreatment } from '~/types/api'
import { calendarDateToInput, toCalendarDate, todayInput } from '~/utils/format'
import {
  emptyPreventiveTreatmentForm,
  validatePreventiveTreatmentForm
} from '~/utils/preventive-treatment'
import { buildPreventiveTreatmentStorePayload } from '~/utils/preventive-treatment-payload'

interface UsePreventiveTreatmentFormOptions {
  presetPetId?: () => string | undefined
  onSaved: (treatment: PreventiveTreatment) => void
}

export function usePreventiveTreatmentForm(options: UsePreventiveTreatmentFormOptions) {
  const { presetPetId, onSaved } = options
  const auth = useAuthStore()
  const api = useApi()
  const apiError = useApiError()

  const form = reactive(emptyPreventiveTreatmentForm())
  const saving = ref(false)
  const formError = ref('')
  const canAssignVeterinarian = computed(() => auth.isAdmin)

  const {
    petOptions,
    petSearch,
    petsLoading,
    loadPets,
    ensurePetOption
  } = usePreventivePets({
    selectedIds: () => (form.pet_id ? [form.pet_id] : []),
    activeOnly: true
  })

  const {
    vetOptions,
    vetsLoading,
    loadVets
  } = usePreventiveVets({ activeOnly: true })

  const {
    productOptions,
    productsLoading,
    loadProducts
  } = usePreventiveProducts({
    selectedIds: () => (form.product_id ? [form.product_id] : [])
  })

  const productSearch = ref('')
  const productSearchDebounced = useDebouncedRef(productSearch, 300)

  watch(productSearchDebounced, (value) => {
    void loadProducts(value)
  })

  function dateModel(field: 'lot_expiration_date' | 'application_date' | 'next_dose_date') {
    return computed<DateValue | undefined>({
      get: () => toCalendarDate(form[field]),
      set: (value) => {
        form[field] = calendarDateToInput(value)
      }
    })
  }

  const applicationDateValue = dateModel('application_date')
  const lotExpirationDateValue = dateModel('lot_expiration_date')
  const nextDoseDateValue = dateModel('next_dose_date')
  const todayDate = computed(() => toCalendarDate(todayInput()))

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
    const validationError = validatePreventiveTreatmentForm(form, {
      requireVeterinarian: canAssignVeterinarian.value
    })
    if (validationError) {
      formError.value = validationError
      return
    }

    const payload = buildPreventiveTreatmentStorePayload(form, {
      includeVeterinarian: canAssignVeterinarian.value
    })

    saving.value = true
    try {
      const response = await api.post<{ data: PreventiveTreatment }>('/preventive-treatments', payload)
      onSaved(response.data)
    } catch (err) {
      formError.value = apiError.message(err, 'No pudimos registrar el tratamiento.')
    } finally {
      saving.value = false
    }
  }

  return {
    form,
    applicationDateValue,
    lotExpirationDateValue,
    nextDoseDateValue,
    todayDate,
    petOptions,
    petSearch,
    petsLoading,
    vetOptions,
    vetsLoading,
    productOptions,
    productSearch,
    productsLoading,
    saving,
    formError,
    canAssignVeterinarian,
    save
  }
}
