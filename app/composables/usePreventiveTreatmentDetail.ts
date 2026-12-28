import type { Ref } from 'vue'
import type { PreventiveTreatment } from '~/types/api'

interface UsePreventiveTreatmentDetailOptions {
  open: Ref<boolean>
  treatmentId: () => string | null | undefined
}

export function usePreventiveTreatmentDetail(options: UsePreventiveTreatmentDetailOptions) {
  const { open, treatmentId } = options
  const api = useApi()
  const apiError = useApiError()

  const loading = ref(false)
  const error = ref('')
  const treatment = ref<PreventiveTreatment | null>(null)
  let activeRequestId = 0

  watch([open, treatmentId], async ([isOpen, id]) => {
    const requestId = ++activeRequestId
    treatment.value = null
    error.value = ''
    if (!isOpen || !id) {
      loading.value = false
      return
    }

    loading.value = true
    try {
      const response = await api.get<{ data: PreventiveTreatment }>(`/preventive-treatments/${id}`)
      if (requestId !== activeRequestId) return
      treatment.value = response.data
    } catch (err) {
      if (requestId !== activeRequestId) return
      error.value = apiError.message(err, 'No pudimos cargar el tratamiento.')
    } finally {
      if (requestId === activeRequestId) loading.value = false
    }
  }, { immediate: true })

  return { loading, error, treatment }
}
