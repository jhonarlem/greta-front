import type { Ref } from 'vue'
import type { Consultation, HistoryEvent, PreventiveTreatment } from '~/types/api'

interface UseHistoryEventDetailOptions {
  open: Ref<boolean>
  event: () => HistoryEvent | null
}

export function useHistoryEventDetail(options: UseHistoryEventDetailOptions) {
  const { open, event } = options
  const api = useApi()
  const apiError = useApiError()

  const loading = ref(false)
  const error = ref('')
  const consultation = ref<Consultation | null>(null)
  const treatment = ref<PreventiveTreatment | null>(null)
  let activeRequestId = 0

  watch([open, event], async ([isOpen, currentEvent]) => {
    const requestId = ++activeRequestId
    consultation.value = null
    treatment.value = null
    error.value = ''
    if (!isOpen || !currentEvent) {
      loading.value = false
      return
    }

    loading.value = true
    try {
      if (currentEvent.type === 'consulta') {
        const response = await api.get<{ data: Consultation }>(`/consultations/${currentEvent.id}`)
        if (requestId !== activeRequestId) return
        consultation.value = response.data
      } else {
        const response = await api.get<{ data: PreventiveTreatment }>(`/preventive-treatments/${currentEvent.id}`)
        if (requestId !== activeRequestId) return
        treatment.value = response.data
      }
    } catch (err) {
      if (requestId !== activeRequestId) return
      error.value = apiError.message(err, 'No pudimos cargar el detalle.')
    } finally {
      if (requestId === activeRequestId) loading.value = false
    }
  }, { immediate: true })

  return { loading, error, consultation, treatment }
}
